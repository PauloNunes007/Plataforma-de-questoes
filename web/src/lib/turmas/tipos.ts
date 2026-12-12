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
  /** Posts, listas e encontros novos desde a última visita (sem os meus). */
  novidades: number;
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

export type TipoPost = "aviso" | "material" | "duvida";

export type ComentarioTurma = {
  id: string;
  texto: string;
  createdAt: string;
  autorId: string;
  autorNome: string;
  autorFoto: string | null;
  autorMonitor: boolean;
};

export type AvisoTurma = {
  id: string;
  texto: string;
  createdAt: string;
  autorId: string | null;
  autorNome: string | null;
  autorFoto: string | null;
  autorMonitor: boolean;
  tipo: TipoPost;
  fixado: boolean;
  link: string | null;
  comentarios: ComentarioTurma[];
  novo: boolean;
};

export type EncontroTurma = {
  id: string;
  titulo: string;
  inicio: string;
  duracaoMin: number;
  local: string | null;
  link: string | null;
};

export type RelatorioAluno = {
  userId: string;
  nome: string;
  listasAbertas: number;
  listasConcluidas: number;
  respondidas: number;
  acertos: number;
};

export type RelatorioTopico = { topicoId: string; nome: string; respondidas: number; acertos: number };

/** Só pro monitor. `topicos` só vem preenchido pra monitor Pro. */
export type RelatorioTurma = { alunos: RelatorioAluno[]; topicos: RelatorioTopico[] | null };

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
  encontros: EncontroTurma[];
  relatorio: RelatorioTurma | null;
  /** Quando eu tinha aberto a turma antes desta visita (marca o que é novo). */
  vistoAntes: string | null;
  /** false = migração supabase_turmas_v2.sql ainda não rodou. */
  muralCompleto: boolean;
};

export type ConviteTurma =
  | { estado: "valido"; nome: string; descricao: string | null; monitorNome: string; membros: number; jaSouMembro: boolean }
  | { estado: "invalido" | "fechado" };


export type ResultadoTurma = { ok: true; id?: string } | { ok: false; erro: string };

/** Monitor no grátis: 2 turmas ativas. No Pro: 10. */
export const MAX_TURMAS_FREE = 2;
export const MAX_TURMAS_POR_DONO = 10;
export const MAX_MEMBROS_TURMA = 300;
export const MAX_QUESTOES_LISTA = 60;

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
