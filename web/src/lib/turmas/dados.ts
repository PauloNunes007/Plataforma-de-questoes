import "server-only";

// Leituras das Turmas. A RLS (supabase_turmas.sql) já filtra o que o aluno
// pode ver; o service_role só entra pra UMA coisa: o progresso dos membros
// nas listas da turma, que mora em question_attempts (dono-only) — e só
// depois de conferir que quem pede é monitor daquela turma.

import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import { LOTE_IN } from "@/lib/supabase/paginado";
import type { AvisoTurma, ListaTurma, MembroTurma, ProgressoMembro, TurmaDetalhe, TurmaResumo } from "./tipos";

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

  const [{ data: membrosRaw }, { data: listasRaw }, { data: avisosRaw }] = await Promise.all([
    supabase.from("turma_membros").select("user_id, papel, entrou_em").eq("turma_id", turmaId),
    supabase
      .from("turma_listas")
      .select("id, titulo, descricao, prazo, question_ids, created_at")
      .eq("turma_id", turmaId)
      .order("created_at", { ascending: false }),
    supabase
      .from("turma_avisos")
      .select("id, texto, created_at, autor_id")
      .eq("turma_id", turmaId)
      .order("created_at", { ascending: false })
      .limit(30),
  ]);

  const membrosLinhas = (membrosRaw as { user_id: string; papel: string; entrou_em: string }[] | null) ?? [];
  const souDono = turma.dono_id === userId;
  const souMonitor = souDono || membrosLinhas.some((m) => m.user_id === userId && m.papel === "monitor");

  // perfis (profiles é público pra leitura — ranking já depende disso)
  const idsPerfis = [...new Set([turma.dono_id, ...membrosLinhas.map((m) => m.user_id)])];
  const { data: perfis } = await supabase.from("profiles").select("id, nome, username, foto_url").in("id", idsPerfis);
  const perfil = new Map(
    ((perfis as { id: string; nome: string | null; username: string | null; foto_url: string | null }[] | null) ?? []).map(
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

  const avisos: AvisoTurma[] = ((avisosRaw as { id: string; texto: string; created_at: string; autor_id: string | null }[] | null) ?? []).map(
    (a) => ({ id: a.id, texto: a.texto, createdAt: a.created_at, autorNome: a.autor_id ? nomeDe(a.autor_id) : null }),
  );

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
