// Tipos e regras puras das questões discursivas (sem Supabase, sem "use server").
// Importado tanto pelo cliente (o runner calcula a nota ao vivo enquanto o
// aluno marca a rubrica) quanto pelo servidor (que RECALCULA a nota a partir
// da avaliação antes de gravar — nunca confia no número vindo do cliente).

export type CriterioRubrica = {
  id: string;
  item: string | null;
  descricao: string;
  pontos: number;
};

export type NivelCriterio = "total" | "parcial" | "nenhum";

export type AvaliacaoCriterio = {
  criterio_id: string;
  nivel: NivelCriterio;
  /** Só a IA preenche — o que viu na resolução do aluno pra esse critério. */
  comentario?: string | null;
};

export type ErroApontado = { onde: string; explicacao: string };

export type FeedbackIa = {
  resumo: string;
  pontos_fortes: string[];
  erros: ErroApontado[];
  dica: string;
  /** "boa" | "parcial" | "ruim" — a foto deu pra ler? */
  legibilidade: "boa" | "parcial" | "ruim" | "sem_foto";
};

export type QuestaoDiscursiva = {
  id: string;
  topic_id: string | null;
  enunciado: string;
  imagem_url: string | null;
  resolucao: string;
  resposta_final: string | null;
  rubrica: CriterioRubrica[];
  dificuldade: "facil" | "medio" | "dificil" | null;
  subtopico: string | null;
  instituicao: string | null;
  ano: number | null;
  tempo_estimado_min: number;
};

export type ContextoQuestao = {
  topicoNome: string | null;
  materiaId: string | null;
  materiaNome: string | null;
};

export type RespostaSalva = {
  id: string;
  questao_id: string;
  modo: "auto" | "ia";
  nota: number;
  nota_maxima: number;
  tempo_gasto_seg: number | null;
  created_at: string;
};

/** Fração do critério que cada nível vale. "parcial" = metade, a convenção
 *  mais comum de banca de exatas pra "começou certo, não terminou". */
export const PESO_NIVEL: Record<NivelCriterio, number> = {
  total: 1,
  parcial: 0.5,
  nenhum: 0,
};

/** Limite diário de correções por IA (cada uma custa uma chamada ao modelo). */
/** Grátis não usa IA: a correção por IA é exclusiva do Pro. */
export const LIMITE_IA_DIA_FREE = 0;
export const LIMITE_IA_DIA_PRO = 25;

/** Fotos por resposta: uma prova discursiva de cálculo cabe em 1–2 folhas;
 *  4 cobre item (a)/(b)/(c) em folhas separadas sem virar álbum. */
export const MAX_FOTOS = 4;

/** Bucket PRIVADO das fotos (ver supabase_discursivas.sql). */
export const BUCKET_RESPOSTAS = "respostas-discursivas";

export const NOTA_APROVACAO = 0.6; // 60% — o "6,0" de quase toda federal

// ── Prova discursiva (simulado com nota final) ──────────────────────────────

/** Quantidade de questões: prova discursiva de exatas tem de 3 a 6, e 5 é o
 *  formato mais comum de P1/P2. */
export const PROVA_QTD_MIN = 1;
export const PROVA_QTD_MAX = 8;
export const PROVA_QTD_PADRAO = 5;

/** A prova inteira cabe em mais folhas que uma questão só. */
export const MAX_FOTOS_PROVA = 12;

/** Plano grátis: 1 prova por semana (o montador mostra a próxima liberação).
 *  Pro: ilimitado. Contado no servidor em `montarProvaAction`. */
export const PROVA_FREE_POR_SEMANA = 1;

/** Correção de PROVA por IA (uma chamada lê a prova inteira — custa umas 5
 *  correções avulsas): só no Pro, 3 por dia. */
export const LIMITE_PROVA_IA_FREE_SEMANA = 0; // IA só no Pro
export const LIMITE_PROVA_IA_PRO_DIA = 3;

/** Duração sugerida: soma dos tempos das questões, arredondada pra cima em
 *  múltiplos de 10 min (o relógio de prova não marca 47 min). */
export function duracaoSugeridaProva(temposMin: number[]): number {
  const soma = temposMin.reduce((s, t) => s + (t || 15), 0);
  return Math.min(600, Math.max(20, Math.ceil(soma / 10) * 10));
}

/** Nota final da prova (0–10): média das questões, cada uma normalizada pela
 *  própria nota máxima — uma questão de rubrica 8 não vale menos na média. */
/** Simulado MISTO: a nota final junta a parte objetiva e a discursiva
 *  ponderando pelo número de questões de cada parte (cada questão pesa o mesmo).
 *  Regra escrita na tela do resultado — nada de peso escondido. */
export function notaFinalMista(objetiva: { nota: number; questoes: number }, discursiva: { nota: number; questoes: number }): number {
  const total = objetiva.questoes + discursiva.questoes;
  if (total <= 0) return 0;
  return arredondar((objetiva.nota * objetiva.questoes + discursiva.nota * discursiva.questoes) / total);
}

export function notaFinalProva(itens: { nota: number; max: number }[]): number {
  if (itens.length === 0) return 0;
  const soma = itens.reduce((s, i) => s + (i.max > 0 ? i.nota / i.max : 0), 0);
  return arredondar((soma / itens.length) * 10);
}

export function notaMaxima(rubrica: CriterioRubrica[]): number {
  return arredondar(rubrica.reduce((s, c) => s + (Number(c.pontos) || 0), 0));
}

export function pontosDoCriterio(c: CriterioRubrica, nivel: NivelCriterio): number {
  return arredondar((Number(c.pontos) || 0) * PESO_NIVEL[nivel]);
}

/** Nota a partir da avaliação. Critério sem avaliação conta como "nenhum";
 *  avaliação de critério que não existe na rubrica é ignorada (o array vem
 *  do cliente/da IA e não pode inflar a nota). */
export function calcularNota(rubrica: CriterioRubrica[], avaliacao: AvaliacaoCriterio[]): number {
  const porId = new Map(avaliacao.map((a) => [a.criterio_id, a.nivel]));
  return arredondar(rubrica.reduce((s, c) => s + pontosDoCriterio(c, porId.get(c.id) ?? "nenhum"), 0));
}

export function arredondar(n: number): number {
  return Math.round(n * 100) / 100;
}

/** "7,5" — vírgula decimal, sem zeros inúteis. */
export function formatarNota(n: number): string {
  return arredondar(n).toLocaleString("pt-BR", { maximumFractionDigits: 2 });
}

export function rotuloDificuldade(d: string | null): string | null {
  if (d === "facil") return "Fácil";
  if (d === "medio") return "Médio";
  if (d === "dificil") return "Difícil";
  return null;
}

/** Normaliza o JSONB da rubrica: o banco é a fonte, mas um critério sem id
 *  (rubrica cadastrada à mão) ganha um id estável pela posição. */
export function lerRubrica(bruto: unknown): CriterioRubrica[] {
  if (!Array.isArray(bruto)) return [];
  return bruto
    .map((c, i) => {
      const o = (c ?? {}) as Record<string, unknown>;
      return {
        id: typeof o.id === "string" && o.id ? o.id : `c${i + 1}`,
        item: typeof o.item === "string" && o.item ? o.item : null,
        descricao: typeof o.descricao === "string" ? o.descricao : "",
        pontos: Number(o.pontos) || 0,
      };
    })
    .filter((c) => c.descricao && c.pontos > 0);
}

export function ehNivel(v: unknown): v is NivelCriterio {
  return v === "total" || v === "parcial" || v === "nenhum";
}

/** Faixa de cor/rótulo da nota, usada no anel e no histórico. */
export function faixaDaNota(nota: number, max: number): { rotulo: string; tom: "verde" | "ouro" | "vermelho" } {
  const f = max > 0 ? nota / max : 0;
  if (f >= 0.85) return { rotulo: "Excelente", tom: "verde" };
  if (f >= NOTA_APROVACAO) return { rotulo: "Na média", tom: "ouro" };
  return { rotulo: "Abaixo da média", tom: "vermelho" };
}
