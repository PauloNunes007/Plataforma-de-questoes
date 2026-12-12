// Os LIMITES do plano grátis — fonte da verdade única.
//
// **Repasse de 2026-09-17 — o plano grátis estava largo demais.**
//
// Até aqui o grátis entregava o produto inteiro menos quatro coisas
// (simulado além do 1º da semana, autópsia do erro, estatísticas avançadas e o
// selo do ranking). Quem estudava 300 questões por semana e quem pagava R$ 15
// recebiam essencialmente a mesma plataforma — e o segundo grupo é o que paga
// o servidor, o banco de questões e a conta do gateway.
//
// A régua escolhida (e a razão de cada número):
//
//   • 30 questões/dia — o teto fica ACIMA de um dia de estudo honesto (uma
//     lista de 20, ou duas de 15) e ABAIXO da maratona de véspera de prova.
//     Quem bate nele é exatamente quem tira mais valor do produto, que é quem
//     deve pagar. Quem só quer conferir o gabarito de uma lista nunca o vê;
//   • 1 simulado/semana — inalterado, e continua morando em
//     lib/simulados/constantes.ts (importado aqui, nunca redigitado: dois
//     lugares com o mesmo teto divergem no primeiro ajuste de preço);
//   • 15 favoritos e 10 anotações — biblioteca pessoal é o recurso que o aluno
//     ACUMULA; a versão grátis é uma amostra funcional, não um arquivo do
//     semestre inteiro;
//   • faltas, notas, relatório semanal e exportar PDF — recursos novos, Pro
//     desde o primeiro dia (ver supabase_vida_academica.sql).
//
// **Repasse de 2026-09-26 — o grátis virou amostra.** Até 07/10/2026 nada
// disto vale pra ninguém (acesso livre, ver ./acesso-livre.ts); a partir de
// 08/10 o grátis cai pra 10 questões/dia, 5 favoritos, 3 anotações e 10 itens
// no Caderno — a plataforma de verdade passa a ser o Pro.
//
// REGRA DE OURO (a mesma de lib/plano/plano.ts): todo limite anunciado tem que
// existir NO SERVIDOR. Um limite que só a UI respeita não é um limite — é um
// pedido educado que qualquer Server Action chamada direto ignora. Por isso
// cada constante daqui tem um ponto de checagem citado abaixo dela.

import type { PlanoDoProfile } from "./plano";
import { temAcessoPro } from "./acesso-livre";
import { SIMULADO_FREE_LIMITE_SEMANA } from "@/lib/simulados/constantes";

// Re-exportado pra que quem precisa dos limites do plano encontre TODOS num
// lugar só — sem virar uma segunda definição (o valor continua nascendo em
// lib/simulados/constantes.ts).
export { SIMULADO_FREE_LIMITE_SEMANA };

// Os números moram em ./limites-valores.ts (arquivo-folha, sem imports) — ver
// o cabeçalho de lá pro porquê. Re-exportados pra todo mundo seguir importando
// os limites de um lugar só.
export * from "./limites-valores";
import {
  ANOTACOES_FREE,
  FAVORITOS_FREE,
  PDF_MES_PRO,
  PDF_SEMANA_PRO,
  QUESTOES_DIA_FREE,
} from "./limites-valores";


/**
 * Quanto falta do teto diário.
 *
 * `null` = sem teto (Pro). O `null` é deliberado no lugar de `Infinity`: quem
 * lê tem que decidir o que mostrar pra "ilimitado", e `Infinity` viaja mal por
 * JSON entre Server e Client Component (vira `null` no meio do caminho, o que
 * daria "0 restantes" pra um assinante).
 */
export function restanteDoDia(perfil: PlanoDoProfile | null | undefined, respondidasHoje: number): number | null {
  if (temAcessoPro(perfil)) return null;
  return Math.max(0, QUESTOES_DIA_FREE - Math.max(0, respondidasHoje));
}

/** A partir de quantas restantes a tela avisa "seu limite está acabando". */
export const AVISO_RESTANTE = 3;

export type LimitesDoPlano = {
  pro: boolean;
  questoesDia: number | null;
  simuladosSemana: number | null;
  favoritos: number | null;
  anotacoes: number | null;
  /** Exportação em PDF tem teto NOS DOIS planos — no grátis ela nem existe. */
  pdfSemana: number;
  pdfMes: number;
};

export function limitesDoPlano(perfil: PlanoDoProfile | null | undefined): LimitesDoPlano {
  if (temAcessoPro(perfil)) {
    return {
      pro: true,
      questoesDia: null,
      simuladosSemana: null,
      favoritos: null,
      anotacoes: null,
      pdfSemana: PDF_SEMANA_PRO,
      pdfMes: PDF_MES_PRO,
    };
  }
  return {
    pro: false,
    questoesDia: QUESTOES_DIA_FREE,
    simuladosSemana: SIMULADO_FREE_LIMITE_SEMANA,
    favoritos: FAVORITOS_FREE,
    anotacoes: ANOTACOES_FREE,
    // Zero, não "menos": exportar PDF é recurso de Pro, ponto.
    pdfSemana: 0,
    pdfMes: 0,
  };
}
