// As perguntas da FAQ da landing, fora do componente de propósito.
//
// Elas são lidas por DOIS consumidores: o acordeão da landing
// (components/landing/faq.tsx) e o JSON-LD `FAQPage` que a própria landing
// publica no <head> (app/page.tsx). É o que faz o Google poder mostrar as
// respostas direto no resultado da busca — e, mais importante, é o que
// garante que a resposta indexada seja a MESMA que está na tela. Duas cópias
// do mesmo texto viram, na primeira edição, uma promessa no Google que a
// página não cumpre.
import { CAMPANHA } from "./campanha";
import { QUESTOES_DIA_FREE, SIMULADO_FREE_LIMITE_SEMANA } from "@/lib/plano/limites";

const PERGUNTA_PAGAR = "Preciso pagar pra usar?";

export type PerguntaFaq = { p: string; r: string };

export const PERGUNTAS: PerguntaFaq[] = [
  {
    p: "De onde vêm as questões?",
    r: `São. Cada questão guarda de qual instituição e de que ano ela veio, digitada do original — enunciado, alternativas e as figuras recortadas da própria prova, não redesenhadas. O acervo de provas anteriores da ${CAMPANHA.instituicao} é o maior hoje. Além delas, a maior parte do banco são questões autorais no nível de prova de federal — problema que faz pensar, não conta mecânica —, e essas servem pra qualquer universidade.`,
  },
  {
    p: "E se a minha universidade não estiver no banco?",
    r: `Funciona tudo igual. O banco de questões, os simulados, as discursivas, a trilha da ementa e o ranking valem pra qualquer curso e qualquer universidade — e você ainda pode treinar com as provas antigas da ${CAMPANHA.instituicao} se quiser. A única coisa que a gente não tem é a prova antiga da SUA faculdade, e a gente diz isso na sua cara em vez de fingir que tem.`,
  },
  {
    p: "Quanto tempo por dia eu preciso?",
    r: "O que você tiver. Você monta a lista do tamanho que couber — 5 questões no corredor entre aulas ou 40 num sábado. A Expectrum não tem cota diária nem cobra presença: o que ela guarda é o que você já fez, pra você enxergar onde está.",
  },
  {
    p: PERGUNTA_PAGAR,
    r: `Tem um plano grátis pra experimentar: ${QUESTOES_DIA_FREE} questões por dia com resolução, a trilha da ementa, streak, ligas e ${SIMULADO_FREE_LIMITE_SEMANA} simulado cronometrado por semana. O Pro libera tudo sem teto — questões, simulados, Caderno de Erros, faltas e notas, autópsia do erro e estatísticas —, por R$ 15/mês ou R$ 10/mês no semestral.`,
  },
  {
    p: "A Expectrum monta um cronograma pra mim?",
    r: "Não, e isso é decisão de produto, não falta. A gente já tentou: o motor empilhava quatro matérias diferentes no mesmo dia e virava uma lista que ninguém executa. Quem sabe o que caiu na aula de ontem e o que a prova de sexta cobra é você. A Expectrum te dá as questões, o mapa da ementa com o seu aproveitamento e o simulado — a ordem é sua. Se quiser planejar, o calendário é seu: sessão, meta de questões, tarefa e a data da prova, tudo marcado por você.",
  },
  {
    p: "Isso substitui a aula e o livro?",
    r: "Não, e não quer. A Expectrum é onde você pratica, revisa na hora certa e descobre o que ainda não sabe. Teoria você vê com seu professor e seu livro — aqui é o treino que transforma teoria em nota.",
  },
];

// Durante o acesso livre (lib/plano/acesso-livre.ts) a resposta sobre preço
// muda — e muda nos DOIS consumidores ao mesmo tempo, porque os dois chamam
// esta função com o mesmo booleano calculado em app/page.tsx.
export function perguntasFaq(acessoLivre: boolean): PerguntaFaq[] {
  if (!acessoLivre) return PERGUNTAS;
  return PERGUNTAS.map((q) =>
    q.p === PERGUNTA_PAGAR
      ? {
          p: q.p,
          r: "Não. Por tempo limitado, a Expectrum está totalmente gratuita: banco de questões inteiro com resolução, simulados sem limite, Caderno de Erros, controle de faltas e notas, autópsia do erro e estatísticas — tudo liberado, sem cartão de crédito.",
        }
      : q,
  );
}
