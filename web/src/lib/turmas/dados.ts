import "server-only";

// Leituras das Turmas. A RLS (supabase_turmas.sql) já filtra o que o aluno
// pode ver; o service_role só entra pra UMA coisa: o progresso dos membros
// nas listas da turma, que mora em question_attempts (dono-only) — e só
// depois de conferir que quem pede é monitor daquela turma.

import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import { LOTE_IN } from "@/lib/supabase/paginado";
import { ehPro } from "@/lib/plano/plano";
import type {
  AvisoTurma,
  ComentarioTurma,
  EncontroTurma,
  ListaTurma,
  MembroTurma,
  ProgressoMembro,
  RelatorioTurma,
  TipoPost,
  TurmaDetalhe,
  TurmaResumo,
} from "./tipos";

type LinhaTurma = {
  id: string;
  dono_id: string;
  nome: string;
  descricao: string | null;
  materia_id: string | null;
  codigo: string;
  aceitando_entradas: boolean;
  arquivada: boolean;
  materias: { nome: string } | { nome: string }[] | null;
};

function nomeMateria(m: LinhaTurma["materias"]): string | null {
  return (Array.isArray(m) ? m[0]?.nome : m?.nome) ?? null;
}

export async function carregarMinhasTurmas(supabase: SupabaseClient, userId: string): Promise<TurmaResumo[]> {
  const { data: minhas } = await supabase.from("turma_membros").select("turma_id, papel").eq("user_id", userId);
  const papelPorTurma = new Map((minhas ?? []).map((m) => [m.turma_id as string, m.papel as string]));

  // A RLS devolve exatamente as turmas que sou dono ou membro.
  const { data: turmas } = await supabase
    .from("turmas")
    .select("id, dono_id, nome, descricao, materia_id, codigo, aceitando_entradas, arquivada, materias(nome)")
    .order("created_at", { ascending: false });
  const linhas = (turmas as LinhaTurma[] | null) ?? [];
  if (linhas.length === 0) return [];

  const ids = linhas.map((t) => t.id);
  const [{ data: membros }, { data: listas }] = await Promise.all([
    supabase.from("turma_membros").select("turma_id").in("turma_id", ids),
    supabase.from("turma_listas").select("turma_id").in("turma_id", ids),
  ]);
  const contar = (xs: { turma_id: string }[] | null) => {
    const c = new Map<string, number>();
    for (const x of xs ?? []) c.set(x.turma_id, (c.get(x.turma_id) ?? 0) + 1);
    return c;
  };
  const nMembros = contar(membros as { turma_id: string }[] | null);
  const nListas = contar(listas as { turma_id: string }[] | null);
  const novidades = await contarNovidades(supabase, userId, ids);

  return linhas.map((t) => {
    const souDono = t.dono_id === userId;
    return {
      id: t.id,
      nome: t.nome,
      descricao: t.descricao,
      materiaNome: nomeMateria(t.materias),
      souDono,
      souMonitor: souDono || papelPorTurma.get(t.id) === "monitor",
      membros: nMembros.get(t.id) ?? 0,
      listas: nListas.get(t.id) ?? 0,
      arquivada: t.arquivada,
      novidades: novidades.get(t.id) ?? 0,
    };
  });
}

export async function carregarTurma(
  supabase: SupabaseClient,
  userId: string,
  turmaId: string,
): Promise<TurmaDetalhe | null> {
  const { data: t } = await supabase
    .from("turmas")
    .select("id, dono_id, nome, descricao, materia_id, codigo, aceitando_entradas, arquivada, materias(nome)")
    .eq("id", turmaId)
    .maybeSingle();
  if (!t) return null;
  const turma = t as LinhaTurma;

  const [{ data: membrosRaw }, { data: listasRaw }, avisosRaw] = await Promise.all([
    supabase.from("turma_membros").select("user_id, papel, entrou_em").eq("turma_id", turmaId),
    supabase
      .from("turma_listas")
      .select("id, titulo, descricao, prazo, question_ids, created_at")
      .eq("turma_id", turmaId)
      .order("created_at", { ascending: false }),
    lerAvisos(supabase, turmaId),
  ]);
  const muralCompleto = avisosRaw.completo;
  const [comentariosRaw, encontrosRaw, vistoAntes] = await Promise.all([
    muralCompleto && avisosRaw.linhas.length
      ? supabase
          .from("turma_comentarios")
          .select("id, aviso_id, autor_id, texto, created_at")
          .in("aviso_id", avisosRaw.linhas.map((a) => a.id))
          .order("created_at", { ascending: true })
          .then((r) => (r.data as LinhaComentario[] | null) ?? [])
      : Promise.resolve([] as LinhaComentario[]),
    muralCompleto
      ? supabase
          .from("turma_encontros")
          .select("id, titulo, inicio, duracao_min, local, link")
          .eq("turma_id", turmaId)
          .gte("inicio", new Date(Date.now() - 3 * 3600_000).toISOString())
          .order("inicio", { ascending: true })
          .limit(12)
          .then((r) => (r.data as LinhaEncontro[] | null) ?? [])
      : Promise.resolve([] as LinhaEncontro[]),
    muralCompleto
      ? supabase
          .from("turma_leituras")
          .select("visto_em")
          .eq("turma_id", turmaId)
          .eq("user_id", userId)
          .maybeSingle()
          .then((r) => (r.data?.visto_em as string | undefined) ?? null)
      : Promise.resolve(null),
  ]);

  const membrosLinhas = (membrosRaw as { user_id: string; papel: string; entrou_em: string }[] | null) ?? [];
  const souDono = turma.dono_id === userId;
  const souMonitor = souDono || membrosLinhas.some((m) => m.user_id === userId && m.papel === "monitor");

  // perfis (profiles é público pra leitura — ranking já depende disso)
  const idsPerfis = [
    ...new Set([
      turma.dono_id,
      ...membrosLinhas.map((m) => m.user_id),
      ...(avisosRaw.linhas.map((a) => a.autor_id).filter(Boolean) as string[]),
      ...comentariosRaw.map((c) => c.autor_id),
    ]),
  ];
  const { data: perfis } = await supabase.from("profiles").select("id, nome, username, foto_url, plano, plano_expira_em").in("id", idsPerfis);
  const perfil = new Map(
    ((perfis as { id: string; nome: string | null; username: string | null; foto_url: string | null; plano: string | null; plano_expira_em: string | null }[] | null) ?? []).map(
      (p) => [p.id, p],
    ),
  );
  const nomeDe = (id: string) => perfil.get(id)?.nome || (perfil.get(id)?.username ? `@${perfil.get(id)?.username}` : "Aluno");

  const membros: MembroTurma[] = [
    {
      userId: turma.dono_id,
      nome: nomeDe(turma.dono_id),
      username: perfil.get(turma.dono_id)?.username ?? null,
      fotoUrl: perfil.get(turma.dono_id)?.foto_url ?? null,
      papel: "dono",
      entrouEm: null,
    },
    ...membrosLinhas
      .filter((m) => m.user_id !== turma.dono_id)
      .map((m) => ({
        userId: m.user_id,
        nome: nomeDe(m.user_id),
        username: perfil.get(m.user_id)?.username ?? null,
        fotoUrl: perfil.get(m.user_id)?.foto_url ?? null,
        papel: (m.papel === "monitor" ? "monitor" : "aluno") as MembroTurma["papel"],
        entrouEm: m.entrou_em,
      }))
      .sort((a, b) => (a.papel === b.papel ? a.nome.localeCompare(b.nome) : a.papel === "monitor" ? -1 : 1)),
  ];

  const listasLinhas =
    (listasRaw as { id: string; titulo: string; descricao: string | null; prazo: string | null; question_ids: string[]; created_at: string }[] | null) ?? [];

  // Meu progresso: envios meus → minhas missões → minhas tentativas (tudo RLS dono).
  const meus = new Map<string, ListaTurma["meu"]>();
  if (listasLinhas.length > 0) {
    const { data: envios } = await supabase
      .from("turma_lista_envios")
      .select("lista_id, mission_id")
      .eq("user_id", userId)
      .in("lista_id", listasLinhas.map((l) => l.id));
    const enviosLinhas = (envios as { lista_id: string; mission_id: string | null }[] | null) ?? [];
    const missoes = enviosLinhas.map((e) => e.mission_id).filter(Boolean) as string[];
    const [contagem, concl] = await Promise.all([
      contarTentativas(supabase, missoes),
      missoes.length
        ? supabase.from("missions").select("id, concluida").in("id", missoes)
        : Promise.resolve({ data: [] as { id: string; concluida: boolean }[] }),
    ]);
    const concluida = new Map(((concl.data as { id: string; concluida: boolean }[] | null) ?? []).map((m) => [m.id, m.concluida]));
    for (const e of enviosLinhas) {
      const c = e.mission_id ? contagem.get(e.mission_id) : undefined;
      meus.set(e.lista_id, {
        missaoId: e.mission_id,
        respondidas: c?.n ?? 0,
        acertos: c?.a ?? 0,
        concluida: e.mission_id ? !!concluida.get(e.mission_id) : false,
      });
    }
  }

  const progressoPorLista = souMonitor && listasLinhas.length > 0 ? await progressoDaTurma(listasLinhas.map((l) => l.id)) : null;

  const listas: ListaTurma[] = listasLinhas.map((l) => ({
    id: l.id,
    titulo: l.titulo,
    descricao: l.descricao,
    prazo: l.prazo,
    totalQuestoes: l.question_ids?.length ?? 0,
    createdAt: l.created_at,
    meu: meus.get(l.id) ?? null,
    progresso: progressoPorLista ? (progressoPorLista.get(l.id) ?? []) : null,
  }));

  const monitores = new Set([turma.dono_id, ...membrosLinhas.filter((m) => m.papel === "monitor").map((m) => m.user_id)]);
  const comentariosPor = new Map<string, ComentarioTurma[]>();
  for (const c of comentariosRaw) {
    const arr = comentariosPor.get(c.aviso_id) ?? [];
    arr.push({
      id: c.id,
      texto: c.texto,
      createdAt: c.created_at,
      autorId: c.autor_id,
      autorNome: nomeDe(c.autor_id),
      autorFoto: perfil.get(c.autor_id)?.foto_url ?? null,
      autorMonitor: monitores.has(c.autor_id),
    });
    comentariosPor.set(c.aviso_id, arr);
  }
  const avisos: AvisoTurma[] = avisosRaw.linhas
    .map((a) => ({
      id: a.id,
      texto: a.texto,
      createdAt: a.created_at,
      autorId: a.autor_id,
      autorNome: a.autor_id ? nomeDe(a.autor_id) : null,
      autorFoto: a.autor_id ? (perfil.get(a.autor_id)?.foto_url ?? null) : null,
      autorMonitor: !!a.autor_id && monitores.has(a.autor_id),
      tipo: (a.tipo ?? "aviso") as TipoPost,
      fixado: !!a.fixado,
      link: a.link ?? null,
      comentarios: comentariosPor.get(a.id) ?? [],
      novo: !!vistoAntes && a.autor_id !== userId && a.created_at > vistoAntes,
    }))
    .sort((x, y) => Number(y.fixado) - Number(x.fixado) || y.createdAt.localeCompare(x.createdAt));

  const encontros: EncontroTurma[] = encontrosRaw.map((e) => ({
    id: e.id,
    titulo: e.titulo,
    inicio: e.inicio,
    duracaoMin: e.duracao_min,
    local: e.local,
    link: e.link,
  }));

  const monitorPro = ehPro(perfil.get(userId) ?? null);
  const relatorio =
    souMonitor && progressoPorLista
      ? await montarRelatorio(
          membros.filter((m) => m.papel === "aluno"),
          progressoPorLista,
          monitorPro ? listasLinhas.map((l) => l.id) : null,
        )
      : null;

  return {
    id: turma.id,
    nome: turma.nome,
    descricao: turma.descricao,
    materiaId: turma.materia_id,
    materiaNome: nomeMateria(turma.materias),
    codigo: souMonitor ? turma.codigo : null,
    aceitandoEntradas: turma.aceitando_entradas,
    souMonitor,
    souDono,
    membros,
    listas,
    avisos,
    encontros,
    relatorio,
    vistoAntes,
    muralCompleto,
  };
}

async function contarTentativas(supabase: SupabaseClient, missionIds: string[]): Promise<Map<string, { n: number; a: number }>> {
  const r = new Map<string, { n: number; a: number }>();
  for (let i = 0; i < missionIds.length; i += LOTE_IN) {
    const { data } = await supabase
      .from("question_attempts")
      .select("mission_id, question_id, correta")
      .in("mission_id", missionIds.slice(i, i + LOTE_IN));
    // Uma questão conta uma vez por missão (a última resposta vale).
    const ultima = new Map<string, boolean>();
    for (const t of (data as { mission_id: string; question_id: string; correta: boolean }[] | null) ?? []) {
      ultima.set(`${t.mission_id}|${t.question_id}`, !!t.correta);
    }
    for (const [k, correta] of ultima) {
      const m = k.split("|")[0];
      const x = r.get(m) ?? { n: 0, a: 0 };
      x.n++;
      if (correta) x.a++;
      r.set(m, x);
    }
  }
  return r;
}

/** Progresso de TODOS os membros nas listas — só chamado com souMonitor. */
async function progressoDaTurma(listaIds: string[]): Promise<Map<string, ProgressoMembro[]>> {
  const r = new Map<string, ProgressoMembro[]>();
  let admin: SupabaseClient;
  try {
    admin = createAdminClient();
  } catch {
    return r;
  }
  const { data: envios } = await admin
    .from("turma_lista_envios")
    .select("lista_id, user_id, mission_id")
    .in("lista_id", listaIds);
  const linhas = (envios as { lista_id: string; user_id: string; mission_id: string | null }[] | null) ?? [];
  const missoes = linhas.map((e) => e.mission_id).filter(Boolean) as string[];
  const [contagem, { data: concl }] = await Promise.all([
    contarTentativas(admin, missoes),
    missoes.length ? admin.from("missions").select("id, concluida").in("id", missoes) : Promise.resolve({ data: [] }),
  ]);
  const concluida = new Map(((concl as { id: string; concluida: boolean }[] | null) ?? []).map((m) => [m.id, m.concluida]));
  for (const e of linhas) {
    const c = e.mission_id ? contagem.get(e.mission_id) : undefined;
    const arr = r.get(e.lista_id) ?? [];
    arr.push({
      userId: e.user_id,
      respondidas: c?.n ?? 0,
      acertos: c?.a ?? 0,
      concluida: e.mission_id ? !!concluida.get(e.mission_id) : false,
    });
    r.set(e.lista_id, arr);
  }
  return r;
}

// ── Mural v2 / relatório ───────────────────────────────────────────────────

type LinhaAviso = {
  id: string;
  texto: string;
  created_at: string;
  autor_id: string | null;
  tipo?: string | null;
  fixado?: boolean | null;
  link?: string | null;
};
type LinhaComentario = { id: string; aviso_id: string; autor_id: string; texto: string; created_at: string };
type LinhaEncontro = { id: string; titulo: string; inicio: string; duracao_min: number; local: string | null; link: string | null };

/** Lê o mural com as colunas de supabase_turmas_v2.sql; sem a migração, o básico. */
async function lerAvisos(supabase: SupabaseClient, turmaId: string): Promise<{ linhas: LinhaAviso[]; completo: boolean }> {

  const completo = await supabase
    .from("turma_avisos")
    .select("id, texto, created_at, autor_id, tipo, fixado, link")
    .eq("turma_id", turmaId)
    .order("created_at", { ascending: false })
    .limit(40);
  if (!completo.error) return { linhas: (completo.data as LinhaAviso[] | null) ?? [], completo: true };
  const simples = await supabase
    .from("turma_avisos")
    .select("id, texto, created_at, autor_id")
    .eq("turma_id", turmaId)
    .order("created_at", { ascending: false })
    .limit(40);
  return { linhas: (simples.data as LinhaAviso[] | null) ?? [], completo: false };
}

/** Posts/listas/encontros de outras pessoas criados depois da minha última visita. */
async function contarNovidades(supabase: SupabaseClient, userId: string, turmaIds: string[]): Promise<Map<string, number>> {
  const r = new Map<string, number>();
  if (turmaIds.length === 0) return r;
  const { data: leituras, error } = await supabase
    .from("turma_leituras")
    .select("turma_id, visto_em")
    .eq("user_id", userId)
    .in("turma_id", turmaIds);
  if (error) return r; // migração v2 não rodou
  const visto = new Map(((leituras as { turma_id: string; visto_em: string }[] | null) ?? []).map((l) => [l.turma_id, l.visto_em]));
  // Nunca abriu a turma: conta a partir de 14 dias atrás, não desde sempre.
  const piso = new Date(Date.now() - 14 * 86400_000).toISOString();
  const desde = turmaIds.map((id) => visto.get(id) ?? piso).sort()[0];
  const [{ data: avisos }, { data: listas }] = await Promise.all([
    supabase.from("turma_avisos").select("turma_id, created_at, autor_id").in("turma_id", turmaIds).gt("created_at", desde),
    supabase.from("turma_listas").select("turma_id, created_at, criado_por").in("turma_id", turmaIds).gt("created_at", desde),
  ]);
  const somar = (linhas: { turma_id: string; created_at: string; autor: string | null }[]) => {
    for (const l of linhas) {
      if (l.autor === userId) continue;
      if (l.created_at <= (visto.get(l.turma_id) ?? piso)) continue;
      r.set(l.turma_id, (r.get(l.turma_id) ?? 0) + 1);
    }
  };
  somar(((avisos as { turma_id: string; created_at: string; autor_id: string | null }[] | null) ?? []).map((a) => ({ ...a, autor: a.autor_id })));
  somar(((listas as { turma_id: string; created_at: string; criado_por: string | null }[] | null) ?? []).map((a) => ({ ...a, autor: a.criado_por })));
  return r;
}

/** Relatório do monitor: por aluno (sempre) e por assunto (só monitor Pro). */
async function montarRelatorio(
  alunos: MembroTurma[],
  progresso: Map<string, ProgressoMembro[]>,
  listaIdsParaTopicos: string[] | null,
): Promise<RelatorioTurma> {
  const porAluno = new Map(
    alunos.map((a) => [a.userId, { userId: a.userId, nome: a.nome, listasAbertas: 0, listasConcluidas: 0, respondidas: 0, acertos: 0 }]),
  );
  for (const arr of progresso.values()) {
    for (const p of arr) {
      const a = porAluno.get(p.userId);
      if (!a) continue;
      a.listasAbertas++;
      if (p.concluida) a.listasConcluidas++;
      a.respondidas += p.respondidas;
      a.acertos += p.acertos;
    }
  }

  let topicos: RelatorioTurma["topicos"] = null;
  if (listaIdsParaTopicos && listaIdsParaTopicos.length > 0) {
    try {
      const admin = createAdminClient();
      const { data: envios } = await admin
        .from("turma_lista_envios")
        .select("mission_id")
        .in("lista_id", listaIdsParaTopicos.slice(0, LOTE_IN));
      const missoes = ((envios as { mission_id: string | null }[] | null) ?? []).map((e) => e.mission_id).filter(Boolean) as string[];
      const tentativas: { question_id: string; correta: boolean }[] = [];
      for (let i = 0; i < missoes.length; i += LOTE_IN) {
        const { data } = await admin
          .from("question_attempts")
          .select("question_id, correta")
          .in("mission_id", missoes.slice(i, i + LOTE_IN));
        tentativas.push(...((data as { question_id: string; correta: boolean }[] | null) ?? []));
      }
      const qids = [...new Set(tentativas.map((t) => t.question_id))];
      const topicoDe = new Map<string, { id: string; nome: string }>();
      for (let i = 0; i < qids.length; i += LOTE_IN) {
        const { data } = await admin
          .from("questions")
          .select("id, topicos(id, nome)")
          .in("id", qids.slice(i, i + LOTE_IN));
        for (const q of (data as { id: string; topicos: { id: string; nome: string } | { id: string; nome: string }[] | null }[] | null) ?? []) {
          const t = Array.isArray(q.topicos) ? q.topicos[0] : q.topicos;
          if (t) topicoDe.set(q.id, t);
        }
      }
      const agg = new Map<string, { topicoId: string; nome: string; respondidas: number; acertos: number }>();
      for (const t of tentativas) {
        const tp = topicoDe.get(t.question_id);
        if (!tp) continue;
        const x = agg.get(tp.id) ?? { topicoId: tp.id, nome: tp.nome, respondidas: 0, acertos: 0 };
        x.respondidas++;
        if (t.correta) x.acertos++;
        agg.set(tp.id, x);
      }
      topicos = [...agg.values()].sort((a, b) => a.acertos / a.respondidas - b.acertos / b.respondidas);
    } catch (e) {
      console.error("[turmas] relatório por assunto:", e);
      topicos = [];
    }
  }
  return { alunos: [...porAluno.values()].sort((a, b) => b.respondidas - a.respondidas), topicos };
}