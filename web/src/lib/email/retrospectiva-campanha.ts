import "server-only";

// Disparo da RETROSPECTIVA por e-mail: cada aluno recebe o próprio Wrapped.
//
// Usa o mesmo núcleo de toda campanha (despacharLote em ./campanha.ts): fila
// a partir de auth.users, respeito ao opt-out, reserva da vaga antes do envio,
// teto pelo saldo da Brevo. O que muda é só o MONTADOR — aqui cada e-mail é
// calculado na hora, a partir do histórico da pessoa, com a mesma função que
// desenha a página /retrospectiva. O número do e-mail e o da tela não podem
// divergir, e não divergem porque são a mesma conta.
//
// O nome da campanha carrega o período ("retrospectiva-2026.2"): é a chave do
// índice único, então cada aluno recebe a retrospectiva de um semestre UMA vez,
// e o semestre seguinte é naturalmente outra campanha.

import { createAdminClient } from "@/lib/supabase/admin";
import { carregarRetrospectiva } from "@/lib/retrospectiva/dados";
import type { Periodo } from "@/lib/retrospectiva/calc";
import { baseDoApp, despacharLote, type ResultadoLote } from "./campanha";
import { enviarEmail } from "./enviar";
import { linkDescadastro } from "./descadastro";
import { linkClique, linkPixel } from "./rastreio";
import { montarEmailRetrospectiva } from "./templates-retrospectiva";

export const PREFIXO_CAMPANHA_RETRO = "retrospectiva-";

export function campanhaRetrospectiva(p: Periodo): string {
  return `${PREFIXO_CAMPANHA_RETRO}${p.rotulo}`;
}

export function caminhoRetrospectiva(p: Periodo): string {
  return `/retrospectiva?periodo=${p.ano}-${p.semestre}`;
}

/** Lote: cada aluno da fila recebe a retrospectiva dele. */
export async function enviarLoteRetrospectiva(opcoes: {
  periodo: Periodo;
  incluirNaoConfirmados: boolean;
  limite: number;
}): Promise<ResultadoLote> {
  const admin = createAdminClient();
  return despacharLote({
    campanha: campanhaRetrospectiva(opcoes.periodo),
    incluirNaoConfirmados: opcoes.incluirNaoConfirmados,
    limite: opcoes.limite,
    montar: async ({ userId, nome, envioId, base, descadastro }) => {
      const retro = await carregarRetrospectiva(admin, userId, opcoes.periodo);
      const m = montarEmailRetrospectiva({
        retro,
        nome,
        linkRetro: linkClique(base, envioId, caminhoRetrospectiva(opcoes.periodo)),
        linkEstudar: linkClique(base, envioId, "/questoes"),
        linkDescadastro: descadastro,
        pixel: linkPixel(base, envioId),
      });
      return { assunto: m.assunto, html: m.html, texto: m.texto };
    },
  });
}

/**
 * O e-mail de UMA pessoa, sem enviar e sem rastreio — pra prévia e pro teste.
 * `variante: "curta"` força a versão de quem quase não estudou (a conta do
 * admin sempre cai na completa, e a curta também precisa ser conferida).
 */
async function montarSemRastreio(userId: string, nome: string, periodo: Periodo, variante: "auto" | "curta") {
  const admin = createAdminClient();
  const base = baseDoApp();
  let retro = await carregarRetrospectiva(admin, userId, periodo);
  if (variante === "curta") retro = { ...retro, questoes: Math.min(retro.questoes, 3) };
  return montarEmailRetrospectiva({
    retro,
    nome,
    linkRetro: `${base}${caminhoRetrospectiva(periodo)}`,
    linkEstudar: `${base}/questoes`,
    linkDescadastro: linkDescadastro(base, userId),
    pixel: null,
  });
}

export async function previaRetrospectiva(opcoes: {
  userId: string;
  nome: string;
  periodo: Periodo;
  variante: "auto" | "curta";
}): Promise<{ html: string; assunto: string; variante: "completa" | "curta" }> {
  const m = await montarSemRastreio(opcoes.userId, opcoes.nome, opcoes.periodo, opcoes.variante);
  return { html: m.html, assunto: m.assunto, variante: m.variante };
}

/** Teste: manda a retrospectiva de `userId` pra `para`, fora do registro da campanha. */
export async function enviarTesteRetrospectiva(opcoes: {
  para: string;
  userId: string;
  nome: string;
  periodo: Periodo;
  variante: "auto" | "curta";
}): Promise<{ ok: true } | { ok: false; erro: string }> {
  const m = await montarSemRastreio(opcoes.userId, opcoes.nome, opcoes.periodo, opcoes.variante);
  const descadastro = linkDescadastro(baseDoApp(), opcoes.userId);
  const envio = await enviarEmail({
    para: opcoes.para,
    assunto: `[TESTE] ${m.assunto}`,
    html: m.html,
    texto: m.texto,
    cabecalhos: {
      "List-Unsubscribe": `<${descadastro}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  });
  return envio.ok ? { ok: true } : { ok: false, erro: envio.erro };
}
