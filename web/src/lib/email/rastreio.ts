// Rastreio de abertura e clique dos e-mails de campanha. Só SERVIDOR.
//
// Cada envio (linha de `email_campanha_envios`) ganha dois links assinados:
//  · o PIXEL  /api/email/aberto?e=<envio>&t=<assinatura>          → conta abertura
//  · o CLIQUE /api/email/clique?e=<envio>&d=<destino>&t=<assinatura> → conta clique e redireciona
//
// A assinatura é um HMAC de (envio + destino). Sem ela, qualquer um que
// soubesse um id de envio inflaria a contagem — e, pior, o link de clique
// viraria um redirecionador aberto ("clique aqui" levando pra golpe com o
// nosso domínio na frente). Assinando o destino junto, só os links que NÓS
// geramos redirecionam; e mesmo assim o destino precisa ser um caminho
// relativo do próprio app.
//
// O segredo segue a mesma regra do descadastro (lib/email/descadastro.ts):
// EMAIL_DESCADASTRO_SECRET se existir, senão derivado da service_role com um
// rótulo próprio — tokens de rastreio e de descadastro nunca se confundem.

import crypto from "crypto";
import { createAdminClient } from "@/lib/supabase/admin";

const ROTULO = "questly:rastreio:v1";

function chave(): Buffer {
  const dedicado = process.env.EMAIL_DESCADASTRO_SECRET?.trim();
  const base = dedicado || process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!base) {
    throw new Error("Sem EMAIL_DESCADASTRO_SECRET nem SUPABASE_SERVICE_ROLE_KEY — não dá pra assinar o rastreio.");
  }
  return crypto.createHmac("sha256", base).update(ROTULO).digest();
}

function assinar(envioId: string, destino: string): string {
  return crypto.createHmac("sha256", chave()).update(`${envioId}|${destino}`).digest("base64url").slice(0, 22);
}

export function rastreioValido(envioId: string, destino: string, token: string): boolean {
  if (!envioId || !token) return false;
  const esperado = Buffer.from(assinar(envioId, destino), "utf8");
  const recebido = Buffer.from(token, "utf8");
  if (esperado.length !== recebido.length) return false;
  return crypto.timingSafeEqual(esperado, recebido);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function envioIdValido(id: string | null | undefined): id is string {
  return !!id && UUID.test(id);
}

/** Só caminho relativo do próprio app: "/retrospectiva?x=1", nunca "//site" nem "https://". */
export function destinoSeguro(destino: string | null | undefined): string {
  const d = String(destino ?? "").trim();
  if (!d.startsWith("/") || d.startsWith("//") || d.startsWith("/\\")) return "/dashboard";
  return d;
}

export function linkPixel(base: string, envioId: string): string {
  const url = new URL("/api/email/aberto", base);
  url.searchParams.set("e", envioId);
  url.searchParams.set("t", assinar(envioId, ""));
  return url.toString();
}

export function linkClique(base: string, envioId: string, destino: string): string {
  const d = destinoSeguro(destino);
  const url = new URL("/api/email/clique", base);
  url.searchParams.set("e", envioId);
  url.searchParams.set("d", d);
  url.searchParams.set("t", assinar(envioId, d));
  return url.toString();
}

/**
 * Conta um evento. Nunca lança: rastreio é contabilidade, e uma falha aqui
 * (migração não rodada, banco lento) não pode quebrar o redirect do clique
 * nem devolver imagem quebrada no e-mail.
 */
export async function registrarEventoEmail(envioId: string, tipo: "aberto" | "clique"): Promise<void> {
  try {
    const admin = createAdminClient();
    const { error } = await admin.rpc("questly_registrar_evento_email", { p_envio: envioId, p_tipo: tipo });
    if (error) console.error(`[rastreio] ${tipo} ${envioId}:`, error.message);
  } catch (e) {
    console.error(`[rastreio] ${tipo} ${envioId}:`, e instanceof Error ? e.message : e);
  }
}

/**
 * O sinal mais forte: a pessoa chegou LOGADA na página de destino. Marca a
 * primeira visita em toda linha de envio dessa pessoa cujas campanhas começam
 * com `prefixo` (ex.: "retrospectiva-"). Idempotente e silencioso.
 */
export async function marcarVistoCampanha(userId: string, prefixo: string): Promise<void> {
  try {
    const admin = createAdminClient();
    const { error } = await admin
      .from("email_campanha_envios")
      .update({ visto_em: new Date().toISOString() })
      .eq("user_id", userId)
      .like("campanha", `${prefixo}%`)
      .is("visto_em", null);
    if (error && error.code !== "42703") console.error("[rastreio] visto:", error.message);
  } catch (e) {
    console.error("[rastreio] visto:", e instanceof Error ? e.message : e);
  }
}
