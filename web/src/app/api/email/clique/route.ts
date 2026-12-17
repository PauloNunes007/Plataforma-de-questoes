import { NextResponse } from "next/server";
import { destinoSeguro, envioIdValido, rastreioValido, registrarEventoEmail } from "@/lib/email/rastreio";

// Clique rastreado dos e-mails de campanha (ver lib/email/rastreio.ts).
// Conta o clique e redireciona pro app. O destino é SEMPRE um caminho do
// próprio app (destinoSeguro), então mesmo com assinatura inválida isto nunca
// vira redirecionador aberto — a assinatura só decide se o clique conta.

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const envio = url.searchParams.get("e");
  const token = url.searchParams.get("t") ?? "";
  const destino = destinoSeguro(url.searchParams.get("d"));

  if (envioIdValido(envio) && rastreioValido(envio, destino, token)) {
    await registrarEventoEmail(envio, "clique");
  }

  // Sem sessão o proxy manda pro /login; depois de entrar o aluno cai na
  // home, que tem o banner da retrospectiva. Logado (o caso comum no
  // celular), vai direto pro destino.
  return NextResponse.redirect(new URL(destino, url.origin), 302);
}
