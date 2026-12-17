// Motor do disparo em massa. Só SERVIDOR — usa service_role.
//
// Três coisas moldam este arquivo, e nenhuma delas é o conteúdo do e-mail:
//
// 1) A LISTA NÃO É COPIADA. Os destinatários saem de `auth.users` na hora do
//    disparo, via service_role. Não existe tabela de "leads" pra desatualizar
//    nem pra vazar; quem apagou a conta simplesmente não aparece.
//
// 2) O DISPARO É EM LOTES, e cada lote é uma requisição curta. Não porque seja
//    elegante, mas porque uma função serverless tem orçamento de segundos e a
//    Brevo entrega ~300/dia no grátis. A tela chama isto várias vezes e vê a
//    barra andar.
//
// 3) DUPLICATA CUSTA MAIS QUE OMISSÃO. Antes de enviar, a vaga é RESERVADA em
//    `email_campanha_envios` (status 'enviando'); só depois a mensagem sai. Se
//    a função morrer no meio, a linha fica 'enviando' e aquele aluno não entra
//    na próxima rodada — recebeu de menos, que é o erro barato. O contrário —
//    escrever depois de enviar — manda o mesmo e-mail duas vezes toda vez que
//    um timeout acontece, e isso vira reclamação de spam.

import { createAdminClient } from "@/lib/supabase/admin";
import { lerPaginado } from "@/lib/supabase/paginado";
import { descreverErro, comRetentativa } from "@/lib/supabase/resiliencia";
import { creditosBrevo, enviarEmail } from "./enviar";
import { linkDescadastro } from "./descadastro";
import { linkClique, linkPixel } from "./rastreio";
import { montarEmailCampanha, type ConteudoCampanha } from "./templates-campanha";

/**
 * Quantos e-mails do saldo do dia NÃO podem ser gastos com campanha. É a cota
 * reservada pro transacional: se o disparo consumir os 300, o aluno que se
 * cadastrar hoje à noite não recebe o código e não entra. Campanha pode
 * esperar amanhã; cadastro não.
 */
export const RESERVA_TRANSACIONAL = 60;

/** Envios simultâneos por rodada. Mais que isto não acelera (o gargalo é a
 *  API da Brevo) e aumenta a chance de estourar o tempo da função. */
const PARALELO = 4;

/** Teto por clique. Com 4 em paralelo e ~400ms por envio, 40 cabem com folga
 *  no orçamento de 60s da função. */
export const LOTE_MAX = 40;

export type ResumoCampanha = {
  contas: number;
  naoConfirmadas: number;
  optOut: number;
  enviados: number;
  falhas: number;
  emCurso: number;
  elegiveis: number;
  restantes: number;
  creditos: number | null;
  /** Quanto o próximo lote consegue mandar, já descontada a reserva. */
  tetoDoLote: number;
};

type Usuario = { id: string; email: string; nome: string; confirmado: boolean };

/**
 * TLDs reservados pela RFC 2606: endereço nesses domínios NUNCA entrega, por
 * definição. Entrou aqui depois de `supabase_seed_ranking_teste.sql` deixar 40
 * contas `seed_N@questly.test` órfãs em `auth.users` — mandar campanha pra
 * elas seria 40 hard bounces, e bounce é o que derruba a reputação do
 * remetente que também entrega a confirmação de cadastro do aluno novo.
 * A faxina certa é no banco (supabase_corrigir_auth_users_tokens.sql); isto
 * aqui é o cinto de segurança pra próxima conta de teste que alguém criar.
 */
const NAO_ENTREGAVEL = /@(?:[^@]+\.)?(?:test|example|invalid|localhost)$/i;

export function baseDoApp(): string {
  const base = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (!base) {
    throw new Error("NEXT_PUBLIC_APP_URL ausente — o e-mail precisa de URL absoluta.");
  }
  return base.replace(/\/+$/, "");
}

/**
 * Todos os usuários do Auth. `listUsers` pagina em 50 por padrão; 200 por
 * página mantém pouca ida e volta sem passar do que o GoTrue aceita. O teto de
 * páginas existe pelo mesmo motivo do `maxPaginas` de lerPaginado: uma varredura
 * sem filtro não pode virar loop infinito segurando o request.
 */
async function listarUsuarios(): Promise<Usuario[]> {
  const admin = createAdminClient();
  const porPagina = 200;
  const usuarios: Usuario[] = [];

  // A API Admin do GoTrue (auth.admin.listUsers) é um caminho bem menos
  // pisado que o resto do app: todo write privilegiado daqui (XP, liga, Pro)
  // passa por PostgREST via service_role, que é testado o tempo todo. Isto
  // aqui é a ÚNICA chamada do app pra esse endpoint específico — e foi
  // justamente ela que falhou com um erro sem mensagem legível ("{"url":
  // ..."}"): o objeto que o fetch rejeitou não tinha `.message`, então o
  // auth-js caiu no fallback `JSON.stringify(erro)`, que só tinha `url`.
  //
  // `comRetentativa` cobre o caso comum (engasgo passageiro de rede entre a
  // function da Vercel e o Supabase — o supabase-js NÃO reencaminha essas
  // chamadas sozinho) e `descreverErro` garante que, se falhar de novo, o
  // log do servidor mostra a forma REAL do erro em vez de um `.message`
  // vazio — ver lib/supabase/resiliencia.ts.
  for (let pagina = 1; pagina <= 60; pagina++) {
    const { data, error } = await comRetentativa(
      () => admin.auth.admin.listUsers({ page: pagina, perPage: porPagina }),
      `auth.admin.listUsers(pagina=${pagina})`,
    );
    if (error) {
      console.error(`[campanha] listUsers pagina ${pagina} falhou:`, descreverErro(error));
      const status = Number((error as { status?: unknown }).status ?? 0);
      // 5xx aqui quase nunca é rede: é o GoTrue recusando a própria consulta.
      // O caso conhecido (2026-09-15) é linha em `auth.users` inserida à mão
      // com coluna de token NULL — no Go elas são `string`, então a varredura
      // quebra e DERRUBA A LISTAGEM INTEIRA, embora login, getUserById e
      // PostgREST continuem normais. Dizer isso aqui evita a caçada errada:
      // a mensagem antiga mandava conferir a service_role, que estava certa.
      const pista =
        status >= 500
          ? "O Auth respondeu " +
            status +
            " ('Database error finding users'). Isso costuma ser linha de auth.users " +
            "criada por SQL manual com colunas de token NULL — rode " +
            "supabase_corrigir_auth_users_tokens.sql no SQL Editor. Os Logs > Auth do " +
            "painel mostram a mensagem completa do erro."
          : "Se persistir, confira SUPABASE_SERVICE_ROLE_KEY no Vercel e os logs da function.";
      throw new Error(
        `Falha ao listar contas ao ler a página ${pagina} do Auth (${descreverErro(error)}). ${pista}`,
      );
    }

    const lote = data?.users ?? [];
    for (const u of lote) {
      if (!u.email) continue;
      if (NAO_ENTREGAVEL.test(u.email)) continue;
      usuarios.push({
        id: u.id,
        email: u.email,
        nome: (u.user_metadata?.nome as string | undefined)?.trim() || "",
        confirmado: Boolean(u.email_confirmed_at ?? u.confirmed_at),
      });
    }
    if (lote.length < porPagina) break;
  }
  return usuarios;
}

/** `nome` do profile é melhor que o do metadata: é o que o aluno editou. */
async function lerProfiles(): Promise<Map<string, { nome: string; aceita: boolean }>> {
  const admin = createAdminClient();
  const linhas = await lerPaginado<{ id: string; nome: string | null; aceita_emails: boolean | null }>(
    () => admin.from("profiles").select("id, nome, aceita_emails"),
  );

  const mapa = new Map<string, { nome: string; aceita: boolean }>();
  for (const l of linhas) {
    // `aceita_emails` só é false quando o aluno pediu pra sair. null (linha
    // criada antes da migração) conta como aceite, igual ao default da coluna.
    mapa.set(l.id, { nome: (l.nome ?? "").trim(), aceita: l.aceita_emails !== false });
  }
  return mapa;
}

async function lerEnvios(campanha: string): Promise<Map<string, string>> {
  const admin = createAdminClient();
  const linhas = await lerPaginado<{ user_id: string; status: string }>(() =>
    admin.from("email_campanha_envios").select("user_id, status").eq("campanha", campanha),
  );

  const mapa = new Map<string, string>();
  for (const l of linhas) mapa.set(l.user_id, l.status);
  return mapa;
}

type Contexto = {
  usuarios: Usuario[];
  profiles: Map<string, { nome: string; aceita: boolean }>;
  envios: Map<string, string>;
};

async function carregarContexto(campanha: string): Promise<Contexto> {
  const [usuarios, profiles, envios] = await Promise.all([
    listarUsuarios(),
    lerProfiles(),
    lerEnvios(campanha),
  ]);
  return { usuarios, profiles, envios };
}

/**
 * Quem ainda deve receber. Um aluno entra na fila quando: tem e-mail, confirmou
 * a conta (a não ser que o disparo peça o contrário), não pediu pra sair e
 * ainda não tem linha nesta campanha — inclusive as 'enviando' e 'erro', que
 * ocupam vaga de propósito (ver o item 3 do topo).
 */
function filaDe(ctx: Contexto, incluirNaoConfirmados: boolean): Usuario[] {
  return ctx.usuarios.filter((u) => {
    if (!incluirNaoConfirmados && !u.confirmado) return false;
    if (ctx.profiles.get(u.id)?.aceita === false) return false;
    return !ctx.envios.has(u.id);
  });
}

function nomeDe(ctx: Contexto, u: Usuario): string {
  return ctx.profiles.get(u.id)?.nome || u.nome || "";
}

function tetoDoLote(creditos: number | null, restantes: number): number {
  const porCredito = creditos === null ? LOTE_MAX : Math.max(0, creditos - RESERVA_TRANSACIONAL);
  return Math.max(0, Math.min(LOTE_MAX, restantes, porCredito));
}

export async function resumoCampanha(
  campanha: string,
  incluirNaoConfirmados: boolean,
): Promise<ResumoCampanha> {
  const [ctx, creditos] = await Promise.all([carregarContexto(campanha), creditosBrevo()]);

  let enviados = 0;
  let falhas = 0;
  let emCurso = 0;
  for (const status of ctx.envios.values()) {
    if (status === "enviado") enviados++;
    else if (status === "erro") falhas++;
    else emCurso++;
  }

  const naoConfirmadas = ctx.usuarios.filter((u) => !u.confirmado).length;
  const optOut = ctx.usuarios.filter((u) => ctx.profiles.get(u.id)?.aceita === false).length;
  const restantes = filaDe(ctx, incluirNaoConfirmados).length;
  const elegiveis = ctx.usuarios.filter(
    (u) =>
      (incluirNaoConfirmados || u.confirmado) && ctx.profiles.get(u.id)?.aceita !== false,
  ).length;

  return {
    contas: ctx.usuarios.length,
    naoConfirmadas,
    optOut,
    enviados,
    falhas,
    emCurso,
    elegiveis,
    restantes,
    creditos,
    tetoDoLote: tetoDoLote(creditos, restantes),
  };
}

export type ResultadoLote = {
  enviados: number;
  falhas: number;
  /** Vaga perdida pra outra aba/rodada (violação do índice único). */
  pulados: number;
  restantes: number;
  /** Primeiros erros, pra tela mostrar o motivo em vez de só um número. */
  erros: string[];
  creditos: number | null;
  /**
   * Por que o lote não mandou nada, quando não mandou. Sem isto a tela mostra
   * "0 enviados" e o admin não tem como saber se acabou, se travou no saldo do
   * dia ou se o botão está quebrado — que foi exatamente a confusão que este
   * campo existe pra evitar.
   */
  bloqueio: "saldo" | "fila-vazia" | null;
};

/** O que cada destinatário recebe. Pode ser assíncrono (a retrospectiva lê
 *  o banco pra montar o e-mail de cada aluno). */
export type MontadorEmail = (alvo: {
  userId: string;
  email: string;
  nome: string;
  /** Id da linha de envio — é o que assina o pixel e o clique. */
  envioId: string;
  base: string;
  descadastro: string;
}) => Promise<{ assunto: string; html: string; texto: string }>;

/** Põe o pixel de abertura no fim do HTML. */
export function comPixel(html: string, base: string, envioId: string): string {
  const img = `<img src="${linkPixel(base, envioId).replace(/&/g, "&amp;")}" width="1" height="1" alt="" style="display:block;width:1px;height:1px;border:0;opacity:0;" />`;
  return html.includes("</body>") ? html.replace("</body>", `${img}\n</body>`) : html + img;
}

export async function enviarLoteCampanha(opcoes: {
  campanha: string;
  conteudo: ConteudoCampanha;
  link: string;
  incluirNaoConfirmados: boolean;
  limite: number;
}): Promise<ResultadoLote> {
  return despacharLote({
    campanha: opcoes.campanha,
    incluirNaoConfirmados: opcoes.incluirNaoConfirmados,
    limite: opcoes.limite,
    montar: async ({ nome, envioId, base, descadastro }) => {
      // O botão passa pelo rastreio de clique quando aponta pro próprio app.
      let link = opcoes.link;
      if (link.startsWith(base + "/")) link = linkClique(base, envioId, link.slice(base.length));
      const m = montarEmailCampanha({ conteudo: opcoes.conteudo, nome, link, linkDescadastro: descadastro });
      return { ...m, html: comPixel(m.html, base, envioId) };
    },
  });
}

/**
 * O núcleo do disparo, comum a toda campanha: fila, saldo, reserva da vaga,
 * envio e fechamento da linha. Quem chama só diz o que cada pessoa recebe.
 */
export async function despacharLote(opcoes: {
  campanha: string;
  incluirNaoConfirmados: boolean;
  limite: number;
  montar: MontadorEmail;
}): Promise<ResultadoLote> {
  const admin = createAdminClient();
  const base = baseDoApp();

  const [ctx, creditos] = await Promise.all([carregarContexto(opcoes.campanha), creditosBrevo()]);
  const fila = filaDe(ctx, opcoes.incluirNaoConfirmados);
  const teto = Math.min(
    Math.max(0, Math.trunc(opcoes.limite)),
    tetoDoLote(creditos, fila.length),
  );
  const alvos = fila.slice(0, teto);

  let enviados = 0;
  let falhas = 0;
  let pulados = 0;
  const erros: string[] = [];

  async function fechar(userId: string, ok: boolean, erro: string | null) {
    await admin
      .from("email_campanha_envios")
      .update({
        status: ok ? "enviado" : "erro",
        erro: ok ? null : (erro ?? "").slice(0, 500),
        atualizado_em: new Date().toISOString(),
      })
      .eq("campanha", opcoes.campanha)
      .eq("user_id", userId);
  }

  async function despachar(u: Usuario) {
    // 1. Reserva a vaga. O índice único (campanha, user_id) é quem decide:
    //    se outra rodada chegou antes, o insert falha com 23505 e a gente sai
    //    sem enviar, em vez de mandar duplicado.
    const { data: reserva, error: erroReserva } = await admin
      .from("email_campanha_envios")
      .insert({ campanha: opcoes.campanha, user_id: u.id, email: u.email, status: "enviando" })
      .select("id")
      .single();

    if (erroReserva || !reserva) {
      if ((erroReserva as { code?: string } | null)?.code === "23505") {
        pulados++;
        return;
      }
      falhas++;
      if (erros.length < 5) erros.push(`${u.email}: ${erroReserva?.message ?? "reserva sem id"}`);
      return;
    }

    // 2. Monta o e-mail desta pessoa. Falhar aqui (ex.: leitura da
    //    retrospectiva) fecha a linha como erro — dá pra tentar de novo depois.
    const descadastro = linkDescadastro(base, u.id);
    let mensagem: { assunto: string; html: string; texto: string };
    try {
      mensagem = await opcoes.montar({
        userId: u.id,
        email: u.email,
        nome: nomeDe(ctx, u),
        envioId: reserva.id as string,
        base,
        descadastro,
      });
    } catch (e) {
      const erro = `Falha ao montar o e-mail: ${e instanceof Error ? e.message : String(e)}`;
      await fechar(u.id, false, erro);
      falhas++;
      if (erros.length < 5) erros.push(`${u.email}: ${erro}`);
      return;
    }
    const { assunto, html, texto } = mensagem;

    // 3. Envia.
    const envio = await enviarEmail({
      para: u.email,
      nomePara: nomeDe(ctx, u) || undefined,
      assunto,
      html,
      texto,
      cabecalhos: {
        // O "Cancelar inscrição" nativo do Gmail. Vale mais que o link do
        // rodapé: é o botão que a pessoa aperta em vez de "marcar como spam",
        // e é spam que queima o remetente que entrega a confirmação de conta.
        "List-Unsubscribe": `<${descadastro}>`,
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      },
    });

    // 4. Fecha a linha com o resultado.
    await fechar(u.id, envio.ok, envio.ok ? null : envio.erro);

    if (envio.ok) {
      enviados++;
    } else {
      falhas++;
      if (erros.length < 5) erros.push(`${u.email}: ${envio.erro}`);
    }
  }

  for (let i = 0; i < alvos.length; i += PARALELO) {
    await Promise.all(alvos.slice(i, i + PARALELO).map(despachar));
  }

  // Fila cheia mas nada pra mandar = parede do saldo do dia (a reserva do
  // transacional). É um fim de expediente legítimo, não um erro — mas precisa
  // ser dito, senão vira "o botão não faz nada".
  const bloqueio: ResultadoLote["bloqueio"] =
    alvos.length > 0 ? null : fila.length === 0 ? "fila-vazia" : "saldo";

  return {
    enviados,
    falhas,
    pulados,
    restantes: fila.length - enviados - pulados - falhas,
    erros,
    creditos,
    bloqueio,
  };
}

/**
 * Manda UMA cópia pra um endereço qualquer, sem tocar no registro da campanha.
 * É o passo que impede o disparo de virar arrependimento: erro de texto só
 * aparece de verdade dentro do cliente de e-mail, não no preview.
 */
export async function enviarTesteCampanha(opcoes: {
  para: string;
  conteudo: ConteudoCampanha;
  link: string;
  /** Id de quem está testando — assina um descadastro real e clicável. */
  userId: string;
}): Promise<{ ok: true } | { ok: false; erro: string }> {
  const base = baseDoApp();
  const descadastro = linkDescadastro(base, opcoes.userId);
  const { assunto, html, texto } = montarEmailCampanha({
    conteudo: opcoes.conteudo,
    nome: "",
    link: opcoes.link,
    linkDescadastro: descadastro,
  });

  const envio = await enviarEmail({
    para: opcoes.para,
    assunto: `[TESTE] ${assunto}`,
    html,
    texto,
    cabecalhos: {
      "List-Unsubscribe": `<${descadastro}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  });

  return envio.ok ? { ok: true } : { ok: false, erro: envio.erro };
}

/** Devolve as falhas pra fila apagando as linhas 'erro'. As 'enviado' e
 *  'enviando' ficam — só o que sabidamente não saiu pode ser retentado. */
export async function limparFalhasCampanha(campanha: string): Promise<number> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("email_campanha_envios")
    .delete()
    .eq("campanha", campanha)
    .eq("status", "erro")
    .select("id");

  if (error) throw new Error(error.message);
  return data?.length ?? 0;
}

// ---------------------------------------------------------------------------
// Acompanhamento: quem recebeu, abriu, clicou e viu
// ---------------------------------------------------------------------------

export type LinhaAcompanhamento = {
  email: string;
  status: string;
  enviadoEm: string;
  abertoEm: string | null;
  aberturas: number;
  clicadoEm: string | null;
  cliques: number;
  vistoEm: string | null;
};

export type EstatisticasCampanha = {
  campanha: string;
  /** false = supabase_email_rastreio.sql ainda não rodou: só há status de envio. */
  rastreio: boolean;
  enviados: number;
  falhas: number;
  abertos: number;
  clicados: number;
  vistos: number;
  /** Quem interagiu (abriu, clicou ou viu), mais recente primeiro. */
  linhas: LinhaAcompanhamento[];
  /** Quem recebeu e não deu sinal nenhum. */
  semSinal: number;
};

type LinhaEnvio = {
  email: string;
  status: string;
  criado_em: string;
  aberto_em?: string | null;
  aberturas?: number | null;
  clicado_em?: string | null;
  cliques?: number | null;
  visto_em?: string | null;
};

export async function estatisticasCampanha(campanha: string): Promise<EstatisticasCampanha> {
  const admin = createAdminClient();
  // Sem a migração de rastreio as colunas não existem (42703): lerPaginado
  // engoliria o erro e devolveria lista vazia — "ninguém recebeu", que é
  // mentira. Sonda antes e, sem as colunas, mostra só o status de envio.
  const sonda = await admin.from("email_campanha_envios").select("aberto_em").limit(1);
  const rastreio = !sonda.error;
  const colunas: string = rastreio
    ? "email, status, criado_em, aberto_em, aberturas, clicado_em, cliques, visto_em"
    : "email, status, criado_em";
  const linhas = await lerPaginado<LinhaEnvio>(() =>
    admin.from("email_campanha_envios").select(colunas).eq("campanha", campanha).returns<LinhaEnvio[]>(),
  );

  const enviadas = linhas.filter((l) => l.status === "enviado");
  const ultimo = (l: LinhaEnvio) =>
    [l.visto_em, l.clicado_em, l.aberto_em].filter(Boolean).sort().at(-1) ?? "";

  const comSinal = enviadas
    .filter((l) => l.aberto_em || l.clicado_em || l.visto_em)
    .sort((a, b) => ultimo(b).localeCompare(ultimo(a)));

  return {
    campanha,
    rastreio,
    enviados: enviadas.length,
    falhas: linhas.filter((l) => l.status === "erro").length,
    abertos: enviadas.filter((l) => l.aberto_em || l.clicado_em || l.visto_em).length,
    clicados: enviadas.filter((l) => l.clicado_em).length,
    vistos: enviadas.filter((l) => l.visto_em).length,
    semSinal: enviadas.length - comSinal.length,
    linhas: comSinal.slice(0, 200).map((l) => ({
      email: l.email,
      status: l.status,
      enviadoEm: l.criado_em,
      abertoEm: l.aberto_em ?? null,
      aberturas: Number(l.aberturas ?? 0),
      clicadoEm: l.clicado_em ?? null,
      cliques: Number(l.cliques ?? 0),
      vistoEm: l.visto_em ?? null,
    })),
  };
}

/** As campanhas já disparadas, mais recente primeiro — pro seletor do painel. */
export async function listarCampanhas(): Promise<{ campanha: string; envios: number; ultimo: string }[]> {
  const admin = createAdminClient();
  const linhas = await lerPaginado<{ campanha: string; criado_em: string }>(() =>
    admin.from("email_campanha_envios").select("campanha, criado_em"),
  );
  const mapa = new Map<string, { envios: number; ultimo: string }>();
  for (const l of linhas) {
    const atual = mapa.get(l.campanha) ?? { envios: 0, ultimo: "" };
    atual.envios++;
    if (l.criado_em > atual.ultimo) atual.ultimo = l.criado_em;
    mapa.set(l.campanha, atual);
  }
  return [...mapa.entries()]
    .map(([campanha, v]) => ({ campanha, ...v }))
    .sort((a, b) => b.ultimo.localeCompare(a.ultimo));
}

/** Marca um HTML de preview sem enviar nada — a tela renderiza num iframe. */
export function previaCampanha(conteudo: ConteudoCampanha, link: string, nome: string): string {
  return montarEmailCampanha({
    conteudo,
    nome,
    link,
    linkDescadastro: "#previa",
  }).html;
}
