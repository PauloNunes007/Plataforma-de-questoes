import "server-only";

// Leitura da retrospectiva do semestre. Usada pela página /retrospectiva, pela
// rota que gera a imagem pra compartilhar e pela action da carta da IA — as
// três recomputam do banco, nunca confiam em número vindo do cliente.

import type { SupabaseClient } from "@supabase/supabase-js";
import { LOTE_IN, lerPaginado } from "@/lib/supabase/paginado";
import { calcularRetrospectiva, type Periodo, type Retrospectiva, type TentativaRetro } from "./calc";

type LinhaTentativa = { question_id: string | null; correta: boolean; created_at: string; tempo_gasto_seg?: number | null };

function limites(p: Periodo) {
  const de = new Date(`${p.inicio}T00:00:00`);
  const ate = new Date(`${p.fim}T00:00:00`);
  ate.setDate(ate.getDate() + 1);
  return { de: de.toISOString(), ate: ate.toISOString() };
}

function diaLocal(d: Date): string {
  // "sv-SE" formata como YYYY-MM-DD no fuso do processo (America/Sao_Paulo).
  return d.toLocaleDateString("sv-SE");
}

export async function carregarRetrospectiva(
  supabase: SupabaseClient,
  userId: string,
  periodo: Periodo,
): Promise<Retrospectiva> {
  const { de, ate } = limites(periodo);

  const [linhas, { data: perfil }, simRes, discRes, xp] = await Promise.all([
    lerPaginado<LinhaTentativa>(
      () =>
        supabase
          .from("question_attempts")
          .select("question_id, correta, created_at, tempo_gasto_seg")
          .eq("user_id", userId)
          .gte("created_at", de)
          .lt("created_at", ate),
      { ordenarPor: "created_at", maxPaginas: 30 },
    ),
    supabase.from("profiles").select("nome, username, questoes_total").eq("id", userId).maybeSingle(),
    supabase
      .from("simulados_aluno")
      .select("nota")
      .eq("user_id", userId)
      .eq("status", "concluido")
      .gte("concluido_em", de)
      .lt("concluido_em", ate),
    supabase
      .from("respostas_discursivas")
      .select("nota, nota_maxima")
      .eq("user_id", userId)
      .gte("created_at", de)
      .lt("created_at", ate),
    somarXp(supabase, userId, periodo),
  ]);

  // questão → tópico → matéria (em lotes, por causa do teto de URL)
  const idsQ = [...new Set(linhas.map((l) => l.question_id).filter(Boolean) as string[])];
  const topicoDaQuestao = new Map<string, { topico: string | null; materia: string | null }>();
  for (let i = 0; i < idsQ.length; i += LOTE_IN) {
    const { data } = await supabase
      .from("questions")
      .select("id, topicos(nome, materias(nome))")
      .in("id", idsQ.slice(i, i + LOTE_IN));
    for (const q of (data as { id: string; topicos: unknown }[] | null) ?? []) {
      const t = (Array.isArray(q.topicos) ? q.topicos[0] : q.topicos) as { nome?: string; materias?: unknown } | null;
      const m = (Array.isArray(t?.materias) ? t?.materias[0] : t?.materias) as { nome?: string } | null;
      topicoDaQuestao.set(q.id, { topico: t?.nome ?? null, materia: m?.nome ?? null });
    }
  }

  const tentativas: TentativaRetro[] = linhas.map((l) => {
    const d = new Date(l.created_at);
    const info = l.question_id ? topicoDaQuestao.get(l.question_id) : undefined;
    return {
      dia: diaLocal(d),
      hora: d.getHours(),
      diaSemana: d.getDay(),
      correta: !!l.correta,
      materia: info?.materia ?? null,
      topico: info?.topico ?? null,
      seg: Number(l.tempo_gasto_seg ?? 0) || 0,
    };
  });

  const percentil = await calcularPercentil(supabase, Number(perfil?.questoes_total ?? 0));

  return calcularRetrospectiva({
    periodo,
    nome: (perfil?.username ? `@${perfil.username}` : perfil?.nome) || "Estudante",
    tentativas,
    simulados: ((simRes.data as { nota: number | null }[] | null) ?? []).map((s) => ({ nota: s.nota == null ? null : Number(s.nota) })),
    discursivas: ((discRes.data as { nota: number; nota_maxima: number }[] | null) ?? []).map((d) => ({
      nota: Number(d.nota),
      notaMaxima: Number(d.nota_maxima),
    })),
    xp,
    percentil,
  });
}

async function somarXp(supabase: SupabaseClient, userId: string, p: Periodo): Promise<number> {
  type Linha = { xp_pago?: number | null; xp_recompensa: number | null };
  let { data, error } = (await supabase
    .from("missions")
    .select("xp_pago, xp_recompensa")
    .eq("user_id", userId)
    .eq("concluida", true)
    .gte("data", p.inicio)
    .lte("data", p.fim)) as { data: Linha[] | null; error: { code?: string } | null };
  if (error?.code === "42703") {
    // sem supabase_xp_pago.sql: cai pra estimativa gravada na criação
    ({ data, error } = (await supabase
      .from("missions")
      .select("xp_recompensa")
      .eq("user_id", userId)
      .eq("concluida", true)
      .gte("data", p.inicio)
      .lte("data", p.fim)) as { data: Linha[] | null; error: { code?: string } | null });
  }
  return (data ?? []).reduce((s, m) => s + Number(m.xp_pago ?? m.xp_recompensa ?? 0), 0);
}

async function calcularPercentil(supabase: SupabaseClient, minhas: number): Promise<number | null> {
  if (minhas <= 0) return null;
  const [{ count: total }, { count: abaixo }] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }).gt("questoes_total", 0),
    supabase.from("profiles").select("id", { count: "exact", head: true }).gt("questoes_total", 0).lt("questoes_total", minhas),
  ]);
  if (!total || total < 10) return null; // amostra pequena demais pra virar "top X%"
  return Math.round(((abaixo ?? 0) / total) * 100);
}
