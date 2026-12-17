// E-mail da RETROSPECTIVA DO SEMESTRE — um CONVITE pra ver a retrospectiva
// dentro do app, não a retrospectiva em si.
//
// Decisão do dono (2026-12-17), depois de ver a primeira versão: o e-mail não
// carrega número nenhum do aluno. Ele promete o que tem lá dentro (com "?"
// no lugar do número, no espírito do Wrapped) e o botão leva pra /retrospectiva,
// onde a conta é feita com a sessão do próprio aluno. Isso tira do e-mail
// qualquer chance de mostrar o dado de uma pessoa pra outra, e o clique vira o
// sinal de interesse que o painel "Quem abriu" mede.
//
// Legibilidade em QUALQUER modo do cliente de e-mail: o Gmail e o Outlook
// ignoram o fundo do <body> com frequência e o modo escuro inverte cores por
// conta própria. Então nenhum texto fica "solto" sobre o fundo da página — todo
// texto mora dentro de um bloco com fundo próprio (atributo bgcolor + style,
// porque parte dos clientes só respeita um dos dois), e o fundo da página é um
// cinza claro neutro que fica aceitável mesmo se for trocado por branco.
// Regras técnicas de e-mail mantidas: tabelas, estilo inline, sem web font,
// sem imagem de conteúdo (o único <img> é o pixel de abertura, 1x1).

import { MIN_QUESTOES_RETRO, type Retrospectiva } from "@/lib/retrospectiva/calc";
import { escapar } from "./casca";

const FONTE = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const PAGINA = "#eef0f4";
const TINTA = "#111827";
const TINTA_SUAVE = "#4b5563";

/** Cores dos cartões-surpresa: fundo saturado + texto com contraste AA garantido. */
const CARTOES = [
  { fundo: "#7c3aed", texto: "#ffffff", rotulo: "Quantas questões você resolveu" },
  { fundo: "#db2777", texto: "#ffffff", rotulo: "Quantas horas de estudo" },
  { fundo: "#2563eb", texto: "#ffffff", rotulo: "Sua maior sequência de dias" },
  { fundo: "#ea580c", texto: "#ffffff", rotulo: "Sua matéria nº 1" },
  { fundo: "#0f766e", texto: "#ffffff", rotulo: "Seu horário favorito" },
  { fundo: "#111827", texto: "#ffffff", rotulo: "Seu perfil do semestre" },
] as const;

function cartao(c: (typeof CARTOES)[number]): string {
  return `<td width="50%" valign="top" style="padding:6px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" bgcolor="${c.fundo}" style="background-color:${c.fundo};border-radius:16px;">
                <tr><td height="96" valign="top" style="height:96px;padding:18px 16px 18px 16px;font-family:${FONTE};color:${c.texto};">
                  <div style="font-size:40px;line-height:1;font-weight:900;color:${c.texto};">?</div>
                  <div style="margin-top:10px;font-size:14px;line-height:1.35;font-weight:700;color:${c.texto};">${escapar(c.rotulo)}</div>
                </td></tr>
              </table>
            </td>`;
}

function grade(): string {
  const linhas: string[] = [];
  for (let i = 0; i < CARTOES.length; i += 2) {
    linhas.push(`<tr>${cartao(CARTOES[i])}${cartao(CARTOES[i + 1])}</tr>`);
  }
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">${linhas.join("")}</table>`;
}

function botao(rotulo: string, link: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center">
              <tr><td align="center" bgcolor="#0a855c" style="background-color:#0a855c;border-radius:999px;">
                <a href="${escapar(link)}" target="_blank" style="display:inline-block;padding:16px 34px;font-family:${FONTE};font-size:16px;font-weight:800;color:#ffffff;text-decoration:none;">${escapar(rotulo)}</a>
              </td></tr>
            </table>`;
}

function documento(o: {
  assunto: string;
  preheader: string;
  periodo: string;
  titulo: string;
  subtitulo: string;
  corpo: string;
  cta: { rotulo: string; link: string };
  linkDescadastro: string;
  pixel: string | null;
}): string {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<meta name="x-apple-disable-message-reformatting" />
<meta name="color-scheme" content="light" />
<meta name="supported-color-schemes" content="light" />
<title>${escapar(o.assunto)}</title>
</head>
<body style="margin:0;padding:0;background-color:${PAGINA};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${escapar(o.preheader)}</div>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" bgcolor="${PAGINA}" style="background-color:${PAGINA};">
  <tr>
    <td align="center" style="padding:24px 12px 36px 12px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="560" style="width:100%;max-width:560px;">

        <tr><td style="padding:0 0 12px 0;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" bgcolor="#1e1145" style="background-color:#1e1145;background-image:linear-gradient(150deg,#4c1d95 0%,#1e1145 60%,#0b3b2e 100%);border-radius:22px;">
            <tr><td style="padding:34px 28px 36px 28px;font-family:${FONTE};color:#ffffff;">
              <div style="font-size:15px;font-weight:900;color:#c8f03a;">Expectrum</div>
              <div style="margin-top:22px;font-size:12px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:#d8ccff;">Retrospectiva ${escapar(o.periodo)}</div>
              <div style="margin-top:10px;font-size:34px;line-height:1.08;font-weight:900;letter-spacing:-.03em;color:#ffffff;">${escapar(o.titulo)}</div>
              <div style="margin-top:14px;font-size:16px;line-height:1.55;font-weight:500;color:#ece8f8;">${escapar(o.subtitulo)}</div>
            </td></tr>
          </table>
        </td></tr>

        <tr><td style="padding:0 0 12px 0;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" bgcolor="#ffffff" style="background-color:#ffffff;border-radius:22px;">
            <tr><td style="padding:24px 18px 26px 18px;font-family:${FONTE};color:${TINTA};">
              ${o.corpo}
              <div style="height:22px;line-height:22px;font-size:1px;">&nbsp;</div>
              ${botao(o.cta.rotulo, o.cta.link)}
            </td></tr>
          </table>
        </td></tr>

        <tr><td align="center" style="padding:10px 14px 0 14px;font-family:${FONTE};font-size:12px;line-height:1.6;color:#6b7280;">
          Você recebeu este e-mail porque tem uma conta na Expectrum.<br />
          <a href="${escapar(o.linkDescadastro)}" target="_blank" style="color:#4b5563;text-decoration:underline;">Não quero mais receber novidades</a>
        </td></tr>

      </table>
    </td>
  </tr>
</table>${
    o.pixel
      ? `\n<img src="${escapar(o.pixel)}" width="1" height="1" alt="" style="display:block;width:1px;height:1px;border:0;opacity:0;" />`
      : ""
  }
</body>
</html>`;
}

export type EmailRetrospectiva = { assunto: string; html: string; texto: string; variante: "completa" | "curta" };

export function montarEmailRetrospectiva(o: {
  /** Usado só pra escolher a versão (e o período); nenhum número dele vai no e-mail. */
  retro: Retrospectiva;
  /** Nome de exibição do perfil (não o @). Vazio = sem saudação pessoal. */
  nome: string;
  /** Link (já rastreado) pra /retrospectiva. */
  linkRetro: string;
  /** Link (já rastreado) pra estudar, usado na versão curta. */
  linkEstudar: string;
  linkDescadastro: string;
  /** Pixel de abertura; null na prévia e no teste. */
  pixel: string | null;
}): EmailRetrospectiva {
  const r = o.retro;
  const periodo = r.periodo.rotulo;
  const primeiroNome = o.nome.trim().split(/\s+/)[0] || "";
  const rodapeTexto = ["", "—", "Você recebeu este e-mail porque tem uma conta na Expectrum.", `Para não receber mais novidades: ${o.linkDescadastro}`];

  if (r.questoes < MIN_QUESTOES_RETRO) {
    const assunto = `${primeiroNome ? `${primeiroNome}, a` : "A"} Retrospectiva ${periodo} saiu`;
    const corpo = `
              <div style="font-size:20px;line-height:1.3;font-weight:900;color:${TINTA};">No próximo semestre, a sua pode ser a maior.</div>
              <div style="margin-top:10px;font-size:15px;line-height:1.6;color:${TINTA_SUAVE};">
                Neste semestre você quase não resolveu questão por aqui, então a sua retrospectiva ficou curtinha.
                Questões no nível das provas das federais, provas antigas reais e discursivas corrigidas pela rubrica:
                dez minutos por dia já viram uma retrospectiva que dá orgulho de mostrar.
              </div>`;
    const html = documento({
      assunto,
      preheader: "O semestre acabou. O próximo pode render uma retrospectiva bem maior.",
      periodo,
      titulo: `${primeiroNome ? `${primeiroNome}, o` : "O"} semestre acabou.`,
      subtitulo: "A retrospectiva da galera saiu. A sua ficou curtinha, mas dá pra mudar isso.",
      corpo,
      cta: { rotulo: "Começar agora", link: o.linkEstudar },
      linkDescadastro: o.linkDescadastro,
      pixel: o.pixel,
    });
    const texto = [
      `Retrospectiva ${periodo} — Expectrum`,
      "",
      "Neste semestre você quase não resolveu questão por aqui, então a sua retrospectiva ficou curtinha.",
      "No próximo, a sua pode ser a maior.",
      "",
      `Começar agora: ${o.linkEstudar}`,
      ...rodapeTexto,
    ].join("\n");
    return { assunto, html, texto, variante: "curta" };
  }

  const assunto = `${primeiroNome ? `${primeiroNome}, sua` : "Sua"} Retrospectiva ${periodo} está pronta`;
  const corpo = `
              <div style="padding:0 6px;font-size:20px;line-height:1.3;font-weight:900;color:${TINTA};">O que te espera lá dentro</div>
              <div style="padding:6px 6px 14px 6px;font-size:15px;line-height:1.6;color:${TINTA_SUAVE};">
                A gente juntou tudo o que você fez no semestre. Os números são só seus e só aparecem quando você entra.
              </div>
              ${grade()}`;
  const html = documento({
    assunto,
    preheader: "Quantas questões, quantas horas, sua matéria nº 1 e o seu perfil do semestre. Vem ver.",
    periodo,
    titulo: `${primeiroNome ? `${primeiroNome}, o` : "O"} seu semestre virou retrospectiva.`,
    subtitulo: "Questões, horas, sequência, matéria favorita e o perfil que você revelou estudando. Tudo num lugar só.",
    corpo,
    cta: { rotulo: "Ver minha retrospectiva", link: o.linkRetro },
    linkDescadastro: o.linkDescadastro,
    pixel: o.pixel,
  });
  const texto = [
    `Retrospectiva ${periodo} — Expectrum`,
    "",
    "A gente juntou tudo o que você fez no semestre: quantas questões, quantas horas, sua maior sequência, sua matéria nº 1, seu horário favorito e o seu perfil do semestre.",
    "",
    `Ver minha retrospectiva: ${o.linkRetro}`,
    ...rodapeTexto,
  ].join("\n");
  return { assunto, html, texto, variante: "completa" };
}
