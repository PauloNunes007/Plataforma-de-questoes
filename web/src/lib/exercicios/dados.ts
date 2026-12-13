import "server-only";

// Leitura das páginas PÚBLICAS de exercícios (/exercicios/*) — o canal de
// busca orgânica: quem digita "exercício de derivada regra da cadeia" no
// Google cai numa questão nossa, resolve ali mesmo e é convidado a entrar.
//
// SÓ QUESTÃO AUTORAL vai a público (instituicao nula ou com o rótulo da
// própria plataforma — mesma regra de `ehRotuloAutoral`). Questão transcrita
// de prova de universidade fica atrás do login: o texto é do departamento, e
// publicar na web aberta é outra coisa que mostrar a um aluno logado.
//
// POR QUE SERVICE_ROLE (mesma razão de lib/provas/catalogo.ts): `questions`
// libera leitura só pra `authenticated`, e o visitante do Google não tem
// sessão. A chave não sai do servidor.
//
// O QUE NÃO É LIDO AQUI: `gabarito`. Ele só sai por
// `conferirRespostaPublicaAction`, DEPOIS que o visitante marca uma letra — a
// página nunca carrega a resposta no HTML. A `resolucao` sai cortada: só o
// começo (`teaser`) vai pro HTML; o resto é o motivo pra criar a conta.

import { cache } from "react";
import { createAdminClient } from "@/lib/supabase/admin";
import { lerPaginado } from "@/lib/supabase/paginado";
import { ehRotuloAutoral } from "@/lib/simulados/fontes";
import { slugificar } from "./slug";

/** Filtro PostgREST pra "questão autoral". `*` é o curinga do ilike dentro de or(). */
export const FILTRO_AUTORAL = "instituicao.is.null,instituicao.ilike.*questly*,instituicao.ilike.*expectrum*";

export const MAX_LISTA = 300;

export type TopicoEx = { id: string; nome: string; slug: string; ordem: number | null; total: number };
export type MateriaEx = { id: string; nome: string; slug: string; total: number; topicos: TopicoEx[] };
export type MapaExercicios = { materias: MateriaEx[]; total: number };

type LinhaTopico = { id: string; nome: string; ordem: number | null; materia_id: string; materias: { nome: string } | { nome: string }[] | null };

function primeiro<T>(v: T | T[] | null | undefined): T | null {
  if (Array.isArray(v)) return v[0] ?? null;
  return v ?? null;
}

/**
 * Matérias → tópicos com a contagem de questões autorais. Deduplicado por
 * request (`cache`), porque generateMetadata e a página pedem o mesmo mapa.
 * Falha do banco → mapa vazio (a página mostra estado honesto, não quebra).
 */
export const carregarMapaExercicios = cache(async (): Promise<MapaExercicios> => {
  try {
    const supabase = createAdminClient();
    const [questoes, topicos] = await Promise.all([
      lerPaginado<{ topic_id: string | null }>(
        () => supabase.from("questions").select("id, topic_id").or(FILTRO_AUTORAL),
        { ordenarPor: "id", maxPaginas: 40 },
      ),
      lerPaginado<LinhaTopico>(
        () => supabase.from("topicos").select("id, nome, ordem, materia_id, materias(nome)"),
        { ordenarPor: "id", maxPaginas: 10 },
      ),
    ]);

    const porTopico = new Map<string, number>();
    for (const q of questoes) if (q.topic_id) porTopico.set(q.topic_id, (porTopico.get(q.topic_id) ?? 0) + 1);

    const materias = new Map<string, MateriaEx>();
    for (const t of topicos) {
      const total = porTopico.get(t.id) ?? 0;
      if (total === 0) continue;
      const nomeMateria = primeiro(t.materias)?.nome;
      if (!nomeMateria) continue;
      const m = materias.get(t.materia_id) ?? {
        id: t.materia_id,
        nome: nomeMateria,
        slug: slugificar(nomeMateria),
        total: 0,
        topicos: [],
      };
      m.total += total;
      m.topicos.push({ id: t.id, nome: t.nome, slug: slugificar(t.nome), ordem: t.ordem, total });
      materias.set(t.materia_id, m);
    }

    const lista = [...materias.values()]
      .map((m) => ({
        ...m,
        topicos: m.topicos.sort((a, b) => (a.ordem ?? 999) - (b.ordem ?? 999) || a.nome.localeCompare(b.nome)),
      }))
      .sort((a, b) => b.total - a.total || a.nome.localeCompare(b.nome));
    return { materias: lista, total: lista.reduce((s, m) => s + m.total, 0) };
  } catch {
    return { materias: [], total: 0 };
  }
});

export async function acharMateria(slug: string): Promise<MateriaEx | null> {
  const mapa = await carregarMapaExercicios();
  return mapa.materias.find((m) => m.slug === slug) ?? null;
}

export async function acharTopico(materiaSlug: string, topicoSlug: string): Promise<{ materia: MateriaEx; topico: TopicoEx } | null> {
  const materia = await acharMateria(materiaSlug);
  const topico = materia?.topicos.find((t) => t.slug === topicoSlug);
  return materia && topico ? { materia, topico } : null;
}

/* ------------------------------------------------------------ lista */

export type ItemLista = { id: string; enunciado: string; dificuldade: string | null; temFigura: boolean };

/** Todas as questões autorais de um tópico (teto de segurança: MAX_LISTA). Uma
 *  página só, sem paginação: tópico tem dezenas de questões, e uma lista
 *  inteira é melhor pro aluno e pro buscador do que ?pagina=2 dinâmico. */
export async function carregarListaTopico(topicoId: string): Promise<{ itens: ItemLista[]; total: number }> {
  try {
    const supabase = createAdminClient();
    const { data, count } = await supabase
      .from("questions")
      .select("id, enunciado, dificuldade, imagem_url", { count: "exact" })
      .eq("topic_id", topicoId)
      .or(FILTRO_AUTORAL)
      .order("id")
      .limit(MAX_LISTA);
    const PESO: Record<string, number> = { facil: 0, medio: 1, dificil: 2 };
    return {
      itens: ((data || []) as { id: string; enunciado: string; dificuldade: string | null; imagem_url: string | null }[])
        .sort((a, b) => (PESO[a.dificuldade ?? ""] ?? 1) - (PESO[b.dificuldade ?? ""] ?? 1))
        .map((q) => ({
        id: q.id,
        enunciado: q.enunciado,
        dificuldade: q.dificuldade,
        temFigura: !!q.imagem_url,
      })),
      total: count ?? 0,
    };
  } catch {
    return { itens: [], total: 0 };
  }
}

/* ----------------------------------------------------------- questão */

export type QuestaoPublica = {
  id: string;
  enunciado: string;
  imagemUrl: string | null;
  alternativas: { letra: string; texto: string; imagem: string | null }[];
  dificuldade: string | null;
  subtopico: string | null;
  topicoId: string;
  /** Primeiros passos da resolução (vão pro HTML). null = resolução curta demais pra cortar. */
  teaser: string | null;
  /** Há resolução completa guardada pra quem entra. */
  temResolucao: boolean;
  /** Passos que ficaram de fora do teaser. */
  passosOcultos: number;
};

/** Corta a resolução: ~40% dos parágrafos, nunca menos de um, e só se sobrar algo. */
export function cortarResolucao(resolucao: string | null): { teaser: string | null; ocultos: number } {
  const partes = String(resolucao || "")
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (partes.length < 2) return { teaser: null, ocultos: partes.length };
  const mostrar = Math.max(1, Math.ceil(partes.length * 0.4));
  if (mostrar >= partes.length) return { teaser: null, ocultos: partes.length };
  return { teaser: partes.slice(0, mostrar).join("\n\n"), ocultos: partes.length - mostrar };
}

export async function carregarQuestaoPublica(id: string): Promise<QuestaoPublica | null> {
  try {
    const supabase = createAdminClient();
    const { data: q } = await supabase
      .from("questions")
      .select("id, enunciado, imagem_url, alternativas, alternativas_imagens, dificuldade, subtopico, topic_id, instituicao, resolucao")
      .eq("id", id)
      .maybeSingle();
    if (!q || !q.topic_id || !ehRotuloAutoral(q.instituicao)) return null;
    const { teaser, ocultos } = cortarResolucao(q.resolucao);
    const imgs = (q.alternativas_imagens || {}) as Record<string, string>;
    return {
      id: q.id,
      enunciado: q.enunciado,
      imagemUrl: q.imagem_url,
      alternativas: Object.entries((q.alternativas || {}) as Record<string, string>)
        .filter(([letra, texto]) => (texto || "").trim() || imgs[letra])
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([letra, texto]) => ({ letra: letra.toUpperCase(), texto: texto || "", imagem: imgs[letra] ?? null })),
      dificuldade: q.dificuldade,
      subtopico: q.subtopico,
      topicoId: q.topic_id,
      teaser,
      temResolucao: !!(q.resolucao || "").trim(),
      passosOcultos: ocultos,
    };
  } catch {
    return null;
  }
}

/** Outras questões do mesmo tópico (links internos — é o que faz o Google achar o resto). */
export async function carregarIrmas(topicoId: string, excetoId: string, n = 6): Promise<ItemLista[]> {
  try {
    const supabase = createAdminClient();
    const { data } = await supabase
      .from("questions")
      .select("id, enunciado, dificuldade, imagem_url")
      .eq("topic_id", topicoId)
      .or(FILTRO_AUTORAL)
      .neq("id", excetoId)
      .gt("id", excetoId)
      .order("id")
      .limit(n);
    let linhas = (data || []) as { id: string; enunciado: string; dificuldade: string | null; imagem_url: string | null }[];
    if (linhas.length < n) {
      // dá a volta: depois da última, as primeiras do tópico
      const { data: inicio } = await supabase
        .from("questions")
        .select("id, enunciado, dificuldade, imagem_url")
        .eq("topic_id", topicoId)
        .or(FILTRO_AUTORAL)
        .neq("id", excetoId)
        .order("id")
        .limit(n - linhas.length);
      const vistos = new Set(linhas.map((l) => l.id));
      linhas = [...linhas, ...((inicio || []) as typeof linhas).filter((l) => !vistos.has(l.id))];
    }
    return linhas.map((q) => ({ id: q.id, enunciado: q.enunciado, dificuldade: q.dificuldade, temFigura: !!q.imagem_url }));
  } catch {
    return [];
  }
}

/** Pro sitemap: toda questão autoral com o que o slug precisa. */
export async function listarQuestoesParaSitemap(): Promise<{ id: string; enunciado: string; topic_id: string | null }[]> {
  try {
    const supabase = createAdminClient();
    return await lerPaginado<{ id: string; enunciado: string; topic_id: string | null }>(
      () => supabase.from("questions").select("id, enunciado, topic_id").or(FILTRO_AUTORAL),
      { ordenarPor: "id", maxPaginas: 45 },
    );
  } catch {
    return [];
  }
}
