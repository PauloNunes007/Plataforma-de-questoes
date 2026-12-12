"use server";

import { createClient } from "@/lib/supabase/server";
import { criarListaPorIds } from "@/lib/questly/criar-lista";
import { abrirPortaIa } from "@/lib/ia/uso";
import { catalogoBlocos, interpretarPedidoLista, sortearPorBlocos, type PropostaBlocos } from "./montar";
import type { FaltaBloco, TopicoBlocos } from "./blocos";

const UUID = /^[0-9a-f-]{36}$/i;

/** Assuntos da disciplina com contagem por dificuldade (editor de blocos). */
export async function carregarCatalogoBlocosAction(materiaId: string): Promise<TopicoBlocos[]> {
  if (!UUID.test(materiaId)) return [];
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];
  return catalogoBlocos(supabase, materiaId);
}

/** Pro: frase → blocos. Serve à lista do aluno e à lista da turma. */
export async function sugerirBlocosIaAction(input: {
  materiaId: string;
  pedido: string;
}): Promise<{ ok: true; proposta: PropostaBlocos } | { ok: false; erro: string; precisaPro?: boolean }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, erro: "Sua sessão expirou." };
  const pedido = String(input.pedido ?? "").trim().slice(0, 800);
  if (pedido.length < 5) return { ok: false, erro: "Descreva a lista que você quer." };
  if (!UUID.test(input.materiaId)) return { ok: false, erro: "Escolha a disciplina." };

  const porta = await abrirPortaIa(supabase, user.id, "turma_lista");
  if (!porta.ok) return { ok: false, erro: porta.erro, precisaPro: porta.motivo === "nao_pro" };
  return interpretarPedidoLista(supabase, user.id, input.materiaId, pedido, input.materiaId);
}

/** Lista sob medida do PRÓPRIO aluno: vira uma missão avulsa normal. */
export async function criarListaBlocosAction(input: {
  materiaId: string;
  blocos: unknown;
}): Promise<{ ok: true; missaoId: string; faltas: FaltaBloco[] } | { ok: false; erro: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, erro: "Sua sessão expirou." };
  if (!UUID.test(input.materiaId)) return { ok: false, erro: "Escolha a disciplina." };
  const { ids, faltas } = await sortearPorBlocos(supabase, input.materiaId, input.blocos);
  if (ids.length === 0) return { ok: false, erro: "Não há questões no banco com esses blocos." };
  const { missaoId } = await criarListaPorIds(supabase, user.id, ids);
  if (!missaoId) return { ok: false, erro: "Não foi possível criar a lista agora." };
  return { ok: true, missaoId, faltas };
}
