// Os NÚMEROS dos limites do plano — só constantes, sem import nenhum.
//
// Saíram de ./limites.ts em 2026-12-12 pra quebrar um ciclo de import:
// plano.ts → limites.ts → acesso-livre.ts → plano.ts. Como plano.ts usa
// QUESTOES_DIA_FREE já na carga do módulo (o array de recursos da tela /pro),
// dependendo da ordem em que o bundler avaliava os módulos ele lia a constante
// antes de ela existir ("Cannot access … before initialization") e o build de
// produção caía em "/". Um arquivo-folha não entra em ciclo. Quem importa de
// ./limites continua funcionando: ele re-exporta tudo daqui.
/** Questões que o plano grátis responde por dia. Gate: lib/questao/actions.ts
 *  (`registrarRespostaAction` — conta ANTES de inserir a tentativa). */
export const QUESTOES_DIA_FREE = 200;

/** Favoritos guardados no grátis. Gate: lib/anotacoes/actions.ts. */
export const FAVORITOS_FREE = 5;

/** Anotações de questão no grátis. Gate: lib/anotacoes/actions.ts. */
export const ANOTACOES_FREE = 3;

/**
 * Questões guardadas no Caderno de Erros no grátis.
 * Gate: lib/caderno/actions.ts (guardar uma e guardar a lista inteira).
 *
 * Mais folgado que favoritos/anotações de propósito: o Caderno é exatamente
 * o comportamento que a plataforma passou a querer provocar quando tornou a
 * acertabilidade privada (ver supabase_ranking_privado.sql). Bater numa
 * parede na terceira questão errada ensinaria o contrário do que a mudança
 * inteira está tentando ensinar.
 *
 * Duas regras que fazem o teto não punir quem usa direito:
 *   • só GUARDAR consome vaga — remover e marcar resolvido nunca são
 *     barrados (mesma lógica de `excedeuLimite` em lib/anotacoes/actions.ts);
 *   • item RESOLVIDO não ocupa vaga (o teto conta `resolvido_em is null`),
 *     o que transforma o limite num incentivo a fechar pendência em vez de
 *     numa punição por ter errado bastante.
 */
export const CADERNO_FREE = 10;

/* ------------------------------------------ o teto que o PRO também tem */

// Exportar em PDF é o único recurso que tira conteúdo de DENTRO do app: a
// folha impressa continua valendo depois que a assinatura vence. Por isso ele
// é o único lugar onde o Pro — que em todo o resto é "sem limite" — carrega
// um teto, e a tela diz isso com todas as letras em vez de esconder.
//
// A conta que o teto precisa vencer é esta: banco com ~2.600 questões, plano
// mensal a R$ 15 e direito de arrependimento de 7 dias (CDC art. 49, que não
// é opcional). Sem teto, o caminho ótimo pra quem quer o banco não é assinar
// — é assinar, baixar tudo num fim de semana e pedir o dinheiro de volta.
//
// O que é cobrado é DOCUMENTO DIFERENTE, não geração de arquivo: reimprimir a
// mesma lista na mesma semana não custa nada (ver supabase_cota_pdf.sql). Isso
// separa os dois usos com precisão — o aluno ajusta espaçamento e gabarito da
// mesma lista quatro vezes antes de imprimir, enquanto extrair o banco exige
// abrir um documento novo por tópico.

/** Documentos diferentes que um Pro exporta por semana.
 *  Gate: lib/imprimir/cota.ts, chamado nas três rotas /imprimir/*. */
export const PDF_SEMANA_PRO = 12;

/**
 * Documentos diferentes por mês (30 dias corridos).
 *
 * Menor que 4 × o semanal, e de propósito: o mês é o teto que importa, porque
 * o abuso que isto existe pra conter cabe todo dentro de UM ciclo de cobrança.
 * A folga semanal permite a semana de véspera de prova em que o aluno imprime
 * tudo de uma vez; o teto mensal é o que impede que essa semana se repita
 * quatro vezes seguidas.
 */
export const PDF_MES_PRO = 20;

/**
 * Questões que o servidor manda em UM arquivo.
 *
 * É o gate mais duro dos três, porque não depende de contagem nenhuma: a
 * página simplesmente não envia mais que isto ao browser. Sem ele, os tetos
 * acima contariam documentos enquanto uma lista de tópico com 200 questões
 * saía inteira em cada um.
 *
 * 60 = SIMULADO_QTD_MAX, o maior simulado que o montador deixa criar — então
 * nenhuma prova é cortada por este corte. Para uma lista de estudo o número é
 * folgado: o padrão da folha é 10 questões (PADRAO_QUESTOES_FOLHA).
 */
export const PDF_QUESTOES_MAX = 60;

/** A partir de quantas restantes a folha avisa que a cota está acabando. */
export const PDF_AVISO_RESTANTE = 3;
