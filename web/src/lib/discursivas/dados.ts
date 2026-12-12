// Leituras das questões discursivas (Server Components). Sem "use server":
// recebe o SupabaseClient da página, como os outros `*-data.ts`.
//
// Regra das "ondas" (web/CLAUDE.md): cada função faz as leituras
// independentes num Promise.all só — nada aqui depende do resultado de outra
// query, então cada tela paga UM round-trip.

import type { SupabaseClient } from "@supabase/supabase-js";
import { ehPro } from "@/lib/plano/plano";
import {
  BUCKET_RESPOSTAS,
  LIMITE_IA_DIA_FREE,
  LIMITE_IA_DIA_PRO,
  lerRubrica,
  type AvaliacaoCriterio,
  type ContextoQuestao,
  type FeedbackIa,
  type QuestaoDiscursiva,
  type RespostaSalva,
} from "./tipos";

type UsuarioMin = { id: string };

export type ItemCatalogo = {
  id: string;
  titulo: string;
  previa: string;
  dificuldade: QuestaoDiscursiva["dificuldade"];
  tempoEstimadoMin: number;
  instituicao: string | null;
  ano: number | null;
  tentativas: number;
  melhorNota: number | null;
  notaMaxima: number | null;
};

export type TopicoCatalogo = { id: string; nome: string; ordem: number | null; questoes: ItemCatalogo[] };
export type MateriaCatalogo = {
  id: string;
  nome: string;
  minha: boolean;
  total: number;
  resolvidas: number;
  topicos: TopicoCatalogo[];
};

export type HistoricoItem = {
  id: string;
  questaoId: string;
  titulo: string;
  materiaNome: string | null;
  modo: "auto" | "ia";
  nota: number;
  notaMaxima: number;
  createdAt: string;
};

export type CotaIa = { usadas: number; limite: number; pro: boolean; disponivel: boolean };

export type CatalogoDiscursivas = {
  materias: MateriaCatalogo[];
  historico: HistoricoItem[];
  resumo: { resolvidas: number; tentativas: number; aproveitamento: number | null; corrigidasIa: number };
  cotaIa: CotaIa;
  /** false quando a migração supabase_discursivas.sql ainda não rodou. */
  disponivel: boolean;
};

/** Início do dia em São Paulo, em ISO — a cota de IA reinicia à meia-noite
 *  local, não à meia-noite UTC (21h no Brasil). O processo é pinado em
 *  America/Sao_Paulo no next.config.ts, então `new Date()` local já serve. */
function inicioDoDiaIso(): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

/** Primeiro parágrafo do enunciado, curto, sem cortar fórmula ao meio
 *  (um `$` sem par viraria texto vermelho de erro do KaTeX no cartão). */
export function previaEnunciado(enunciado: string, max = 150): string {
  // Fórmula em bloco ($$…$$) estica o card da lista: a prévia para antes dela.
  let primeiro = enunciado.split(/\n\s*\n/)[0].trim();
  const bloco = primeiro.indexOf("$$");
  if (bloco > 0) primeiro = primeiro.slice(0, bloco).trimEnd().replace(/[:,]$/, "") + "…";
  if (primeiro.length <= max) return primeiro;
  let corte = primeiro.slice(0, max);
  const cifoes = (corte.match(/(?<!\\)\$/g) || []).length;
  if (cifoes % 2 === 1) corte = corte.slice(0, corte.lastIndexOf("$"));
  // Um $$ aberto e não fechado também conta: corta antes dele.
  const abertoDisplay = (corte.match(/\$\$/g) || []).length % 2 === 1;
  if (abertoDisplay) corte = corte.slice(0, corte.lastIndexOf("$$"));
  return corte.trimEnd() + "…";
}

/** Correções de QUESTÃO avulsa feitas hoje. Linhas de prova (prova_id) têm
 *  cota própria e não entram aqui; sem a migração de provas a coluna não
 *  existe e a contagem cai pra versão sem filtro. */
export async function contarCorrecoesQuestaoHoje(supabase: SupabaseClient, userId: string): Promise<number> {
  const base = () =>
    supabase
      .from("correcoes_ia_uso")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .gte("created_at", inicioDoDiaIso());
  const filtrada = await base().is("prova_id", null);
  if (!filtrada.error) return filtrada.count ?? 0;
  const { count } = await base();
  return count ?? 0;
}

async function carregarCotaIa(supabase: SupabaseClient, user: UsuarioMin): Promise<CotaIa> {
  const [count, { data: perfil }] = await Promise.all([
    contarCorrecoesQuestaoHoje(supabase, user.id),
    supabase.from("profiles").select("plano, plano_expira_em").eq("id", user.id).maybeSingle(),
  ]);
  const pro = ehPro(perfil);
  const limite = pro ? LIMITE_IA_DIA_PRO : LIMITE_IA_DIA_FREE;
  return {
    usadas: count,
    limite,
    pro,
    disponivel: Boolean(process.env.OPENAI_API_KEY),
  };
}

type LinhaQuestao = {
  id: string;
  topic_id: string | null;
  enunciado: string;
  subtopico: string | null;
  dificuldade: QuestaoDiscursiva["dificuldade"];
  tempo_estimado_min: number | null;
  instituicao: string | null;
  ano: number | null;
  topicos: {
    id: string;
    nome: string;
    ordem: number | null;
    materia_id: string;
    materias: { id: string; nome: string } | { id: string; nome: string }[] | null;
  } | null;
};

function umSo<T>(v: T | T[] | null | undefined): T | null {
  if (!v) return null;
  return Array.isArray(v) ? (v[0] ?? null) : v;
}

export async function carregarCatalogoDiscursivas(
  supabase: SupabaseClient,
  user: UsuarioMin,
): Promise<CatalogoDiscursivas> {
  const [questoesRes, respostasRes, subjectsRes, cotaIa] = await Promise.all([
    supabase
      .from("questoes_discursivas")
      .select(
        "id, topic_id, enunciado, subtopico, dificuldade, tempo_estimado_min, instituicao, ano, topicos(id, nome, ordem, materia_id, materias(id, nome))",
      )
      .limit(1000),
    supabase
      .from("respostas_discursivas")
      .select("id, questao_id, modo, nota, nota_maxima, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1000),
    supabase.from("subjects").select("materia_id").eq("user_id", user.id),
    carregarCotaIa(supabase, user),
  ]);

  const vazio: CatalogoDiscursivas = {
    materias: [],
    historico: [],
    resumo: { resolvidas: 0, tentativas: 0, aproveitamento: null, corrigidasIa: 0 },
    cotaIa,
    disponivel: !questoesRes.error,
  };
  if (questoesRes.error || !questoesRes.data) return vazio;

  const questoes = questoesRes.data as unknown as LinhaQuestao[];
  const respostas = (respostasRes.data || []) as RespostaSalva[];
  const minhas = new Set((subjectsRes.data || []).map((s) => s.materia_id as string));

  // Melhor nota e nº de tentativas por questão (uma leitura, recortada aqui).
  const porQuestao = new Map<string, { tentativas: number; melhor: number; max: number }>();
  for (const r of respostas) {
    const atual = porQuestao.get(r.questao_id);
    const nota = Number(r.nota);
    const max = Number(r.nota_maxima);
    if (!atual) porQuestao.set(r.questao_id, { tentativas: 1, melhor: nota, max });
    else {
      atual.tentativas += 1;
      if (nota / max > atual.melhor / atual.max) {
        atual.melhor = nota;
        atual.max = max;
      }
    }
  }

  const materias = new Map<string, MateriaCatalogo>();
  const tituloPorQuestao = new Map<string, { titulo: string; materia: string | null }>();

  for (const q of questoes) {
    const topico = q.topicos;
    const materia = umSo(topico?.materias);
    if (!topico || !materia) continue;

    let m = materias.get(materia.id);
    if (!m) {
      m = { id: materia.id, nome: materia.nome, minha: minhas.has(materia.id), total: 0, resolvidas: 0, topicos: [] };
      materias.set(materia.id, m);
    }
    let t = m.topicos.find((x) => x.id === topico.id);
    if (!t) {
      t = { id: topico.id, nome: topico.nome, ordem: topico.ordem, questoes: [] };
      m.topicos.push(t);
    }
    const hist = porQuestao.get(q.id);
    const titulo = q.subtopico || topico.nome;
    t.questoes.push({
      id: q.id,
      titulo,
      previa: previaEnunciado(q.enunciado),
      dificuldade: q.dificuldade,
      tempoEstimadoMin: q.tempo_estimado_min ?? 15,
      instituicao: q.instituicao,
      ano: q.ano,
      tentativas: hist?.tentativas ?? 0,
      melhorNota: hist ? hist.melhor : null,
      notaMaxima: hist ? hist.max : null,
    });
    m.total += 1;
    if (hist) m.resolvidas += 1;
    tituloPorQuestao.set(q.id, { titulo, materia: materia.nome });
  }

  const ordemDif = { facil: 0, medio: 1, dificil: 2 } as const;
  const lista = Array.from(materias.values());
  for (const m of lista) {
    m.topicos.sort((a, b) => (a.ordem ?? 999) - (b.ordem ?? 999) || a.nome.localeCompare(b.nome, "pt-BR"));
    for (const t of m.topicos) {
      t.questoes.sort(
        (a, b) => (ordemDif[a.dificuldade ?? "medio"] ?? 1) - (ordemDif[b.dificuldade ?? "medio"] ?? 1),
      );
    }
  }
  // As disciplinas do aluno primeiro; dentro de cada grupo, ordem alfabética
  // (que já põe Cálculo I antes de II antes de III).
  lista.sort((a, b) => Number(b.minha) - Number(a.minha) || a.nome.localeCompare(b.nome, "pt-BR"));

  const historico: HistoricoItem[] = respostas.slice(0, 8).map((r) => {
    const info = tituloPorQuestao.get(r.questao_id);
    return {
      id: r.id,
      questaoId: r.questao_id,
      titulo: info?.titulo ?? "Questão",
      materiaNome: info?.materia ?? null,
      modo: r.modo,
      nota: Number(r.nota),
      notaMaxima: Number(r.nota_maxima),
      createdAt: r.created_at,
    };
  });

  // Aproveitamento = média das MELHORES notas por questão (refazer e acertar
  // conta como aprendizado; a primeira tentativa ruim não fica pra sempre).
  const melhores = Array.from(porQuestao.values());
  const aproveitamento =
    melhores.length > 0 ? melhores.reduce((s, x) => s + x.melhor / x.max, 0) / melhores.length : null;

  return {
    materias: lista,
    historico,
    resumo: {
      resolvidas: porQuestao.size,
      tentativas: respostas.length,
      aproveitamento,
      corrigidasIa: respostas.filter((r) => r.modo === "ia").length,
    },
    cotaIa,
    disponivel: true,
  };
}

/** Uma tentativa com tudo o que foi salvo: o que o aluno entregou, o veredito
 *  por critério e o feedback da IA. É o que alimenta o "Histórico" da questão. */
export type TentativaDetalhe = RespostaSalva & {
  respostaTexto: string | null;
  /** URLs assinadas (bucket privado, 1h) — vazias se a assinatura falhar. */
  fotos: string[];
  avaliacao: AvaliacaoCriterio[];
  feedback: FeedbackIa | null;
  ajustada: boolean;
  daProva: boolean;
};

/** Onde a questão está dentro do assunto, pra navegar em sequência. */
export type SequenciaTopico = {
  ids: string[];
  pos: number;
  feitas: string[];
};

export type DadosQuestaoDiscursiva = {
  questao: QuestaoDiscursiva;
  contexto: ContextoQuestao;
  tentativas: RespostaSalva[];
  historico: TentativaDetalhe[];
  sequencia: SequenciaTopico | null;
  cotaIa: CotaIa;
  /** Próxima questão do mesmo tópico (ou da mesma matéria), pro "Próxima". */
  proximaId: string | null;
};

export async function carregarQuestaoDiscursiva(
  supabase: SupabaseClient,
  user: UsuarioMin,
  id: string,
): Promise<DadosQuestaoDiscursiva | null> {
  const [questaoRes, tentativasRes, cotaIa] = await Promise.all([
    supabase
      .from("questoes_discursivas")
      .select(
        "id, topic_id, enunciado, imagem_url, resolucao, resposta_final, rubrica, dificuldade, subtopico, instituicao, ano, tempo_estimado_min, topicos(nome, materia_id, materias(id, nome))",
      )
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("respostas_discursivas")
      .select("id, questao_id, modo, nota, nota_maxima, tempo_gasto_seg, created_at, resposta_texto, imagens, avaliacao, feedback, ajustada_pelo_aluno, prova_id")
      .eq("user_id", user.id)
      .eq("questao_id", id)
      .order("created_at", { ascending: false })
      .limit(20),
    carregarCotaIa(supabase, user),
  ]);

  const q = questaoRes.data as
    | (Omit<QuestaoDiscursiva, "rubrica"> & {
        rubrica: unknown;
        topicos: { nome: string; materia_id: string; materias: { id: string; nome: string } | { id: string; nome: string }[] | null } | null;
      })
    | null;
  if (!q) return null;

  const materia = umSo(q.topicos?.materias);

  // Próxima: a questão seguinte do mesmo tópico; acabando o tópico, outra da
  // matéria. Uma query pequena (só ids), depois do essencial.
  let proximaId: string | null = null;
  let sequencia: SequenciaTopico | null = null;
  if (q.topic_id) {
    const [{ data: irmas }, { data: feitasRes }] = await Promise.all([
      supabase
        .from("questoes_discursivas")
        .select("id, topic_id, dificuldade, topicos!inner(materia_id)")
        .eq("topicos.materia_id", q.topicos?.materia_id ?? "")
        .order("created_at", { ascending: true })
        .limit(500),
      supabase.from("respostas_discursivas").select("questao_id").eq("user_id", user.id).limit(1000),
    ]);
    const ordemDif: Record<string, number> = { facil: 0, medio: 1, dificil: 2 };
    const ids = ((irmas || []) as { id: string; topic_id: string | null; dificuldade: string | null }[])
      // Mesma ordem do catálogo (fácil → difícil), pra "anterior/próxima" bater com a lista.
      .sort((a, b) => (ordemDif[a.dificuldade ?? "medio"] ?? 1) - (ordemDif[b.dificuldade ?? "medio"] ?? 1));
    const mesmoTopico = ids.filter((x) => x.topic_id === q.topic_id);
    const pos = mesmoTopico.findIndex((x) => x.id === q.id);
    const feitas = new Set((feitasRes || []).map((r) => r.questao_id as string));
    sequencia = {
      ids: mesmoTopico.map((x) => x.id),
      pos: Math.max(0, pos),
      feitas: mesmoTopico.filter((x) => feitas.has(x.id)).map((x) => x.id),
    };
    proximaId =
      mesmoTopico[pos + 1]?.id ??
      ids.find((x) => x.topic_id !== q.topic_id && x.id !== q.id)?.id ??
      null;
  }

  // Histórico completo: o que foi entregue, o veredito e o feedback. As fotos
  // ficam num bucket privado; o próprio aluno pode assiná-las (policy de dono).
  type LinhaTentativa = RespostaSalva & {
    resposta_texto: string | null;
    imagens: string[] | null;
    avaliacao: AvaliacaoCriterio[] | null;
    feedback: FeedbackIa | null;
    ajustada_pelo_aluno: boolean | null;
    prova_id?: string | null;
  };
  let brutas: unknown[] | null = tentativasRes.data;
  if (tentativasRes.error) {
    // Sem a migração de provas, `prova_id` não existe: relê sem ela.
    const { data } = await supabase
      .from("respostas_discursivas")
      .select("id, questao_id, modo, nota, nota_maxima, tempo_gasto_seg, created_at, resposta_texto, imagens, avaliacao, feedback, ajustada_pelo_aluno")
      .eq("user_id", user.id)
      .eq("questao_id", id)
      .order("created_at", { ascending: false })
      .limit(20);
    brutas = data;
  }
  const linhas = (brutas || []) as LinhaTentativa[];
  const caminhos = Array.from(new Set(linhas.flatMap((l) => l.imagens ?? [])));
  const assinadas = new Map<string, string>();
  if (caminhos.length > 0) {
    const { data: urls } = await supabase.storage.from(BUCKET_RESPOSTAS).createSignedUrls(caminhos, 3600);
    for (const u of urls || []) if (u.path && u.signedUrl) assinadas.set(u.path, u.signedUrl);
  }
  const historico: TentativaDetalhe[] = linhas.map((l) => ({
    id: l.id,
    questao_id: l.questao_id,
    modo: l.modo,
    nota: Number(l.nota),
    nota_maxima: Number(l.nota_maxima),
    tempo_gasto_seg: l.tempo_gasto_seg,
    created_at: l.created_at,
    respostaTexto: l.resposta_texto,
    fotos: (l.imagens ?? []).map((c) => assinadas.get(c)).filter((u): u is string => !!u),
    avaliacao: Array.isArray(l.avaliacao) ? l.avaliacao : [],
    feedback: l.feedback && typeof l.feedback === "object" ? l.feedback : null,
    ajustada: Boolean(l.ajustada_pelo_aluno),
    daProva: Boolean(l.prova_id),
  }));

  return {
    questao: {
      id: q.id,
      topic_id: q.topic_id,
      enunciado: q.enunciado,
      imagem_url: q.imagem_url,
      resolucao: q.resolucao,
      resposta_final: q.resposta_final,
      rubrica: lerRubrica(q.rubrica),
      dificuldade: q.dificuldade,
      subtopico: q.subtopico,
      instituicao: q.instituicao,
      ano: q.ano,
      tempo_estimado_min: q.tempo_estimado_min ?? 15,
    },
    contexto: {
      topicoNome: q.topicos?.nome ?? null,
      materiaId: materia?.id ?? q.topicos?.materia_id ?? null,
      materiaNome: materia?.nome ?? null,
    },
    tentativas: (linhas as RespostaSalva[]).map((t) => ({
      ...t,
      nota: Number(t.nota),
      nota_maxima: Number(t.nota_maxima),
    })),
    historico,
    sequencia,
    cotaIa,
    proximaId,
  };
}
