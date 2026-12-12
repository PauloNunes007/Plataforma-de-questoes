"use server";

// Escritas da PROVA discursiva. O cliente só diz QUAL disciplina, QUAIS
// tópicos e QUANTAS questões: o sorteio, a nota de cada questão e a nota
// final são sempre decididos aqui, a partir do banco.

import { revalidatePath } from "next/cache";
import OpenAI from "openai";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { CorrecaoIaRecusada, MODELO_CORRECAO, corrigirProvaComIa, type ImagemResposta } from "./corretor-ia";
import { carregarLimiteProvas, contarCorrecoesProva } from "./provas-data";
import { criarProvaDiscursiva } from "./sortear";
import { ehPro } from "@/lib/plano/plano";
import {
  BUCKET_RESPOSTAS,
  MAX_FOTOS_PROVA,
  calcularNota,
  ehNivel,
  lerRubrica,
  notaFinalProva,
  notaMaxima,
  type AvaliacaoCriterio,
  type QuestaoDiscursiva,
} from "./tipos";

type Resultado<T> = { ok: true; dados: T } | { ok: false; erro: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function caminhoDoAluno(caminho: unknown, userId: string): caminho is string {
  return typeof caminho === "string" && caminho.startsWith(`${userId}/`) && !caminho.includes("..") && caminho.length < 200;
}


// ─────────────────────────────────────────────────────────────────────────────
// Montar
// ─────────────────────────────────────────────────────────────────────────────

export async function montarProvaAction(input: {
  materiaId: string;
  topicoIds: string[];
  quantidade: number;
}): Promise<Resultado<{ id: string }>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, erro: "Sua sessão expirou. Entre de novo." };
  if (!UUID.test(String(input.materiaId))) return { ok: false, erro: "Escolha uma disciplina." };

  const limite = await carregarLimiteProvas(supabase, user.id);
  if (limite.restantesSemana === 0) {
    return {
      ok: false,
      erro: "No plano grátis é 1 prova discursiva por semana. Com o Pro você monta quantas quiser.",
    };
  }

  const criada = await criarProvaDiscursiva(supabase, user.id, input);
  if (!criada.ok) {
    return {
      ok: false,
      erro: criada.erro === "sem_questoes" ? "Ainda não há questões discursivas nessa disciplina." : "Não consegui montar a prova agora. Tente de novo.",
    };
  }
  const data = { id: criada.id };
  revalidatePath("/discursivas/prova");
  return { ok: true, dados: { id: data.id } };
}

// ─────────────────────────────────────────────────────────────────────────────
// Leitura comum às duas correções
// ─────────────────────────────────────────────────────────────────────────────

async function lerProvaAberta(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  provaId: string,
): Promise<{ prova: { id: string; iniciada_em: string }; questoes: QuestaoDiscursiva[] } | string> {
  if (!UUID.test(String(provaId))) return "Prova não encontrada.";
  const { data: prova } = await supabase
    .from("provas_discursivas")
    .select("id, questao_ids, status, iniciada_em")
    .eq("id", provaId)
    .eq("user_id", userId)
    .maybeSingle();
  if (!prova) return "Prova não encontrada.";
  if (prova.status !== "em_andamento") return "Esta prova já foi corrigida.";
  const ids = prova.questao_ids as string[];
  const { data: linhas } = await supabase
    .from("questoes_discursivas")
    .select(
      "id, topic_id, enunciado, imagem_url, resolucao, resposta_final, rubrica, dificuldade, subtopico, instituicao, ano, tempo_estimado_min",
    )
    .in("id", ids);
  const porId = new Map((linhas || []).map((q) => [q.id, q]));
  const questoes = ids
    .map((id) => porId.get(id))
    .filter(Boolean)
    .map((q) => ({ ...q!, rubrica: lerRubrica(q!.rubrica), tempo_estimado_min: q!.tempo_estimado_min ?? 15 })) as QuestaoDiscursiva[];
  if (questoes.length === 0) return "As questões desta prova não estão mais no banco.";
  return { prova: { id: prova.id, iniciada_em: prova.iniciada_em }, questoes };
}

/** Grava as respostas por questão e fecha a prova. */
async function fecharProva(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  prova: { id: string; iniciada_em: string },
  modo: "auto" | "ia",
  itens: { questao: QuestaoDiscursiva; avaliacao: AvaliacaoCriterio[]; feedback: unknown }[],
  imagens: string[],
  feedbackGeral: unknown,
): Promise<Resultado<{ nota: number }>> {
  const tempo = Math.max(0, Math.min(Math.round((Date.now() - new Date(prova.iniciada_em).getTime()) / 1000), 24 * 3600));
  const linhas = itens.map(({ questao, avaliacao, feedback }) => ({
    user_id: userId,
    questao_id: questao.id,
    prova_id: prova.id,
    resposta_texto: null,
    imagens,
    modo,
    avaliacao,
    feedback: modo === "ia" ? feedback : null,
    ajustada_pelo_aluno: false,
    nota: calcularNota(questao.rubrica, avaliacao),
    nota_maxima: notaMaxima(questao.rubrica),
    tempo_gasto_seg: null,
  }));
  const nota = notaFinalProva(linhas.map((l) => ({ nota: l.nota, max: l.nota_maxima })));

  // Fecha a prova ANTES de inserir as respostas, condicionado a ainda estar
  // aberta: dois cliques (ou duas abas) não gravam a correção duas vezes.
  const { data: fechada, error: erroFechar } = await supabase
    .from("provas_discursivas")
    .update({
      status: "corrigida",
      modo,
      nota,
      nota_maxima: 10,
      imagens,
      feedback: feedbackGeral,
      corrigida_em: new Date().toISOString(),
      tempo_gasto_seg: tempo,
    })
    .eq("id", prova.id)
    .eq("status", "em_andamento")
    .select("id");
  if (erroFechar || !fechada || fechada.length === 0) {
    if (erroFechar) console.error("[provas-discursivas] fechar", erroFechar);
    return { ok: false, erro: "Esta prova já foi corrigida — recarregue a página." };
  }
  const { error } = await supabase.from("respostas_discursivas").insert(linhas);
  if (error) console.error("[provas-discursivas] respostas", error);

  revalidatePath("/discursivas");
  revalidatePath("/discursivas/prova");
  return { ok: true, dados: { nota } };
}

// ─────────────────────────────────────────────────────────────────────────────
// Autocorreção (o aluno marca a rubrica de cada questão)
// ─────────────────────────────────────────────────────────────────────────────

export async function salvarAutocorrecaoProvaAction(input: {
  provaId: string;
  avaliacoes: Record<string, AvaliacaoCriterio[]>;
  imagens: string[];
}): Promise<Resultado<{ nota: number }>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, erro: "Sua sessão expirou. Entre de novo." };

  const lida = await lerProvaAberta(supabase, user.id, input.provaId);
  if (typeof lida === "string") return { ok: false, erro: lida };

  const itens = [];
  for (const questao of lida.questoes) {
    const ids = new Set(questao.rubrica.map((c) => c.id));
    const bruta = input.avaliacoes?.[questao.id];
    const avaliacao = (Array.isArray(bruta) ? bruta : [])
      .filter((a) => a && ids.has(a.criterio_id) && ehNivel(a.nivel))
      .map((a) => ({ criterio_id: a.criterio_id, nivel: a.nivel, comentario: null }));
    if (avaliacao.length < questao.rubrica.length) {
      return { ok: false, erro: "Marque todos os critérios de todas as questões antes de fechar a nota." };
    }
    itens.push({ questao, avaliacao, feedback: null });
  }
  const imagens = (Array.isArray(input.imagens) ? input.imagens : [])
    .filter((c) => caminhoDoAluno(c, user.id))
    .slice(0, MAX_FOTOS_PROVA);
  return fecharProva(supabase, user.id, lida.prova, "auto", itens, imagens, null);
}

// ─────────────────────────────────────────────────────────────────────────────
// Correção por IA (fotos da prova inteira)
// ─────────────────────────────────────────────────────────────────────────────

export async function corrigirProvaComIaAction(input: {
  provaId: string;
  imagens: string[];
}): Promise<Resultado<{ nota: number }>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, erro: "Sua sessão expirou. Entre de novo." };
  if (!process.env.OPENAI_API_KEY) {
    return { ok: false, erro: "A correção por IA ainda não foi ativada nesta plataforma. Use a autocorreção." };
  }

  const imagens = (Array.isArray(input.imagens) ? input.imagens : [])
    .filter((c) => caminhoDoAluno(c, user.id))
    .slice(0, MAX_FOTOS_PROVA);
  if (imagens.length === 0) return { ok: false, erro: "Envie as fotos da sua prova antes de pedir a correção." };

  const lida = await lerProvaAberta(supabase, user.id, input.provaId);
  if (typeof lida === "string") return { ok: false, erro: lida };

  const admin = createAdminClient();
  const { data: perfil } = await supabase.from("profiles").select("plano, plano_expira_em").eq("id", user.id).maybeSingle();
  const pro = ehPro(perfil);
  if (!pro) {
    return { ok: false, erro: "A correção por IA é exclusiva do plano Pro. Use a autocorreção com o gabarito." };
  }
  const cota = await contarCorrecoesProva(admin, user.id, pro);
  if (cota.usadas >= cota.limite) {
    return {
      ok: false,
      erro: pro
        ? `Você usou as ${cota.limite} correções de prova por IA de hoje. A autocorreção continua liberada.`
        : "A correção por IA é exclusiva do plano Pro.",
    };
  }

  let fotos: ImagemResposta[];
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
    const r = await corrigirProvaComIa(lida.questoes, fotos);
    const porId = new Map(r.questoes.map((q) => [q.questaoId, q]));
    const itens = lida.questoes.map((questao) => {
      const c = porId.get(questao.id)!;
      return { questao, avaliacao: c.avaliacao, feedback: c.feedback };
    });
    const fechado = await fecharProva(supabase, user.id, lida.prova, "ia", itens, imagens, {
      comentarioGeral: r.comentarioGeral,
      legibilidade: r.legibilidade,
    });
    if (fechado.ok) {
      await admin.from("correcoes_ia_uso").insert({
        user_id: user.id,
        questao_id: null,
        prova_id: lida.prova.id,
        modelo: MODELO_CORRECAO,
        tokens_entrada: r.tokensEntrada,
        tokens_saida: r.tokensSaida,
      });
    }
    return fechado;
  } catch (e) {
    if (e instanceof CorrecaoIaRecusada) return { ok: false, erro: e.message };
    if (e instanceof OpenAI.RateLimitError) {
      if (e.code === "insufficient_quota") {
        console.error("[provas-discursivas] crédito da OpenAI esgotado — recarregue em platform.openai.com");
        return { ok: false, erro: "A correção por IA está indisponível no momento. Use a autocorreção." };
      }
      return { ok: false, erro: "Muita gente corrigindo agora. Espere um minutinho e tente de novo." };
    }
    if (e instanceof OpenAI.AuthenticationError) {
      console.error("[provas-discursivas] OPENAI_API_KEY inválida");
      return { ok: false, erro: "A correção por IA está indisponível no momento. Use a autocorreção." };
    }
    console.error("[provas-discursivas] falha na correção", e);
    return { ok: false, erro: "A correção por IA falhou agora. Tente de novo em instantes." };
  }
}