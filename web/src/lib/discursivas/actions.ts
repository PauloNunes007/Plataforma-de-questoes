"use server";

// Escritas das questões discursivas. Padrão do app: o cliente nunca fala com
// o banco pra gravar — chama estas actions, que conferem sessão e RECALCULAM
// tudo o que importa (a nota sai da rubrica do banco + avaliação, nunca de
// um número vindo do navegador).

import { revalidatePath } from "next/cache";
import OpenAI from "openai";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { ehPro } from "@/lib/plano/plano";
import { CorrecaoIaRecusada, MODELO_CORRECAO, corrigirComIa, type ImagemResposta } from "./corretor-ia";
import {
  BUCKET_RESPOSTAS,
  LIMITE_IA_DIA_FREE,
  LIMITE_IA_DIA_PRO,
  MAX_FOTOS,
  calcularNota,
  ehNivel,
  lerRubrica,
  notaMaxima,
  type AvaliacaoCriterio,
  type FeedbackIa,
  type QuestaoDiscursiva,
} from "./tipos";

// (arquivo "use server" só pode exportar funções async — constantes moram em tipos.ts)
const MAX_TEXTO = 20000;

type Resultado<T> = { ok: true; dados: T } | { ok: false; erro: string };

function inicioDoDiaIso(): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

/** Caminho de foto aceito: dentro da pasta do próprio aluno, sem `..`.
 *  O array vem do cliente e vira leitura via service_role — sem esta checagem,
 *  um aluno pediria a correção da foto de outro. */
function caminhoDoAluno(caminho: unknown, userId: string): caminho is string {
  return (
    typeof caminho === "string" &&
    caminho.startsWith(`${userId}/`) &&
    !caminho.includes("..") &&
    caminho.length < 200
  );
}

async function lerQuestao(
  supabase: Awaited<ReturnType<typeof createClient>>,
  questaoId: string,
): Promise<QuestaoDiscursiva | null> {
  const { data } = await supabase
    .from("questoes_discursivas")
    .select(
      "id, topic_id, enunciado, imagem_url, resolucao, resposta_final, rubrica, dificuldade, subtopico, instituicao, ano, tempo_estimado_min",
    )
    .eq("id", questaoId)
    .maybeSingle();
  if (!data) return null;
  return { ...data, rubrica: lerRubrica(data.rubrica), tempo_estimado_min: data.tempo_estimado_min ?? 15 };
}

// ─────────────────────────────────────────────────────────────────────────────
// Correção por IA
// ─────────────────────────────────────────────────────────────────────────────

export type CorrecaoIaPronta = {
  avaliacao: AvaliacaoCriterio[];
  feedback: FeedbackIa;
  nota: number;
  notaMaxima: number;
  restantesHoje: number;
};

export async function corrigirComIaAction(input: {
  questaoId: string;
  respostaTexto: string;
  imagens: string[];
}): Promise<Resultado<CorrecaoIaPronta>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, erro: "Sua sessão expirou. Entre de novo." };

  if (!process.env.OPENAI_API_KEY) {
    return { ok: false, erro: "A correção por IA ainda não foi ativada nesta plataforma. Use a autocorreção." };
  }

  const texto = String(input.respostaTexto ?? "").slice(0, MAX_TEXTO);
  const imagens = (Array.isArray(input.imagens) ? input.imagens : [])
    .filter((c) => caminhoDoAluno(c, user.id))
    .slice(0, MAX_FOTOS);
  if (!texto.trim() && imagens.length === 0) {
    return { ok: false, erro: "Escreva sua resolução ou envie uma foto dela antes de pedir a correção." };
  }

  const admin = createAdminClient();

  // Cota do dia — contada no servidor, na tabela de uso (só o service_role
  // escreve nela, então o aluno não tem como "devolver" uma correção).
  const [{ count }, { data: perfil }, questao] = await Promise.all([
    admin
      .from("correcoes_ia_uso")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .gte("created_at", inicioDoDiaIso()),
    supabase.from("profiles").select("plano, plano_expira_em").eq("id", user.id).maybeSingle(),
    lerQuestao(supabase, input.questaoId),
  ]);
  if (!questao) return { ok: false, erro: "Questão não encontrada." };
  if (questao.rubrica.length === 0) return { ok: false, erro: "Esta questão ainda não tem rubrica de correção." };

  const limite = ehPro(perfil) ? LIMITE_IA_DIA_PRO : LIMITE_IA_DIA_FREE;
  const usadas = count ?? 0;
  if (usadas >= limite) {
    return {
      ok: false,
      erro: ehPro(perfil)
        ? `Você usou as ${limite} correções por IA de hoje. Amanhã tem mais — até lá, a autocorreção está liberada.`
        : `Você usou as ${limite} correções por IA grátis de hoje. Com o Pro são ${LIMITE_IA_DIA_PRO} por dia — e a autocorreção é sempre livre.`,
    };
  }

  // Fotos: lidas com service_role (bucket privado) e mandadas em base64.
  let fotos: ImagemResposta[] = [];
  try {
    fotos = await Promise.all(
      imagens.map(async (caminho) => {
        const { data, error } = await admin.storage.from(BUCKET_RESPOSTAS).download(caminho);
        if (error || !data) throw new Error("foto");
        const tipo = data.type === "image/png" || data.type === "image/webp" ? data.type : "image/jpeg";
        return { base64: Buffer.from(await data.arrayBuffer()).toString("base64"), mediaType: tipo };
      }),
    );
  } catch {
    return { ok: false, erro: "Não consegui abrir uma das fotos. Envie de novo e tente outra vez." };
  }

  try {
    const r = await corrigirComIa(questao, texto, fotos);
    // Registra o consumo SÓ depois de a correção dar certo: falha do modelo
    // ou da rede não pode comer a cota do aluno.
    await admin.from("correcoes_ia_uso").insert({
      user_id: user.id,
      questao_id: questao.id,
      modelo: MODELO_CORRECAO,
      tokens_entrada: r.tokensEntrada,
      tokens_saida: r.tokensSaida,
    });
    return {
      ok: true,
      dados: {
        avaliacao: r.avaliacao,
        feedback: r.feedback,
        nota: calcularNota(questao.rubrica, r.avaliacao),
        notaMaxima: notaMaxima(questao.rubrica),
        restantesHoje: Math.max(0, limite - usadas - 1),
      },
    };
  } catch (e) {
    if (e instanceof CorrecaoIaRecusada) return { ok: false, erro: e.message };
    if (e instanceof OpenAI.RateLimitError) {
      // A OpenAI responde 429 tanto pra excesso de pedidos quanto pra CRÉDITO
      // ESGOTADO (code "insufficient_quota"); este segundo não passa esperando.
      if (e.code === "insufficient_quota") {
        console.error("[discursivas] crédito da OpenAI esgotado — recarregue em platform.openai.com");
        return { ok: false, erro: "A correção por IA está indisponível no momento. Use a autocorreção." };
      }
      return { ok: false, erro: "Muita gente corrigindo agora. Espere um minutinho e tente de novo." };
    }
    if (e instanceof OpenAI.AuthenticationError) {
      console.error("[discursivas] OPENAI_API_KEY inválida");
      return { ok: false, erro: "A correção por IA está indisponível no momento. Use a autocorreção." };
    }
    if (e instanceof OpenAI.APIError) {
      console.error("[discursivas] erro da API", e.status, e.message);
      return { ok: false, erro: "A correção por IA falhou agora. Tente de novo em instantes." };
    }
    console.error("[discursivas] falha na correção", e);
    return { ok: false, erro: "A correção por IA falhou agora. Tente de novo em instantes." };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Salvar a tentativa corrigida (autocorreção ou IA, com ou sem ajuste)
// ─────────────────────────────────────────────────────────────────────────────

export async function salvarRespostaDiscursivaAction(input: {
  questaoId: string;
  respostaTexto: string;
  imagens: string[];
  modo: "auto" | "ia";
  avaliacao: AvaliacaoCriterio[];
  feedback: FeedbackIa | null;
  ajustada: boolean;
  tempoGastoSeg: number | null;
}): Promise<Resultado<{ id: string; nota: number; notaMaxima: number }>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, erro: "Sua sessão expirou. Entre de novo." };

  const questao = await lerQuestao(supabase, input.questaoId);
  if (!questao) return { ok: false, erro: "Questão não encontrada." };

  const idsValidos = new Set(questao.rubrica.map((c) => c.id));
  const avaliacao: AvaliacaoCriterio[] = (Array.isArray(input.avaliacao) ? input.avaliacao : [])
    .filter((a) => a && idsValidos.has(a.criterio_id) && ehNivel(a.nivel))
    .map((a) => ({
      criterio_id: a.criterio_id,
      nivel: a.nivel,
      comentario: typeof a.comentario === "string" ? a.comentario.slice(0, 1000) : null,
    }));
  if (avaliacao.length === 0) return { ok: false, erro: "Marque a rubrica antes de salvar." };

  const modo = input.modo === "ia" ? "ia" : "auto";
  const nota = calcularNota(questao.rubrica, avaliacao);
  const max = notaMaxima(questao.rubrica);
  const tempo =
    typeof input.tempoGastoSeg === "number" && Number.isFinite(input.tempoGastoSeg)
      ? Math.max(0, Math.min(Math.round(input.tempoGastoSeg), 6 * 3600))
      : null;

  const { data, error } = await supabase
    .from("respostas_discursivas")
    .insert({
      user_id: user.id,
      questao_id: questao.id,
      resposta_texto: String(input.respostaTexto ?? "").slice(0, MAX_TEXTO) || null,
      imagens: (Array.isArray(input.imagens) ? input.imagens : []).filter((c) => caminhoDoAluno(c, user.id)).slice(0, MAX_FOTOS),
      modo,
      avaliacao,
      feedback: modo === "ia" ? input.feedback : null,
      ajustada_pelo_aluno: modo === "ia" && Boolean(input.ajustada),
      nota,
      nota_maxima: max,
      tempo_gasto_seg: tempo,
    })
    .select("id")
    .single();

  if (error || !data) {
    console.error("[discursivas] salvar", error);
    return { ok: false, erro: "Não consegui salvar sua nota. Tente de novo." };
  }

  revalidatePath("/discursivas");
  return { ok: true, dados: { id: data.id, nota, notaMaxima: max } };
}

/** URLs assinadas (1h) das fotos de uma tentativa — o bucket é privado.
 *  Usa o client do próprio aluno: a política de storage só deixa ler a
 *  pasta dele, então pedir o caminho de outro simplesmente falha. */
export async function assinarFotosAction(caminhos: string[]): Promise<string[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];
  const validos = caminhos.filter((c) => caminhoDoAluno(c, user.id)).slice(0, MAX_FOTOS);
  if (validos.length === 0) return [];
  const { data } = await supabase.storage.from(BUCKET_RESPOSTAS).createSignedUrls(validos, 3600);
  return (data || []).map((d) => d.signedUrl).filter(Boolean) as string[];
}
