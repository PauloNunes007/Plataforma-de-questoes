"use server";

import { createClient } from "@/lib/supabase/server";
import { ADMIN_EMAIL } from "@/lib/admin/auth";
import { lerPeriodo } from "@/lib/retrospectiva/calc";
import {
  estatisticasCampanha,
  listarCampanhas,
  resumoCampanha,
  type EstatisticasCampanha,
  type ResultadoLote,
  type ResumoCampanha,
} from "@/lib/email/campanha";
import {
  campanhaRetrospectiva,
  enviarLoteRetrospectiva,
  enviarTesteRetrospectiva,
  previaRetrospectiva,
} from "@/lib/email/retrospectiva-campanha";

// Server Actions do e-mail da Retrospectiva e do painel de acompanhamento.
// Mesma regra de lib/admin/actions-campanha.ts: toda ação re-checa o admin,
// porque Server Action é endpoint chamável direto e o que está do outro lado
// é "mandar e-mail pra base inteira".

type Variante = "auto" | "curta";

async function admin(): Promise<{ id: string; nome: string } | { error: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || user.email !== ADMIN_EMAIL) return { error: "Acesso restrito." };
  const { data } = await supabase.from("profiles").select("nome").eq("id", user.id).maybeSingle();
  return { id: user.id, nome: String(data?.nome ?? "") };
}

const msg = (e: unknown) => (e instanceof Error ? e.message : String(e));

export async function previaRetrospectivaAction(
  periodoBruto: string,
  variante: Variante,
): Promise<{ html: string; assunto: string; variante: "completa" | "curta" } | { error: string }> {
  const a = await admin();
  if ("error" in a) return a;
  try {
    return await previaRetrospectiva({ userId: a.id, nome: a.nome, periodo: lerPeriodo(periodoBruto), variante });
  } catch (e) {
    return { error: msg(e) };
  }
}

export async function enviarTesteRetrospectivaAction(
  para: string,
  periodoBruto: string,
  variante: Variante,
): Promise<{ ok: true } | { error: string }> {
  const a = await admin();
  if ("error" in a) return a;
  const destino = para.trim();
  if (!destino.includes("@")) return { error: "Digite um e-mail válido para o teste." };
  try {
    const res = await enviarTesteRetrospectiva({
      para: destino,
      userId: a.id,
      nome: a.nome,
      periodo: lerPeriodo(periodoBruto),
      variante,
    });
    return res.ok ? { ok: true } : { error: res.erro };
  } catch (e) {
    return { error: msg(e) };
  }
}

export async function resumoRetrospectivaAction(
  periodoBruto: string,
  incluirNaoConfirmados: boolean,
): Promise<{ resumo: ResumoCampanha; campanha: string } | { error: string }> {
  const a = await admin();
  if ("error" in a) return a;
  try {
    const campanha = campanhaRetrospectiva(lerPeriodo(periodoBruto));
    return { resumo: await resumoCampanha(campanha, incluirNaoConfirmados), campanha };
  } catch (e) {
    return { error: msg(e) };
  }
}

export async function enviarLoteRetrospectivaAction(opcoes: {
  periodo: string;
  incluirNaoConfirmados: boolean;
  limite: number;
}): Promise<{ resultado: ResultadoLote } | { error: string }> {
  const a = await admin();
  if ("error" in a) return a;
  try {
    const resultado = await enviarLoteRetrospectiva({
      periodo: lerPeriodo(opcoes.periodo),
      incluirNaoConfirmados: opcoes.incluirNaoConfirmados,
      // Teto menor que o da campanha comum: cada e-mail aqui lê o histórico
      // inteiro do aluno, e o lote tem que caber nos 60s da função.
      limite: Math.min(25, Math.max(0, Math.trunc(opcoes.limite))),
    });
    return { resultado };
  } catch (e) {
    return { error: msg(e) };
  }
}

export async function estatisticasCampanhaAction(
  campanha: string,
): Promise<{ estatisticas: EstatisticasCampanha } | { error: string }> {
  const a = await admin();
  if ("error" in a) return a;
  try {
    return { estatisticas: await estatisticasCampanha(campanha.trim()) };
  } catch (e) {
    return { error: msg(e) };
  }
}

export async function listarCampanhasAction(): Promise<
  { campanhas: { campanha: string; envios: number; ultimo: string }[] } | { error: string }
> {
  const a = await admin();
  if ("error" in a) return a;
  try {
    return { campanhas: await listarCampanhas() };
  } catch (e) {
    return { error: msg(e) };
  }
}
