import "server-only";

// Gate e cota dos recursos de IA do Pro. Chamado por toda action que fala com
// a OpenAI (tutor, retrospectiva, lista de turma). A correção de discursivas
// tem a sua própria contagem (correcoes_ia_uso) e não passa por aqui.
//
// Regras:
// - IA é só do Pro, conferido NO SERVIDOR a cada chamada (Server Action é
//   endpoint público; esconder o botão não basta).
// - A cota é contada em `ia_uso` (supabase_ia_pro.sql), que só o service_role
//   escreve. O uso só é registrado DEPOIS de a chamada dar certo.
// - Sem a migração, a contagem falha: aí a cota vira "não contada" (fail-open)
//   em vez de travar um recurso pago — o gate do Pro continua valendo.

import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import { ehPro } from "@/lib/plano/plano";

export type RecursoIa = "tutor" | "retrospectiva" | "turma_lista";

// Modelo usado por todos os recursos de conversa/texto (o mesmo da correção).
export const MODELO_IA = "gpt-6.2-sol";

export const LIMITE_DIA_PRO: Record<RecursoIa, number> = {
  tutor: 80, // mensagens por dia
  retrospectiva: 3,
  turma_lista: 20,
};

export const MSG_SO_PRO = "Os recursos de IA são exclusivos do plano Pro.";
export const MSG_IA_DESLIGADA = "A IA ainda não foi ativada nesta plataforma.";

export function iaConfigurada(): boolean {
  return !!process.env.OPENAI_API_KEY;
}

function inicioDeHoje(): string {
  // O processo roda com TZ=America/Sao_Paulo (next.config.ts), então a meia-
  // noite local é a mesma régua do resto do app.
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

export type PortaIa =
  | { ok: true; usadas: number; limite: number }
  | { ok: false; erro: string; motivo: "desligada" | "nao_pro" | "cota" };

/** Confere IA ligada + plano Pro + cota do dia. */
export async function abrirPortaIa(
  supabase: SupabaseClient,
  userId: string,
  recurso: RecursoIa,
): Promise<PortaIa> {
  if (!iaConfigurada()) return { ok: false, erro: MSG_IA_DESLIGADA, motivo: "desligada" };

  const { data: perfil } = await supabase
    .from("profiles")
    .select("plano, plano_expira_em")
    .eq("id", userId)
    .maybeSingle();
  if (!ehPro(perfil)) return { ok: false, erro: MSG_SO_PRO, motivo: "nao_pro" };

  const limite = LIMITE_DIA_PRO[recurso];
  let usadas = 0;
  try {
    const { count, error } = await createAdminClient()
      .from("ia_uso")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("recurso", recurso)
      .gte("created_at", inicioDeHoje());
    if (!error) usadas = count ?? 0;
  } catch {
    // sem service_role ou sem a tabela: não conta (ver cabeçalho)
  }
  if (usadas >= limite) {
    return {
      ok: false,
      motivo: "cota",
      erro: `Você usou os ${limite} pedidos de IA de hoje para este recurso. Amanhã tem mais.`,
    };
  }
  return { ok: true, usadas, limite };
}

export async function registrarUsoIa(
  userId: string,
  recurso: RecursoIa,
  info: { referencia?: string | null; tokensEntrada?: number; tokensSaida?: number },
): Promise<void> {
  try {
    const { error } = await createAdminClient().from("ia_uso").insert({
      user_id: userId,
      recurso,
      referencia: info.referencia ?? null,
      modelo: MODELO_IA,
      tokens_entrada: info.tokensEntrada ?? null,
      tokens_saida: info.tokensSaida ?? null,
    });
    if (error) console.error("[ia_uso] falha ao registrar uso:", error.message);
  } catch (e) {
    console.error("[ia_uso] falha ao registrar uso:", e);
  }
}

/** Mensagem amigável pra erro da OpenAI (crédito esgotado ≠ rate limit). */
export function mensagemErroOpenAi(e: unknown): string {
  const err = e as { status?: number; code?: string };
  if (err?.status === 429 && err.code === "insufficient_quota") {
    console.error("[openai] crédito esgotado — recarregue a conta da OpenAI.");
    return "A IA está indisponível no momento. Tente mais tarde.";
  }
  if (err?.status === 429) return "Muita gente usando a IA agora. Tente de novo em um minuto.";
  console.error("[openai] erro:", e);
  return "A IA não respondeu agora. Tente de novo.";
}
