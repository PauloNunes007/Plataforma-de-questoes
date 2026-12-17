// E-mail da RETROSPECTIVA DO SEMESTRE — o "Wrapped" de cada aluno, na caixa
// de entrada dele.
//
// É o único e-mail da casa que foge da casca clara (lib/email/casca.ts), de
// propósito: o pedido foi "tipo Spotify", e o que faz o Wrapped ser
// reconhecível é a sequência de blocos de cor saturada com UM número enorme
// cada. Mantém, da casca, tudo o que é regra técnica de e-mail e não estilo:
// tabelas, estilo inline, sem web font, sem imagem de conteúdo (o único <img>
// é o pixel de abertura, 1x1 e invisível), cor sólida SEMPRE por baixo do
// gradiente (Outlook e parte do Gmail ignoram `background-image`).
//
// Regras de conteúdo:
//  · Só número de ESFORÇO (questões, dias, sequência, tempo, matérias). Taxa
//    de acerto fica DENTRO do app: é diagnóstico privado (regra do ranking), e
//    e-mail é encaminhado, printado e aberto no celular dos outros. De quebra,
//    vira motivo pra clicar.
//  · Nada é inventado: cada bloco só aparece se o dado existe (sem tempo
//    registrado, sem bloco de tempo; sem amostra, sem percentil) — mesma
//    postura de calc.ts.
//  · Quem estudou pouco no semestre (< MIN_QUESTOES_RETRO) recebe a versão
//    curta, que não finge um semestre que não houve e convida pro próximo.

import { DIAS_SEMANA, MIN_QUESTOES_RETRO, faixaHora, type Retrospectiva } from "@/lib/retrospectiva/calc";
import { escapar } from "./casca";

const FONTE = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const FUNDO = "#0f0f14";

const num = (n: number) => n.toLocaleString("pt-BR");

function turnoDaHora(h: number): { nome: string; frase: string } {
  if (h < 5) return { nome: "Turno da coruja", frase: "Enquanto a cidade dormia, você resolvia integral." };
  if (h < 9) return { nome: "Turno do café", frase: "Questão antes de o dia começar. Respeito." };
  if (h < 12) return { nome: "Turno da manhã", frase: "Cabeça fresca, lista feita." };
  if (h < 18) return { nome: "Turno da tarde", frase: "Entre uma aula e outra, sempre cabia mais uma." };
  if (h < 22) return { nome: "Turno da noite", frase: "Janta, banho e lista. O clássico do universitário." };
  return { nome: "Turno da madrugada", frase: "Já passou das 22h e você ainda estava lá. Lendário." };
}

type Cor = { fundo: string; gradiente?: string; texto: string; suave: string };

const CORES = {
  lima: { fundo: "#c8f03a", gradiente: "linear-gradient(140deg,#d6f75a 0%,#a8e01e 100%)", texto: "#10190a", suave: "#2f4214" },
  rosa: { fundo: "#d61f69", gradiente: "linear-gradient(140deg,#ef3f86 0%,#b5145a 100%)", texto: "#ffffff", suave: "#ffe0ec" },
  laranja: { fundo: "#ff7a1a", gradiente: "linear-gradient(140deg,#ff9640 0%,#f15f00 100%)", texto: "#1f0b00", suave: "#4a1f00" },
  azul: { fundo: "#2546f0", gradiente: "linear-gradient(140deg,#4561ff 0%,#1a33c8 100%)", texto: "#ffffff", suave: "#dfe5ff" },
  roxo: { fundo: "#6d28d9", gradiente: "linear-gradient(140deg,#8b5cf6 0%,#5b1fc0 100%)", texto: "#ffffff", suave: "#ede4ff" },
  amarelo: { fundo: "#ffd23f", gradiente: "linear-gradient(140deg,#ffe066 0%,#ffc21a 100%)", texto: "#1d1600", suave: "#4a3a00" },
} satisfies Record<string, Cor>;

/** Um bloco de cor do Wrapped: rótulo pequeno, número gigante, frase. */
function bloco(cor: Cor, o: { rotulo: string; numero?: string; sufixo?: string; titulo?: string; frase?: string; extra?: string }): string {
  const fundo = `background-color:${cor.fundo};${cor.gradiente ? `background-image:${cor.gradiente};` : ""}`;
  return `
        <tr><td style="padding:0 0 14px 0;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="${fundo}border-radius:22px;">
            <tr><td style="padding:28px 28px 30px 28px;font-family:${FONTE};color:${cor.texto};">
              <div style="font-size:12px;line-height:1.3;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:${cor.suave};">${escapar(o.rotulo)}</div>
              ${
                o.numero
                  ? `<div style="margin-top:10px;font-size:64px;line-height:1;font-weight:900;letter-spacing:-.045em;color:${cor.texto};">${escapar(o.numero)}${
                      o.sufixo ? `<span style="font-size:22px;letter-spacing:-.01em;font-weight:800;"> ${escapar(o.sufixo)}</span>` : ""
                    }</div>`
                  : ""
              }
              ${o.titulo ? `<div style="margin-top:${o.numero ? "10" : "12"}px;font-size:30px;line-height:1.1;font-weight:900;letter-spacing:-.03em;color:${cor.texto};">${escapar(o.titulo)}</div>` : ""}
              ${o.frase ? `<div style="margin-top:12px;font-size:15.5px;line-height:1.5;font-weight:600;color:${cor.texto};">${o.frase}</div>` : ""}
              ${o.extra ?? ""}
            </td></tr>
          </table>
        </td></tr>`;
}

function topMaterias(r: Retrospectiva, cor: Cor): string {
  const top = r.materias.slice(0, 5);
  if (top.length < 2) return "";
  const linhas = top
    .map(
      (m, i) => `
                <tr>
                  <td width="34" style="padding:7px 0;font-family:${FONTE};font-size:22px;font-weight:900;color:${cor.texto};vertical-align:middle;">${i + 1}</td>
                  <td style="padding:7px 0;font-family:${FONTE};font-size:16px;font-weight:800;color:${cor.texto};vertical-align:middle;">${escapar(m.nome)}</td>
                  <td align="right" style="padding:7px 0;font-family:${FONTE};font-size:13px;font-weight:700;color:${cor.suave};vertical-align:middle;white-space:nowrap;">${num(m.n)} questões</td>
                </tr>`,
    )
    .join("");
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-top:16px;border-top:2px solid ${cor.suave};">${linhas}
              </table>`;
}

function rodape(linkDescadastro: string): string {
  return `
        <tr><td align="center" style="padding:22px 14px 0 14px;font-family:${FONTE};font-size:12px;line-height:1.6;color:#8b8b99;">
          Você recebeu este e-mail porque tem uma conta na Expectrum.<br />
          Os números vêm do que você resolveu no app e só você recebe esta mensagem.<br />
          <a href="${escapar(linkDescadastro)}" target="_blank" style="color:#c8f03a;text-decoration:underline;">Não quero mais receber novidades</a>
        </td></tr>`;
}

function botao(rotulo: string, link: string): string {
  return `
        <tr><td align="center" style="padding:10px 0 6px 0;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0">
            <tr><td align="center" style="background-color:#c8f03a;border-radius:999px;">
              <a href="${escapar(link)}" target="_blank" style="display:inline-block;padding:16px 34px;font-family:${FONTE};font-size:16px;font-weight:800;color:#10190a;text-decoration:none;">${escapar(rotulo)}</a>
            </td></tr>
          </table>
        </td></tr>`;
}

function documento(o: { assunto: string; preheader: string; linhas: string; pixel: string | null }): string {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<meta name="x-apple-disable-message-reformatting" />
<meta name="color-scheme" content="dark" />
<meta name="supported-color-schemes" content="dark" />
<title>${escapar(o.assunto)}</title>
</head>
<body style="margin:0;padding:0;background-color:${FUNDO};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${escapar(o.preheader)}</div>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:${FUNDO};">
  <tr>
    <td align="center" style="padding:26px 12px 40px 12px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="560" style="width:100%;max-width:560px;">${o.linhas}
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

function capa(r: Retrospectiva, primeiroNome: string, subtitulo: string): string {
  const saud = primeiroNome ? `${escapar(primeiroNome)}, o` : "O";
  return `
        <tr><td align="left" style="padding:0 4px 16px 4px;font-family:${FONTE};font-size:18px;font-weight:900;letter-spacing:-.01em;color:#c8f03a;">Expectrum</td></tr>
        <tr><td style="padding:0 0 14px 0;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#1c1030;background-image:linear-gradient(155deg,#3a1670 0%,#1c1030 55%,#0b2a22 100%);border-radius:22px;">
            <tr><td style="padding:38px 28px 40px 28px;font-family:${FONTE};color:#ffffff;">
              <div style="font-size:12px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:#c8f03a;">Retrospectiva ${escapar(r.periodo.rotulo)}</div>
              <div style="margin-top:14px;font-size:40px;line-height:1.04;font-weight:900;letter-spacing:-.04em;color:#ffffff;">${saud} semestre acabou.</div>
              <div style="margin-top:14px;font-size:16px;line-height:1.5;font-weight:600;color:#d9d2ea;">${escapar(subtitulo)}</div>
            </td></tr>
          </table>
        </td></tr>`;
}

export type EmailRetrospectiva = { assunto: string; html: string; texto: string; variante: "completa" | "curta" };

export function montarEmailRetrospectiva(o: {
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
  const { retro: r } = o;
  const primeiroNome = o.nome.trim().split(/\s+/)[0] || "";

  if (r.questoes < MIN_QUESTOES_RETRO) return versaoCurta(o, primeiroNome);

  const assunto = `${primeiroNome ? `${primeiroNome}, sua` : "Sua"} Retrospectiva ${r.periodo.rotulo} chegou`;
  const preheader = `${num(r.questoes)} questões, ${num(r.diasEstudados)} dias de estudo e um perfil revelado. Vem ver.`;

  const blocos: string[] = [];
  const texto: string[] = [`Retrospectiva ${r.periodo.rotulo} — Expectrum`, ""];

  const provas = Math.max(1, Math.round(r.questoes / 15));
  const topo = r.percentil != null && r.percentil >= 50 ? Math.max(1, 100 - r.percentil) : null;
  blocos.push(
    bloco(CORES.lima, {
      rotulo: "Você resolveu",
      numero: num(r.questoes),
      sufixo: "questões",
      frase: `Dá pra montar <strong>${provas} ${provas === 1 ? "prova inteira" : "provas inteiras"}</strong> de 15 questões só com o que você fez.${
        topo ? ` E isso te coloca no <strong>top ${topo}%</strong> de quem mais resolveu na plataforma.` : ""
      }`,
    }),
  );
  texto.push(`• ${num(r.questoes)} questões resolvidas (dá ${provas} provas inteiras)${topo ? ` — top ${topo}% da plataforma` : ""}`);

  if (r.minutos >= 30) {
    const horas = r.minutos / 60;
    const horasTxt = horas >= 10 ? num(Math.round(horas)) : horas.toLocaleString("pt-BR", { maximumFractionDigits: 1 });
    const filmes = Math.max(1, Math.round(r.minutos / 140));
    blocos.push(
      bloco(CORES.rosa, {
        rotulo: "Tempo de questão",
        numero: horasTxt,
        sufixo: horas < 1.05 ? "hora" : "horas",
        frase: `Dava pra ter visto <strong>${filmes} ${filmes === 1 ? "filme" : "filmes"}</strong> da Marvel nesse tempo. Você escolheu derivada. Escolha certa.`,
      }),
    );
    texto.push(`• ${horasTxt} horas resolvendo questão`);
  }

  const seq = r.maiorSequencia;
  blocos.push(
    bloco(CORES.azul, {
      rotulo: "Dias de estudo",
      numero: num(r.diasEstudados),
      sufixo: r.diasEstudados === 1 ? "dia" : "dias",
      frase: `Sua maior sequência: <strong>${seq} ${seq === 1 ? "dia" : "dias seguidos"}</strong>${
        seq >= 7 ? " — disciplina de veterano." : seq >= 3 ? " — o hábito tá nascendo." : "."
      }`,
    }),
  );
  texto.push(`• ${r.diasEstudados} dias de estudo, maior sequência de ${seq} dias`);

  const top = r.materias[0];
  if (top) {
    blocos.push(
      bloco(CORES.laranja, {
        rotulo: "Sua matéria nº 1",
        titulo: top.nome,
        frase: `${num(top.n)} questões só nela.${r.materias.length >= 2 ? " O seu top do semestre:" : ""}`,
        extra: topMaterias(r, CORES.laranja),
      }),
    );
    texto.push(`• Matéria mais estudada: ${top.nome} (${top.n} questões)`);
  }

  if (r.horaFavorita != null && r.diaSemanaFavorito != null) {
    const turno = turnoDaHora(r.horaFavorita);
    blocos.push(
      bloco(CORES.amarelo, {
        rotulo: "Seu horário",
        numero: faixaHora(r.horaFavorita),
        titulo: turno.nome,
        frase: `${escapar(turno.frase)} Seu dia favorito: <strong>${escapar(DIAS_SEMANA[r.diaSemanaFavorito])}</strong>.`,
      }),
    );
    texto.push(`• Horário favorito: ${faixaHora(r.horaFavorita)} (${turno.nome}), dia favorito: ${DIAS_SEMANA[r.diaSemanaFavorito]}`);
  }

  blocos.push(
    bloco(CORES.roxo, {
      rotulo: "Seu perfil do semestre",
      titulo: r.arquetipo.nome,
      frase: escapar(r.arquetipo.frase),
    }),
  );
  texto.push(`• Seu perfil: ${r.arquetipo.nome} — ${r.arquetipo.frase}`);

  const fecho = `
        <tr><td align="center" style="padding:14px 18px 10px 18px;font-family:${FONTE};font-size:16px;line-height:1.5;font-weight:600;color:#e6e3ee;">
          Tem mais lá dentro: o seu acerto, o assunto em que você ficou mais forte e a evolução do começo ao fim do semestre.
        </td></tr>`;

  const html = documento({
    assunto,
    preheader,
    pixel: o.pixel,
    linhas:
      capa(r, primeiroNome, "A gente juntou tudo o que você fez por aqui. Rola pra baixo.") +
      blocos.join("") +
      fecho +
      botao("Ver minha retrospectiva completa", o.linkRetro) +
      rodape(o.linkDescadastro),
  });

  texto.push(
    "",
    `Ver a retrospectiva completa: ${o.linkRetro}`,
    "",
    "—",
    "Você recebeu este e-mail porque tem uma conta na Expectrum.",
    `Para não receber mais novidades: ${o.linkDescadastro}`,
  );

  return { assunto, html, texto: texto.join("\n"), variante: "completa" };
}

/** Quem quase não estudou no semestre: sem número inventado, convite pro próximo. */
function versaoCurta(
  o: Parameters<typeof montarEmailRetrospectiva>[0],
  primeiroNome: string,
): EmailRetrospectiva {
  const r = o.retro;
  const assunto = `${primeiroNome ? `${primeiroNome}, a` : "A"} Retrospectiva ${r.periodo.rotulo} saiu`;
  const preheader = "O semestre acabou. O próximo pode render uma retrospectiva bem maior.";

  const fez =
    r.questoes > 0
      ? `Neste semestre você resolveu <strong>${num(r.questoes)} ${r.questoes === 1 ? "questão" : "questões"}</strong> por aqui — pouco pra montar uma retrospectiva de verdade.`
      : "Neste semestre a gente não te viu resolvendo questão por aqui — então ainda não deu pra montar a sua retrospectiva.";

  const html = documento({
    assunto,
    preheader,
    pixel: o.pixel,
    linhas:
      capa(r, primeiroNome, "A retrospectiva da galera saiu esta semana. A sua ficou curtinha.") +
      bloco(CORES.lima, {
        rotulo: "Seu semestre",
        numero: num(r.questoes),
        sufixo: r.questoes === 1 ? "questão" : "questões",
        frase: fez,
      }) +
      bloco(CORES.roxo, {
        rotulo: "No próximo semestre",
        titulo: "A sua pode ser a maior.",
        frase:
          "Questões no nível das provas das federais, simulados cronometrados com provas antigas reais e discursivas corrigidas pela rubrica. Dez minutos por dia já viram uma retrospectiva que dá orgulho de mostrar.",
      }) +
      botao("Começar agora", o.linkEstudar) +
      rodape(o.linkDescadastro),
  });

  const texto = [
    `Retrospectiva ${r.periodo.rotulo} — Expectrum`,
    "",
    r.questoes > 0
      ? `Neste semestre você resolveu ${r.questoes} questões — pouco pra montar uma retrospectiva de verdade.`
      : "Neste semestre a gente não te viu resolvendo questão por aqui.",
    "No próximo, a sua pode ser a maior.",
    "",
    `Começar agora: ${o.linkEstudar}`,
    "",
    "—",
    "Você recebeu este e-mail porque tem uma conta na Expectrum.",
    `Para não receber mais novidades: ${o.linkDescadastro}`,
  ].join("\n");

  return { assunto, html, texto, variante: "curta" };
}
