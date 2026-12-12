// Tipos e regras puras das Turmas (supabase_turmas.sql). Fora de actions.ts
// porque arquivo "use server" não pode re-exportar tipos (web/CLAUDE.md, 25).

export type TurmaResumo = {
  id: string;
  nome: string;
  descricao: string | null;
  materiaNome: string | null;
  souMonitor: boolean;
  souDono: boolean;
  membros: number;
  listas: number;
  arquivada: boolean;
};

export type MembroTurma = {
  userId: string;
  nome: string;
  username: string | null;
  fotoUrl: string | null;
  papel: "dono" | "monitor" | "aluno";
  entrouEm: string | null;
};

export type ProgressoMembro = { userId: string; respondidas: number; acertos: number; concluida: boolean };

export type ListaTurma = {
  id: string;
  titulo: string;
  descricao: string | null;
  prazo: string | null;
  totalQuestoes: number;
  createdAt: string;
  /** O MEU progresso nesta lista (null = ainda não abri). */
  meu: { missaoId: string | null; respondidas: number; acertos: number; concluida: boolean } | null;
  /** Só pro monitor: progresso de cada membro que abriu a lista. */
  progresso: ProgressoMembro[] | null;
};

export type AvisoTurma = { id: string; texto: string; createdAt: string; autorNome: string | null };

export type TurmaDetalhe = {
  id: string;
  nome: string;
  descricao: string | null;
  materiaId: string | null;
  materiaNome: string | null;
  codigo: string | null; // só o monitor recebe
  aceitandoEntradas: boolean;
  souMonitor: boolean;
  souDono: boolean;
  membros: MembroTurma[];
  listas: ListaTurma[];
  avisos: AvisoTurma[];
};

export type ConviteTurma =
  | { estado: "valido"; nome: string; descricao: string | null; monitorNome: string; membros: number; jaSouMembro: boolean }
  | { estado: "invalido" | "fechado" };

export type PropostaListaIa = {
  titulo: string;
  descricao: string;
  topicIds: string[];
  topicNomes: string[];
  dificuldades: ("facil" | "medio" | "dificil")[];
  quantidade: number;
};

export type ResultadoTurma = { ok: true; id?: string } | { ok: false; erro: string };

export const MAX_TURMAS_POR_DONO = 10;
export const MAX_MEMBROS_TURMA = 300;
export const MAX_QUESTOES_LISTA = 60;
export const QTDS_LISTA = [5, 10, 15, 20, 30];

const ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sem 0/O/1/I

export function gerarCodigoTurma(tamanho = 7): string {
  const bytes = new Uint8Array(tamanho);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => ALFABETO[b % ALFABETO.length]).join("");
}

export function normalizarCodigoTurma(bruto: string): string {
  return String(bruto ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);
}

export function linkConviteTurma(codigo: string, base?: string): string {
  return `${(base ?? "").replace(/\/$/, "")}/turmas/entrar/${codigo}`;
}
