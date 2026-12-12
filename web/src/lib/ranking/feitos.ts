// Feitos do aluno — o que alimenta as conquistas "de verdade" (Mago da Física,
// Matemático, Coruja, Maratona, Zerou uma disciplina…), em vez de só "chegou
// ao nível 10".
//
// Régua de privacidade: tudo aqui é VOLUME e HÁBITO, nunca acerto. Acerto é
// diagnóstico privado (ver supabase_ranking_privado.sql) e uma conquista que
// dependesse dele vazaria a taxa de acerto pela carta pública. Quantas
// questões de Física alguém fez é da mesma natureza de `questoes_total`, que
// já é público.
//
// Uma leitura só: `question_attempts` com a questão embutida (topic_id),
// paginada; o tópico vira matéria pela view agregada de contagem (conteúdo
// compartilhado, já lida em várias telas).
import type { SupabaseClient } from "@supabase/supabase-js";
import { lerPaginado } from "@/lib/supabase/paginado";
import { contagemPorTopico } from "@/lib/questly/contagem-questoes";

export type AreaFeito = "fisica" | "matematica" | "quimica" | "programacao";

export type FeitosAluno = {
  porArea: Record<AreaFeito, number>;
  /** maior nº de questões num único dia */
  maiorDia: number;
  /** tentativas entre 0h e 5h (horário de Brasília) */
  madrugada: number;
  /** tentativas entre 5h e 8h */
  manhazinha: number;
  /** tentativas em sábado/domingo */
  fimDeSemana: number;
  /** disciplinas em que o aluno respondeu ao menos uma questão de TODO assunto
   *  com conteúdo no banco (mínimo de 3 assuntos pra contar) */
  disciplinasZeradas: string[];
};

const PISO_ASSUNTOS_ZERAR = 3;

function semAcento(t: string): string {
  return t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export function areaDaMateria(nome: string): AreaFeito | null {
  const n = semAcento(nome);
  if (/fisica|mecanica|eletromag|ondas|termodinam|optica|gravita/.test(n)) return "fisica";
  if (/quimica/.test(n)) return "quimica";
  if (/program|algoritm|computa|estrutura de dados/.test(n)) return "programacao";
  if (/calculo|algebra|geometria|equac|matematic|estatistic|probabil|vetor|analise/.test(n)) return "matematica";
  return null;
}

const FMT_HORA = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo",
  hour: "numeric",
  hourCycle: "h23",
  weekday: "short",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function partesLocais(iso: string): { hora: number; dia: string; fds: boolean } {
  const p = FMT_HORA.formatToParts(new Date(iso));
  const get = (t: string) => p.find((x) => x.type === t)?.value ?? "";
  const semana = semAcento(get("weekday"));
  return {
    hora: Number(get("hour")) || 0,
    dia: `${get("year")}-${get("month")}-${get("day")}`,
    fds: semana.startsWith("sab") || semana.startsWith("dom"),
  };
}

type Linha = { created_at: string; questions: { topic_id: string | null } | { topic_id: string | null }[] | null };

/** Nunca lança: sem dado, devolve null e as conquistas dependentes ficam
 *  apagadas (ausência honesta, não um zero inventado). */
export async function carregarFeitos(supabase: SupabaseClient, userId: string): Promise<FeitosAluno | null> {
  try {
    const [linhas, topicos] = await Promise.all([
      lerPaginado<Linha>(
        () =>
          supabase
            .from("question_attempts")
            .select("created_at, questions(topic_id)")
            .eq("user_id", userId) as never,
        { ordenarPor: "created_at", descendente: true, maxPaginas: 12 },
      ),
      contagemPorTopico(supabase),
    ]);

    const materiaDoTopico = new Map<string, { id: string; nome: string }>();
    const assuntosPorMateria = new Map<string, { nome: string; topicos: Set<string> }>();
    for (const t of topicos) {
      materiaDoTopico.set(t.topicId, { id: t.materiaId, nome: t.materiaNome });
      if (t.total <= 0) continue;
      const m = assuntosPorMateria.get(t.materiaId) ?? { nome: t.materiaNome, topicos: new Set<string>() };
      m.topicos.add(t.topicId);
      assuntosPorMateria.set(t.materiaId, m);
    }

    const porArea: Record<AreaFeito, number> = { fisica: 0, matematica: 0, quimica: 0, programacao: 0 };
    const porDia = new Map<string, number>();
    const tocados = new Map<string, Set<string>>();
    let madrugada = 0;
    let manhazinha = 0;
    let fimDeSemana = 0;

    for (const l of linhas) {
      const q = Array.isArray(l.questions) ? l.questions[0] : l.questions;
      const topicId = q?.topic_id ?? null;
      if (topicId) {
        const m = materiaDoTopico.get(topicId);
        if (m) {
          const area = areaDaMateria(m.nome);
          if (area) porArea[area]++;
          const s = tocados.get(m.id) ?? new Set<string>();
          s.add(topicId);
          tocados.set(m.id, s);
        }
      }
      const { hora, dia, fds } = partesLocais(l.created_at);
      porDia.set(dia, (porDia.get(dia) ?? 0) + 1);
      if (hora < 5) madrugada++;
      else if (hora < 8) manhazinha++;
      if (fds) fimDeSemana++;
    }

    const disciplinasZeradas: string[] = [];
    for (const [materiaId, info] of assuntosPorMateria) {
      if (info.topicos.size < PISO_ASSUNTOS_ZERAR) continue;
      const feitos = tocados.get(materiaId);
      if (feitos && Array.from(info.topicos).every((t) => feitos.has(t))) disciplinasZeradas.push(info.nome);
    }

    return {
      porArea,
      maiorDia: Math.max(0, ...porDia.values()),
      madrugada,
      manhazinha,
      fimDeSemana,
      disciplinasZeradas: disciplinasZeradas.sort(),
    };
  } catch (e) {
    console.error("carregarFeitos falhou:", e);
    return null;
  }
}
