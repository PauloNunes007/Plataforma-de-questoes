import "server-only";

// Sorteio + criação de uma prova discursiva. Mora fora de `provas-actions.ts`
// porque tem dois chamadores: a prova discursiva avulsa (/discursivas/prova) e
// a PARTE discursiva de um simulado misto (lib/simulados/actions.ts). Os dois
// precisam da mesma regra — inéditas primeiro, rodízio entre tópicos — e um
// arquivo "use server" não pode exportar uma função que não seja endpoint.

import type { SupabaseClient } from "@supabase/supabase-js";
import { PROVA_QTD_MAX, PROVA_QTD_MIN, duracaoSugeridaProva } from "./tipos";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function embaralhar<T>(lista: T[]): T[] {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export type ProvaCriada = { ok: true; id: string; questoes: number } | { ok: false; erro: "sem_questoes" | "invalido" };

/** Quantas discursivas o banco tem por matéria (para o montador oferecer, ou não, a parte discursiva). */
export async function contarDiscursivasPorMateria(supabase: SupabaseClient): Promise<Record<string, number>> {
  const { data } = await supabase.from("questoes_discursivas").select("id, topicos!inner(materia_id)").limit(5000);
  const mapa: Record<string, number> = {};
  for (const q of (data || []) as unknown as { topicos: { materia_id: string } | { materia_id: string }[] | null }[]) {
    const t = Array.isArray(q.topicos) ? q.topicos[0] : q.topicos;
    if (t?.materia_id) mapa[t.materia_id] = (mapa[t.materia_id] ?? 0) + 1;
  }
  return mapa;
}

export async function criarProvaDiscursiva(
  supabase: SupabaseClient,
  userId: string,
  input: { materiaId: string; topicoIds: string[]; quantidade: number },
): Promise<ProvaCriada> {
  if (!UUID.test(String(input.materiaId))) return { ok: false, erro: "invalido" };
  const qtd = Math.max(PROVA_QTD_MIN, Math.min(PROVA_QTD_MAX, Math.round(Number(input.quantidade) || 0)));

  const [questoesRes, feitasRes, materiaRes] = await Promise.all([
    supabase
      .from("questoes_discursivas")
      .select("id, topic_id, tempo_estimado_min, topicos!inner(materia_id)")
      .eq("topicos.materia_id", input.materiaId)
      .limit(2000),
    supabase.from("respostas_discursivas").select("questao_id").eq("user_id", userId).limit(2000),
    supabase.from("materias").select("nome").eq("id", input.materiaId).maybeSingle(),
  ]);
  if (!materiaRes.data) return { ok: false, erro: "invalido" };

  type Linha = { id: string; topic_id: string; tempo_estimado_min: number | null };
  let pool = (questoesRes.data || []) as unknown as Linha[];

  // Tópicos pedidos: só valem os que são DESTA matéria (o array vem do cliente).
  const pedidos = new Set((Array.isArray(input.topicoIds) ? input.topicoIds : []).filter((t) => UUID.test(String(t))));
  const recorte = pedidos.size > 0 ? pool.filter((q) => pedidos.has(q.topic_id)) : pool;
  if (recorte.length > 0) pool = recorte;
  if (pool.length === 0) return { ok: false, erro: "sem_questoes" };

  // Prioriza inéditas e espalha pelos tópicos (rodízio) — 5 questões de um
  // tópico só não é prova, é lista.
  const feitas = new Set((feitasRes.data || []).map((r) => r.questao_id as string));
  const porTopico = new Map<string, Linha[]>();
  for (const q of embaralhar(pool)) {
    const l = porTopico.get(q.topic_id) ?? [];
    l.push(q);
    porTopico.set(q.topic_id, l);
  }
  for (const l of porTopico.values()) l.sort((a, b) => Number(feitas.has(a.id)) - Number(feitas.has(b.id)));
  const filas = embaralhar(Array.from(porTopico.values()));
  const escolhidas: Linha[] = [];
  while (escolhidas.length < qtd && filas.some((f) => f.length > 0)) {
    const comInedita = filas.filter((f) => f.length > 0 && !feitas.has(f[0].id));
    const rodada = comInedita.length > 0 ? comInedita : filas.filter((f) => f.length > 0);
    for (const f of rodada) {
      if (escolhidas.length >= qtd) break;
      escolhidas.push(f.shift()!);
    }
  }

  const { data, error } = await supabase
    .from("provas_discursivas")
    .insert({
      user_id: userId,
      materia_id: input.materiaId,
      materia_nome: materiaRes.data.nome,
      questao_ids: escolhidas.map((q) => q.id),
      topico_ids: pedidos.size > 0 ? Array.from(pedidos) : null,
      duracao_min: duracaoSugeridaProva(escolhidas.map((q) => q.tempo_estimado_min ?? 15)),
    })
    .select("id")
    .single();
  if (error || !data) {
    console.error("[provas-discursivas] criar", error);
    return { ok: false, erro: "invalido" };
  }
  return { ok: true, id: data.id as string, questoes: escolhidas.length };
}
