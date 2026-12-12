// Leituras da PROVA discursiva (montador e tela da prova). Sem "use server":
// recebe o SupabaseClient da página, como os outros `*-data.ts`.

import type { SupabaseClient } from "@supabase/supabase-js";
import { ehPro } from "@/lib/plano/plano";
import { questlySegundaDaSemana } from "@/lib/questly/liga";
import {
  LIMITE_PROVA_IA_FREE_SEMANA,
  LIMITE_PROVA_IA_PRO_DIA,
  PROVA_FREE_POR_SEMANA,
  lerRubrica,
  type AvaliacaoCriterio,
  type FeedbackIa,
  type QuestaoDiscursiva,
} from "./tipos";

type UsuarioMin = { id: string };

function umSo<T>(v: T | T[] | null | undefined): T | null {
  if (!v) return null;
  return Array.isArray(v) ? (v[0] ?? null) : v;
}

// ─────────────────────────────── montador ───────────────────────────────

export type TopicoMontador = { id: string; nome: string; ordem: number | null; total: number; ineditas: number };
export type MateriaMontador = {
  id: string;
  nome: string;
  minha: boolean;
  total: number;
  topicos: TopicoMontador[];
};

export type ProvaResumo = {
  id: string;
  materiaNome: string;
  qtd: number;
  status: "em_andamento" | "corrigida";
  modo: "auto" | "ia" | null;
  nota: number | null;
  createdAt: string;
};

export type LimiteProvas = {
  pro: boolean;
  /** Quantas provas o grátis ainda pode montar nesta semana (null = ilimitado). */
  restantesSemana: number | null;
};

export type DadosMontadorProva = {
  materias: MateriaMontador[];
  historico: ProvaResumo[];
  limite: LimiteProvas;
  /** false quando supabase_provas_discursivas.sql ainda não rodou. */
  disponivel: boolean;
};

/** Início da semana (segunda, 00:00 local) em ISO — mesma régua da liga e do
 *  limite de simulados do plano grátis. */
export function inicioDaSemanaIso(): string {
  const segunda = questlySegundaDaSemana(new Date());
  return new Date(`${segunda}T00:00:00`).toISOString();
}

export async function carregarLimiteProvas(supabase: SupabaseClient, userId: string): Promise<LimiteProvas> {
  const [{ data: perfil }, { count }] = await Promise.all([
    supabase.from("profiles").select("plano, plano_expira_em").eq("id", userId).maybeSingle(),
    supabase
      .from("provas_discursivas")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .gte("created_at", inicioDaSemanaIso()),
  ]);
  const pro = ehPro(perfil);
  return { pro, restantesSemana: pro ? null : Math.max(0, PROVA_FREE_POR_SEMANA - (count ?? 0)) };
}

export async function carregarMontadorProva(
  supabase: SupabaseClient,
  user: UsuarioMin,
): Promise<DadosMontadorProva> {
  const [questoesRes, feitasRes, subjectsRes, provasRes, limite] = await Promise.all([
    supabase
      .from("questoes_discursivas")
      .select("id, topicos(id, nome, ordem, materias(id, nome))")
      .limit(2000),
    supabase.from("respostas_discursivas").select("questao_id").eq("user_id", user.id).limit(2000),
    supabase.from("subjects").select("materia_id").eq("user_id", user.id),
    supabase
      .from("provas_discursivas")
      .select("id, materia_nome, questao_ids, status, modo, nota, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20),
    carregarLimiteProvas(supabase, user.id),
  ]);

  const feitas = new Set((feitasRes.data || []).map((r) => r.questao_id as string));
  const minhas = new Set((subjectsRes.data || []).map((s) => s.materia_id as string));
  const materias = new Map<string, MateriaMontador>();

  type Linha = {
    id: string;
    topicos: { id: string; nome: string; ordem: number | null; materias: unknown } | null;
  };
  for (const q of (questoesRes.data || []) as unknown as Linha[]) {
    const t = q.topicos;
    const m = umSo(t?.materias as { id: string; nome: string } | { id: string; nome: string }[] | null);
    if (!t || !m) continue;
    let mat = materias.get(m.id);
    if (!mat) {
      mat = { id: m.id, nome: m.nome, minha: minhas.has(m.id), total: 0, topicos: [] };
      materias.set(m.id, mat);
    }
    let top = mat.topicos.find((x) => x.id === t.id);
    if (!top) {
      top = { id: t.id, nome: t.nome, ordem: t.ordem, total: 0, ineditas: 0 };
      mat.topicos.push(top);
    }
    top.total += 1;
    if (!feitas.has(q.id)) top.ineditas += 1;
    mat.total += 1;
  }

  const lista = Array.from(materias.values());
  for (const m of lista) m.topicos.sort((a, b) => (a.ordem ?? 999) - (b.ordem ?? 999));
  lista.sort((a, b) => Number(b.minha) - Number(a.minha) || a.nome.localeCompare(b.nome, "pt-BR"));

  return {
    materias: lista,
    historico: (provasRes.data || []).map((p) => ({
      id: p.id,
      materiaNome: p.materia_nome,
      qtd: (p.questao_ids as string[]).length,
      status: p.status,
      modo: p.modo,
      nota: p.nota == null ? null : Number(p.nota),
      createdAt: p.created_at,
    })),
    limite,
    disponivel: !provasRes.error,
  };
}

// ─────────────────────────────── a prova ───────────────────────────────

export type QuestaoDaProva = QuestaoDiscursiva & { topicoNome: string | null };

export type CorrecaoDaQuestao = {
  questaoId: string;
  avaliacao: AvaliacaoCriterio[];
  feedback: FeedbackIa | null;
  nota: number;
  notaMaxima: number;
};

export type FeedbackProva = { comentarioGeral: string; legibilidade: "boa" | "parcial" | "ruim" };

export type CotaProvaIa = { usadas: number; limite: number; janela: "dia" | "semana"; pro: boolean; disponivel: boolean };

export type DadosProva = {
  id: string;
  materiaNome: string;
  duracaoMin: number;
  iniciadaEm: string;
  status: "em_andamento" | "corrigida";
  modo: "auto" | "ia" | null;
  nota: number | null;
  notaMaxima: number | null;
  tempoGastoSeg: number | null;
  feedback: FeedbackProva | null;
  questoes: QuestaoDaProva[];
  correcoes: CorrecaoDaQuestao[];
  cotaIa: CotaProvaIa;
  aluno: { nome: string | null; email: string };
};

export async function contarCorrecoesProva(
  supabase: SupabaseClient,
  userId: string,
  pro: boolean,
): Promise<{ usadas: number; limite: number; janela: "dia" | "semana" }> {
  const desde = new Date();
  if (pro) desde.setHours(0, 0, 0, 0);
  else desde.setDate(desde.getDate() - 7);
  const { count } = await supabase
    .from("correcoes_ia_uso")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .not("prova_id", "is", null)
    .gte("created_at", desde.toISOString());
  return {
    usadas: count ?? 0,
    limite: pro ? LIMITE_PROVA_IA_PRO_DIA : LIMITE_PROVA_IA_FREE_SEMANA,
    janela: pro ? "dia" : "semana",
  };
}

export async function carregarProva(
  supabase: SupabaseClient,
  user: UsuarioMin & { email?: string | null },
  id: string,
): Promise<DadosProva | null> {
  const [provaRes, perfilRes] = await Promise.all([
    supabase
      .from("provas_discursivas")
      .select(
        "id, materia_nome, questao_ids, duracao_min, iniciada_em, status, modo, nota, nota_maxima, tempo_gasto_seg, feedback",
      )
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase.from("profiles").select("nome, plano, plano_expira_em").eq("id", user.id).maybeSingle(),
  ]);
  const p = provaRes.data;
  if (!p) return null;
  const ids = (p.questao_ids as string[]) ?? [];
  const pro = ehPro(perfilRes.data);

  const [questoesRes, respostasRes, cota] = await Promise.all([
    supabase
      .from("questoes_discursivas")
      .select(
        "id, topic_id, enunciado, imagem_url, resolucao, resposta_final, rubrica, dificuldade, subtopico, instituicao, ano, tempo_estimado_min, topicos(nome)",
      )
      .in("id", ids),
    p.status === "corrigida"
      ? supabase
          .from("respostas_discursivas")
          .select("questao_id, avaliacao, feedback, nota, nota_maxima")
          .eq("prova_id", p.id)
      : Promise.resolve({ data: [] as unknown[] }),
    contarCorrecoesProva(supabase, user.id, pro),
  ]);

  type LinhaQ = Omit<QuestaoDiscursiva, "rubrica" | "tempo_estimado_min"> & {
    rubrica: unknown;
    tempo_estimado_min: number | null;
    topicos: { nome: string } | { nome: string }[] | null;
  };
  const porId = new Map(((questoesRes.data || []) as unknown as LinhaQ[]).map((q) => [q.id, q]));
  // A ordem é a da prova (numeração da folha), não a que o banco devolveu.
  const questoes: QuestaoDaProva[] = ids
    .map((qid) => porId.get(qid))
    .filter((q): q is LinhaQ => Boolean(q))
    .map((q) => ({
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
      topicoNome: umSo(q.topicos)?.nome ?? null,
    }));

  type LinhaR = { questao_id: string; avaliacao: AvaliacaoCriterio[]; feedback: FeedbackIa | null; nota: number; nota_maxima: number };
  const correcoes = ((respostasRes.data || []) as LinhaR[]).map((r) => ({
    questaoId: r.questao_id,
    avaliacao: r.avaliacao ?? [],
    feedback: r.feedback,
    nota: Number(r.nota),
    notaMaxima: Number(r.nota_maxima),
  }));

  return {
    id: p.id,
    materiaNome: p.materia_nome,
    duracaoMin: p.duracao_min,
    iniciadaEm: p.iniciada_em,
    status: p.status,
    modo: p.modo,
    nota: p.nota == null ? null : Number(p.nota),
    notaMaxima: p.nota_maxima == null ? null : Number(p.nota_maxima),
    tempoGastoSeg: p.tempo_gasto_seg,
    feedback: (p.feedback as FeedbackProva | null) ?? null,
    questoes,
    correcoes,
    cotaIa: { ...cota, pro, disponivel: Boolean(process.env.OPENAI_API_KEY) },
    aluno: { nome: perfilRes.data?.nome ?? null, email: user.email ?? "" },
  };
}