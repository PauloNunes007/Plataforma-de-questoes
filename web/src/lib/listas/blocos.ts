// Lista "por blocos" (2026-12-12). Uma lista sob medida é uma sequência de
// blocos — "5 difíceis de Derivadas + 3 fáceis de Derivadas + 2 de
// Otimização" — e o servidor sorteia EXATAMENTE a quantidade de cada bloco.
// O modo antigo (assuntos + dificuldades + total) misturava tudo num saco só
// e o sorteio distribuía do jeito dele; com blocos, o pedido vira a lista.
//
// Este arquivo é puro (tipos + validação): é importado por client e server.

export type DificuldadeBloco = "facil" | "medio" | "dificil";

export type BlocoLista = {
  /** Um tópico; null = qualquer assunto da disciplina. */
  topicoId: string | null;
  /** null = qualquer dificuldade. */
  dificuldade: DificuldadeBloco | null;
  quantidade: number;
  /** Recorte opcional dentro do tópico ("regra da cadeia"), casado com
   *  questions.subtopico por trecho, sem acento. */
  subtopico?: string | null;
};

export type TopicoBlocos = {
  id: string;
  nome: string;
  ordem: number | null;
  porDificuldade: Record<DificuldadeBloco, number>;
  total: number;
  subtopicos: string[];
};

export type FaltaBloco = { indice: number; pedidas: number; achadas: number };

export const MAX_BLOCOS = 12;
export const MAX_QUESTOES_BLOCOS = 60;

export const ROTULO_DIF: Record<DificuldadeBloco, string> = {
  facil: "Fácil",
  medio: "Médio",
  dificil: "Difícil",
};

const UUID = /^[0-9a-f-]{36}$/i;

/** Limpa o que veio do cliente (ou da IA): ids válidos, quantidades no teto. */
export function normalizarBlocos(brutos: unknown, topicosValidos: Set<string>): BlocoLista[] {
  if (!Array.isArray(brutos)) return [];
  const out: BlocoLista[] = [];
  let soma = 0;
  for (const b of brutos.slice(0, MAX_BLOCOS)) {
    if (!b || typeof b !== "object") continue;
    const r = b as Record<string, unknown>;
    const topicoId =
      typeof r.topicoId === "string" && UUID.test(r.topicoId) && topicosValidos.has(r.topicoId) ? r.topicoId : null;
    const dificuldade =
      r.dificuldade === "facil" || r.dificuldade === "medio" || r.dificuldade === "dificil" ? r.dificuldade : null;
    const subtopico = typeof r.subtopico === "string" && r.subtopico.trim() ? r.subtopico.trim().slice(0, 80) : null;
    let quantidade = Math.round(Number(r.quantidade) || 0);
    quantidade = Math.max(0, Math.min(MAX_QUESTOES_BLOCOS - soma, quantidade));
    if (quantidade <= 0) continue;
    soma += quantidade;
    out.push({ topicoId, dificuldade, quantidade, subtopico });
  }
  return out;
}

export function semAcento(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

/** Quantas questões existem no banco pra um bloco (prévia no cliente). */
export function disponiveisNoBloco(b: BlocoLista, topicos: TopicoBlocos[]): number | null {
  if (b.subtopico) return null; // o recorte por subtópico só o servidor conta
  const alvo = b.topicoId ? topicos.filter((t) => t.id === b.topicoId) : topicos;
  return alvo.reduce((s, t) => s + (b.dificuldade ? t.porDificuldade[b.dificuldade] : t.total), 0);
}
