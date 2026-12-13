"use server";

// A única escrita/leitura sensível das páginas públicas: conferir a letra que o
// visitante marcou. O gabarito nunca vai no HTML (ver lib/exercicios/dados.ts);
// ele sai daqui, uma questão por vez, e só de questão AUTORAL.
//
// Resolver uma questão aqui NÃO grava nada: o visitante não tem conta, e mesmo
// quem tem não pode ganhar XP fora do caminho normal (registrarRespostaAction)
// — senão esta página virava a rota mais barata de forjar ranking.

import { createAdminClient } from "@/lib/supabase/admin";
import { ehRotuloAutoral } from "@/lib/simulados/fontes";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type ConferenciaPublica = { ok: true; correta: boolean; gabarito: string } | { ok: false };

export async function conferirRespostaPublicaAction(id: string, letra: string): Promise<ConferenciaPublica> {
  if (!UUID.test(String(id)) || !/^[a-z]$/i.test(String(letra))) return { ok: false };
  try {
    const supabase = createAdminClient();
    const { data } = await supabase.from("questions").select("gabarito, instituicao").eq("id", id).maybeSingle();
    if (!data || !ehRotuloAutoral(data.instituicao) || !data.gabarito) return { ok: false };
    const gabarito = String(data.gabarito).trim().toUpperCase();
    return { ok: true, correta: gabarito === letra.toUpperCase(), gabarito };
  } catch {
    return { ok: false };
  }
}
