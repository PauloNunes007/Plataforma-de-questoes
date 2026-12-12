// Retrospectiva do semestre ("Wrapped") — tipos e contas PURAS.
// Sem Supabase aqui: quem lê o banco é `dados.ts` (servidor). Este arquivo é
// importado pelo cliente (os slides) e pela rota que gera a imagem.
//
// Tudo é recontado na leitura a partir do que já existe (question_attempts,
// simulados_aluno, respostas_discursivas, missions). Não há tabela nova: a
// retrospectiva é um jeito de OLHAR o histórico, não um segundo registro dele.

export type Periodo = {
  ano: number;
  semestre: 1 | 2;
  /** YYYY-MM-DD inclusive */
  inicio: string;
  /** YYYY-MM-DD inclusive */
  fim: string;
  rotulo: string; // "2026.2"
};

export function periodoDe(ano: number, semestre: 1 | 2): Periodo {
  return {
    ano,
    semestre,
    inicio: semestre === 1 ? `${ano}-01-01` : `${ano}-07-01`,
    fim: semestre === 1 ? `${ano}-06-30` : `${ano}-12-31`,
    rotulo: `${ano}.${semestre}`,
  };
}

export function periodoAtual(hoje = new Date()): Periodo {
  return periodoDe(hoje.getFullYear(), hoje.getMonth() < 6 ? 1 : 2);
}

/** Lê "2026-2" / "2026.2"; inválido → período atual. */
export function lerPeriodo(bruto: string | null | undefined, hoje = new Date()): Periodo {
  const m = /^(20\d\d)[.-]([12])$/.exec(String(bruto ?? "").trim());
  if (!m) return periodoAtual(hoje);
  return periodoDe(Number(m[1]), Number(m[2]) as 1 | 2);
}

export type TentativaRetro = {
  dia: string;
  hora: number;
  diaSemana: number;
  correta: boolean;
  materia: string | null;
  topico: string | null;
  /** tempo gasto na questão (s), já clampado no registro; 0 quando ausente */
  seg?: number;
};

export type ArquetipoId =
  | "atirador"
  | "maratonista"
  | "relogio"
  | "coruja"
  | "madrugador"
  | "explorador"
  | "persistente"
  | "estreante";

export type Arquetipo = { id: ArquetipoId; nome: string; frase: string };

export const ARQUETIPOS: Record<ArquetipoId, Arquetipo> = {
  atirador: { id: "atirador", nome: "Atirador de Elite", frase: "Você não chuta: mira. Acertou mais de 80% do que resolveu." },
  maratonista: { id: "maratonista", nome: "Maratonista", frase: "Teve dia em que você resolveu mais questões do que muita gente resolve na semana." },
  relogio: { id: "relogio", nome: "Relógio Suíço", frase: "Constância de quem sabe que prova se ganha no dia a dia." },
  coruja: { id: "coruja", nome: "Coruja", frase: "Quando a cidade dorme, você resolve integral." },
  madrugador: { id: "madrugador", nome: "Madrugador", frase: "Café, caderno e questão antes de o dia começar." },
  explorador: { id: "explorador", nome: "Explorador", frase: "Passeou por várias matérias e não deixou nenhuma de lado." },
  persistente: { id: "persistente", nome: "Persistente", frase: "Errou, voltou, tentou de novo. É assim que se aprende exatas." },
  estreante: { id: "estreante", nome: "Estreante", frase: "O primeiro semestre de muitos. O próximo vai ser maior." },
};

export type MateriaRetro = { nome: string; n: number; acertos: number; taxa: number };

export type Retrospectiva = {
  periodo: Periodo;
  nome: string;
  questoes: number;
  acertos: number;
  taxa: number; // 0..1
  diasEstudados: number;
  maiorSequencia: number;
  materias: MateriaRetro[]; // por volume, desc
  topicoForte: { nome: string; materia: string | null; taxa: number; n: number } | null;
  evolucao: { inicio: number; fim: number } | null; // taxa 1ª metade × 2ª metade
  horaFavorita: number | null;
  diaSemanaFavorito: number | null;
  melhorDia: { dia: string; n: number } | null;
  simulados: { feitos: number; melhorNota: number | null; media: number | null };
  discursivas: { feitas: number; melhorNota: number | null };
  xp: number;
  /** minutos de questão (soma do tempo por questão) */
  minutos: number;
  /** assuntos diferentes em que o aluno resolveu alguma coisa */
  topicosDistintos: number;
  /** % dos alunos ativos que resolveram menos questões no total (0..100), ou null. */
  percentil: number | null;
  arquetipo: Arquetipo;
};

export const MIN_QUESTOES_RETRO = 10;
const MIN_AMOSTRA_TOPICO = 12;

export const DIAS_SEMANA = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

function diaSeguinte(dia: string): string {
  const d = new Date(`${dia}T12:00:00`);
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

function moda(valores: number[]): number | null {
  if (valores.length === 0) return null;
  const c = new Map<number, number>();
  for (const v of valores) c.set(v, (c.get(v) ?? 0) + 1);
  return [...c.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0][0];
}

export function calcularRetrospectiva(input: {
  periodo: Periodo;
  nome: string;
  tentativas: TentativaRetro[]; // em ordem cronológica
  simulados: { nota: number | null }[];
  discursivas: { nota: number; notaMaxima: number }[];
  xp: number;
  percentil: number | null;
}): Retrospectiva {
  const { tentativas } = input;
  const questoes = tentativas.length;
  const acertos = tentativas.filter((t) => t.correta).length;

  // dias
  const porDia = new Map<string, number>();
  for (const t of tentativas) porDia.set(t.dia, (porDia.get(t.dia) ?? 0) + 1);
  const dias = [...porDia.keys()].sort();
  let maiorSequencia = 0;
  let atual = 0;
  let anterior: string | null = null;
  for (const d of dias) {
    atual = anterior && diaSeguinte(anterior) === d ? atual + 1 : 1;
    maiorSequencia = Math.max(maiorSequencia, atual);
    anterior = d;
  }
  const melhor = [...porDia.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];

  // matérias / tópicos
  const mat = new Map<string, { n: number; a: number }>();
  const top = new Map<string, { n: number; a: number; materia: string | null }>();
  for (const t of tentativas) {
    if (t.materia) {
      const m = mat.get(t.materia) ?? { n: 0, a: 0 };
      m.n++;
      if (t.correta) m.a++;
      mat.set(t.materia, m);
    }
    if (t.topico) {
      const k = `${t.materia ?? ""}::${t.topico}`;
      const x = top.get(k) ?? { n: 0, a: 0, materia: t.materia };
      x.n++;
      if (t.correta) x.a++;
      top.set(k, x);
    }
  }
  const materias = [...mat.entries()]
    .map(([nome, v]) => ({ nome, n: v.n, acertos: v.a, taxa: v.n ? v.a / v.n : 0 }))
    .sort((a, b) => b.n - a.n);
  const topForte = [...top.entries()]
    .filter(([, v]) => v.n >= MIN_AMOSTRA_TOPICO)
    .map(([k, v]) => ({ nome: k.split("::")[1], materia: v.materia, taxa: v.a / v.n, n: v.n }))
    .sort((a, b) => b.taxa - a.taxa || b.n - a.n)[0] ?? null;

  // evolução: metade inicial × metade final (só com amostra que aguente)
  let evolucao: Retrospectiva["evolucao"] = null;
  if (questoes >= 40) {
    const meio = Math.floor(questoes / 2);
    const taxa = (xs: TentativaRetro[]) => xs.filter((t) => t.correta).length / xs.length;
    evolucao = { inicio: taxa(tentativas.slice(0, meio)), fim: taxa(tentativas.slice(meio)) };
  }

  const horas = tentativas.map((t) => t.hora);
  const notasSim = input.simulados.map((s) => s.nota).filter((n): n is number => n != null);
  const notasDisc = input.discursivas.map((d) => (d.notaMaxima > 0 ? (d.nota / d.notaMaxima) * 10 : 0));

  const base = {
    periodo: input.periodo,
    nome: input.nome,
    questoes,
    acertos,
    taxa: questoes ? acertos / questoes : 0,
    diasEstudados: dias.length,
    maiorSequencia,
    materias,
    topicoForte: topForte,
    evolucao,
    horaFavorita: moda(horas),
    diaSemanaFavorito: moda(tentativas.map((t) => t.diaSemana)),
    melhorDia: melhor ? { dia: melhor[0], n: melhor[1] } : null,
    simulados: {
      feitos: input.simulados.length,
      melhorNota: notasSim.length ? Math.max(...notasSim) : null,
      media: notasSim.length ? notasSim.reduce((s, n) => s + n, 0) / notasSim.length : null,
    },
    discursivas: { feitas: input.discursivas.length, melhorNota: notasDisc.length ? Math.max(...notasDisc) : null },
    xp: input.xp,
    minutos: Math.round(tentativas.reduce((s, t) => s + Math.min(1800, Math.max(0, t.seg ?? 0)), 0) / 60),
    topicosDistintos: top.size,
    percentil: input.percentil,
  };

  return { ...base, arquetipo: escolherArquetipo(base, horas) };
}

function escolherArquetipo(r: Omit<Retrospectiva, "arquetipo">, horas: number[]): Arquetipo {
  const frac = (f: (h: number) => boolean) => (horas.length ? horas.filter(f).length / horas.length : 0);
  if (r.questoes < 60) return ARQUETIPOS.estreante;
  if (r.taxa >= 0.8 && r.questoes >= 100) return ARQUETIPOS.atirador;
  if ((r.melhorDia?.n ?? 0) >= 60) return ARQUETIPOS.maratonista;
  if (r.diasEstudados >= 45) return ARQUETIPOS.relogio;
  if (frac((h) => h >= 22 || h < 4) >= 0.4) return ARQUETIPOS.coruja;
  if (frac((h) => h >= 5 && h < 9) >= 0.35) return ARQUETIPOS.madrugador;
  if (r.materias.length >= 4) return ARQUETIPOS.explorador;
  return ARQUETIPOS.persistente;
}

export function pct(x: number): string {
  return `${Math.round(x * 100)}%`;
}

export function formatarDiaCurto(dia: string): string {
  const d = new Date(`${dia}T12:00:00`);
  return d.toLocaleDateString("pt-BR", { day: "numeric", month: "long" });
}

export function faixaHora(h: number): string {
  return `${String(h).padStart(2, "0")}h`;
}
