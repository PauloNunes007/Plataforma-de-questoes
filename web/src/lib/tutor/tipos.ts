// Tipos do Tutor IA, compartilhados entre a action (servidor) e o painel
// (cliente). Ficam fora de actions.ts porque arquivo "use server" não pode
// exportar tipo re-exportado (ver web/CLAUDE.md, item 25).

export type TipoQuestaoTutor = "objetiva" | "discursiva";

export type MensagemTutor = { papel: "aluno" | "tutor"; texto: string };

export type RespostaTutor =
  | { ok: true; texto: string; modo: "dica" | "explicacao"; restantes: number }
  | { ok: false; erro: string; precisaPro?: boolean };

export const MAX_MENSAGENS_TUTOR = 16;
export const MAX_CHARS_MENSAGEM = 1500;

/** Atalhos de pergunta: antes de responder, só dica; depois, explicação. */
export const ATALHOS_ANTES = [
  "Me dá uma dica sem entregar a resposta",
  "Por onde eu começo?",
  "Qual conceito essa questão cobra?",
];
export const ATALHOS_DEPOIS = [
  "Por que eu errei?",
  "Explica o raciocínio passo a passo",
  "Qual a pegadinha dessa questão?",
  "Como reconhecer esse tipo de questão na prova?",
];
