import { envioIdValido, rastreioValido, registrarEventoEmail } from "@/lib/email/rastreio";

// Pixel de abertura dos e-mails de campanha (ver lib/email/rastreio.ts).
// Responde SEMPRE o GIF, assinatura válida ou não: uma imagem quebrada no
// e-mail é pior do que uma abertura não contada.

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GIF transparente 1x1.
const GIF = Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", "base64");

export async function GET(request: Request) {
  const url = new URL(request.url);
  const envio = url.searchParams.get("e");
  const token = url.searchParams.get("t") ?? "";

  if (envioIdValido(envio) && rastreioValido(envio, "", token)) {
    await registrarEventoEmail(envio, "aberto");
  }

  return new Response(new Uint8Array(GIF), {
    headers: {
      "content-type": "image/gif",
      "content-length": String(GIF.length),
      // Sem cache: cada abertura precisa chegar aqui (o proxy do Gmail ainda
      // guarda a imagem, então isso conta a PRIMEIRA abertura com folga).
      "cache-control": "no-store, no-cache, must-revalidate, max-age=0",
    },
  });
}
