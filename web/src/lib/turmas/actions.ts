"use server";

// Escritas das Turmas. Toda action confere sessão e papel no servidor; a RLS
// de supabase_turmas.sql é a segunda trava. O service_role só entra onde a
// RLS não alcança de propósito: entrar pelo código (senão bastaria saber o id
// de uma turma), gravar o envio aluno→missão e a lista da IA.

import { revalidatePath } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { criarListaPorIds } from "@/lib/questly/criar-lista";
import { sortearPorBlocos } from "@/lib/listas/montar";
import { ehPro } from "@/lib/plano/plano";
import { notificarTurma } from "./notificar";
import {
  MAX_MEMBROS_TURMA,
  MAX_TURMAS_FREE,
  MAX_TURMAS_POR_DONO,
  gerarCodigoTurma,
  normalizarCodigoTurma,
  type ConviteTurma,
  type ResultadoTurma,
  type TipoPost,
} from "./tipos";

const UUID = /^[0-9a-f-]{36}$/i;

async function sessao() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}

async function souMonitor(supabase: SupabaseClient, turmaId: string): Promise<boolean> {
  if (!UUID.test(turmaId)) return false;
  const { data } = await supabase.rpc("questly_eh_monitor_turma", { t: turmaId });
  return data === true;
}

async function souDono(supabase: SupabaseClient, userId: string, turmaId: string): Promise<boolean> {
  if (!UUID.test(turmaId)) return false;
  const { data } = await supabase.from("turmas").select("dono_id").eq("id", turmaId).maybeSingle();
  return data?.dono_id === userId;
}

function texto(v: unknown, max: number): string {
  return String(v ?? "").trim().slice(0, max);
}

// ── Turma ──────────────────────────────────────────────────────────────────

export async function criarTurmaAction(input: {
  nome: string;
  descricao?: string;
  materiaId?: string | null;
  instituicao?: string;
}): Promise<ResultadoTurma> {
  const { supabase, user } = await sessao();
  if (!user) return { ok: false, erro: "Sua sessão expirou. Entre de novo." };

  const nome = texto(input.nome, 80);
  if (nome.length < 2) return { ok: false, erro: "Dê um nome à turma." };

  const { count } = await supabase
    .from("turmas")
    .select("id", { count: "exact", head: true })
    .eq("dono_id", user.id)
    .eq("arquivada", false);
  const { data: perfil } = await supabase
    .from("profiles")
    .select("plano, plano_expira_em")
    .eq("id", user.id)
    .maybeSingle();
  const pro = ehPro(perfil as Parameters<typeof ehPro>[0]);
  const teto = pro ? MAX_TURMAS_POR_DONO : MAX_TURMAS_FREE;
  if ((count ?? 0) >= teto) {
    return {
      ok: false,
      erro: pro
        ? `Você já tem ${teto} turmas ativas. Arquive uma antes de criar outra.`
        : `No plano grátis dá pra ter ${teto} turmas ativas. Com o Pro você monta até ${MAX_TURMAS_POR_DONO}.`,
    };
  }

  const materiaId = input.materiaId && UUID.test(input.materiaId) ? input.materiaId : null;

  // O código é único no banco; numa colisão rara, tenta de novo.
  // O id nasce aqui, não num RETURNING: a leitura de `turmas` passa por
  // questly_eh_membro_turma, que não enxerga a linha que o próprio INSERT
  // acabou de criar — o RETURNING caía na RLS e a turma "não era criada".
  for (let tentativa = 0; tentativa < 4; tentativa++) {
    const id = crypto.randomUUID();
    const { error } = await supabase
      .from("turmas")
      .insert({
        id,
        dono_id: user.id,
        nome,
        descricao: texto(input.descricao, 600) || null,
        materia_id: materiaId,
        instituicao: texto(input.instituicao, 80) || null,
        codigo: gerarCodigoTurma(),
      });
    if (!error) {
      revalidatePath("/turmas");
      return { ok: true, id };
    }
    if (error?.code !== "23505") {
      console.error("[turmas] criar:", error);
      return { ok: false, erro: "Não foi possível criar a turma agora." };
    }
  }
  return { ok: false, erro: "Não foi possível criar a turma agora." };
}

export async function atualizarTurmaAction(input: {
  turmaId: string;
  nome?: string;
  descricao?: string;
  aceitandoEntradas?: boolean;
}): Promise<ResultadoTurma> {
  const { supabase, user } = await sessao();
  if (!user) return { ok: false, erro: "Sua sessão expirou." };
  if (!(await souDono(supabase, user.id, input.turmaId))) return { ok: false, erro: "Só quem criou a turma pode editá-la." };

  const patch: Record<string, unknown> = {};
  if (input.nome !== undefined) {
    const nome = texto(input.nome, 80);
    if (nome.length < 2) return { ok: false, erro: "Nome muito curto." };
    patch.nome = nome;
  }
  if (input.descricao !== undefined) patch.descricao = texto(input.descricao, 600) || null;
  if (input.aceitandoEntradas !== undefined) patch.aceitando_entradas = !!input.aceitandoEntradas;

  const { error } = await supabase.from("turmas").update(patch).eq("id", input.turmaId);
  if (error) return { ok: false, erro: "Não foi possível salvar." };
  revalidatePath(`/turmas/${input.turmaId}`);
  return { ok: true };
}

export async function novoCodigoTurmaAction(turmaId: string): Promise<{ ok: true; codigo: string } | { ok: false; erro: string }> {
  const { supabase, user } = await sessao();
  if (!user) return { ok: false, erro: "Sua sessão expirou." };
  if (!(await souDono(supabase, user.id, turmaId))) return { ok: false, erro: "Só quem criou a turma pode trocar o código." };
  for (let i = 0; i < 4; i++) {
    const codigo = gerarCodigoTurma();
    const { error } = await supabase.from("turmas").update({ codigo }).eq("id", turmaId);
    if (!error) return { ok: true, codigo };
    if (error.code !== "23505") break;
  }
  return { ok: false, erro: "Não foi possível gerar outro código." };
}

export async function excluirTurmaAction(turmaId: string): Promise<ResultadoTurma> {
  const { supabase, user } = await sessao();
  if (!user) return { ok: false, erro: "Sua sessão expirou." };
  if (!(await souDono(supabase, user.id, turmaId))) return { ok: false, erro: "Só quem criou a turma pode apagá-la." };
  const { error } = await supabase.from("turmas").delete().eq("id", turmaId);
  if (error) return { ok: false, erro: "Não foi possível apagar a turma." };
  revalidatePath("/turmas");
  return { ok: true };
}

// ── Entrar / membros ───────────────────────────────────────────────────────

export async function consultarConviteTurmaAction(codigoBruto: string): Promise<ConviteTurma> {
  const codigo = normalizarCodigoTurma(codigoBruto);
  if (codigo.length < 6) return { estado: "invalido" };
  const { user } = await sessao();
  let admin: SupabaseClient;
  try {
    admin = createAdminClient();
  } catch {
    return { estado: "invalido" };
  }
  const { data: t } = await admin
    .from("turmas")
    .select("id, nome, descricao, dono_id, aceitando_entradas, arquivada")
    .eq("codigo", codigo)
    .maybeSingle();
  if (!t) return { estado: "invalido" };
  if (!t.aceitando_entradas || t.arquivada) return { estado: "fechado" };

  const [{ data: dono }, { count }, souMembro] = await Promise.all([
    admin.from("profiles").select("nome, username").eq("id", t.dono_id).maybeSingle(),
    admin.from("turma_membros").select("user_id", { count: "exact", head: true }).eq("turma_id", t.id),
    user
      ? admin.from("turma_membros").select("user_id").eq("turma_id", t.id).eq("user_id", user.id).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);
  return {
    estado: "valido",
    nome: t.nome,
    descricao: t.descricao,
    monitorNome: dono?.nome || (dono?.username ? `@${dono.username}` : "Monitor"),
    membros: count ?? 0,
    jaSouMembro: !!souMembro.data || t.dono_id === user?.id,
  };
}

export async function entrarTurmaAction(codigoBruto: string): Promise<ResultadoTurma> {
  const { user } = await sessao();
  if (!user) return { ok: false, erro: "Entre na sua conta para participar da turma." };
  const codigo = normalizarCodigoTurma(codigoBruto);
  if (codigo.length < 6) return { ok: false, erro: "Código inválido." };

  const admin = createAdminClient();
  const { data: t } = await admin
    .from("turmas")
    .select("id, dono_id, aceitando_entradas, arquivada")
    .eq("codigo", codigo)
    .maybeSingle();
  if (!t) return { ok: false, erro: "Não encontramos uma turma com esse código." };
  if (t.dono_id === user.id) return { ok: true, id: t.id };
  if (!t.aceitando_entradas || t.arquivada) return { ok: false, erro: "Esta turma não está aceitando novos alunos." };

  const { count } = await admin.from("turma_membros").select("user_id", { count: "exact", head: true }).eq("turma_id", t.id);
  if ((count ?? 0) >= MAX_MEMBROS_TURMA) return { ok: false, erro: "Esta turma está cheia." };

  const { error } = await admin.from("turma_membros").insert({ turma_id: t.id, user_id: user.id, papel: "aluno" });
  if (error && error.code !== "23505") {
    console.error("[turmas] entrar:", error);
    return { ok: false, erro: "Não foi possível entrar na turma agora." };
  }
  revalidatePath("/turmas");
  return { ok: true, id: t.id };
}

export async function adicionarAlunoTurmaAction(turmaId: string, usernameBruto: string): Promise<ResultadoTurma> {
  const { supabase, user } = await sessao();
  if (!user) return { ok: false, erro: "Sua sessão expirou." };
  if (!(await souMonitor(supabase, turmaId))) return { ok: false, erro: "Só monitores podem adicionar alunos." };

  const username = String(usernameBruto ?? "").trim().replace(/^@/, "").toLowerCase();
  if (!/^[a-z0-9][a-z0-9_.]{2,19}$/.test(username)) return { ok: false, erro: "Digite um @ válido." };

  const { data: alvo } = await supabase.from("profiles").select("id").ilike("username", username).maybeSingle();
  if (!alvo) return { ok: false, erro: `Ninguém com o @${username} no Expectrum.` };

  const { count } = await supabase.from("turma_membros").select("user_id", { count: "exact", head: true }).eq("turma_id", turmaId);
  if ((count ?? 0) >= MAX_MEMBROS_TURMA) return { ok: false, erro: "A turma está cheia." };

  const { error } = await supabase.from("turma_membros").insert({ turma_id: turmaId, user_id: alvo.id, papel: "aluno" });
  if (error?.code === "23505") return { ok: false, erro: "Esse aluno já está na turma." };
  if (error) return { ok: false, erro: "Não foi possível adicionar." };
  revalidatePath(`/turmas/${turmaId}`);
  return { ok: true };
}

export async function removerMembroTurmaAction(turmaId: string, userId: string): Promise<ResultadoTurma> {
  const { supabase, user } = await sessao();
  if (!user) return { ok: false, erro: "Sua sessão expirou." };
  if (!UUID.test(userId)) return { ok: false, erro: "Aluno inválido." };
  const ehProprio = userId === user.id;
  if (!ehProprio && !(await souMonitor(supabase, turmaId))) return { ok: false, erro: "Só monitores podem remover alunos." };
  // Monitor (não dono) não remove outro monitor — só o dono.
  if (!ehProprio && !(await souDono(supabase, user.id, turmaId))) {
    const { data: alvo } = await supabase.from("turma_membros").select("papel").eq("turma_id", turmaId).eq("user_id", userId).maybeSingle();
    if (alvo?.papel === "monitor") return { ok: false, erro: "Só quem criou a turma remove monitores." };
  }
  const { error } = await supabase.from("turma_membros").delete().eq("turma_id", turmaId).eq("user_id", userId);
  if (error) return { ok: false, erro: "Não foi possível remover." };
  revalidatePath(`/turmas/${turmaId}`);
  revalidatePath("/turmas");
  return { ok: true };
}

export async function definirPapelMembroAction(turmaId: string, userId: string, papel: "monitor" | "aluno"): Promise<ResultadoTurma> {
  const { supabase, user } = await sessao();
  if (!user) return { ok: false, erro: "Sua sessão expirou." };
  if (!(await souDono(supabase, user.id, turmaId))) return { ok: false, erro: "Só quem criou a turma define monitores." };
  if (!UUID.test(userId)) return { ok: false, erro: "Aluno inválido." };
  // RLS não deixa promover (insert só como aluno): vai pelo service_role,
  // depois da checagem de dono acima.
  const { error } = await createAdminClient()
    .from("turma_membros")
    .update({ papel: papel === "monitor" ? "monitor" : "aluno" })
    .eq("turma_id", turmaId)
    .eq("user_id", userId);
  if (error) return { ok: false, erro: "Não foi possível mudar o papel." };
  revalidatePath(`/turmas/${turmaId}`);
  return { ok: true };
}

// ── Listas ─────────────────────────────────────────────────────────────────

/** Lista por blocos: cada bloco é sorteado exatamente (lib/listas/montar.ts). */
export async function criarListaTurmaAction(input: {
  turmaId: string;
  materiaId: string;
  blocos: unknown;
  titulo: string;
  descricao?: string;
  prazo?: string | null;
}): Promise<{ ok: true; id: string; total: number; faltas: number } | { ok: false; erro: string }> {
  const { supabase, user } = await sessao();
  if (!user) return { ok: false, erro: "Sua sessão expirou." };
  if (!(await souMonitor(supabase, input.turmaId))) return { ok: false, erro: "Só monitores criam listas." };

  const titulo = texto(input.titulo, 120);
  if (titulo.length < 2) return { ok: false, erro: "Dê um título à lista." };
  if (!UUID.test(input.materiaId)) return { ok: false, erro: "Escolha a disciplina." };
  const prazo = input.prazo && /^\d{4}-\d{2}-\d{2}$/.test(input.prazo) ? input.prazo : null;

  const { ids, faltas } = await sortearPorBlocos(supabase, input.materiaId, input.blocos);
  if (ids.length === 0) return { ok: false, erro: "Não há questões no banco com esses blocos." };

  const listaId = crypto.randomUUID();
  const { error } = await supabase.from("turma_listas").insert({
    id: listaId,
    turma_id: input.turmaId,
    titulo,
    descricao: texto(input.descricao, 1000) || null,
    question_ids: ids,
    prazo,
    criado_por: user.id,
  });
  if (error) {
    console.error("[turmas] criar lista:", error);
    return { ok: false, erro: "Não foi possível criar a lista." };
  }
  await notificarTurma(input.turmaId, user.id, {
    titulo: `Nova lista: ${titulo}`,
    corpo: `${ids.length} questões${prazo ? ` · prazo ${prazo.split("-").reverse().slice(0, 2).join("/")}` : ""}`,
  });
  revalidatePath(`/turmas/${input.turmaId}`);
  return { ok: true, id: listaId, total: ids.length, faltas: faltas.length };
}
export async function excluirListaTurmaAction(turmaId: string, listaId: string): Promise<ResultadoTurma> {
  const { supabase, user } = await sessao();
  if (!user) return { ok: false, erro: "Sua sessão expirou." };
  if (!(await souMonitor(supabase, turmaId))) return { ok: false, erro: "Só monitores apagam listas." };
  const { error } = await supabase.from("turma_listas").delete().eq("id", listaId).eq("turma_id", turmaId);
  if (error) return { ok: false, erro: "Não foi possível apagar a lista." };
  revalidatePath(`/turmas/${turmaId}`);
  return { ok: true };
}

/** O aluno abre a lista: cria (uma vez) a missão dele com as mesmas questões. */
export async function resolverListaTurmaAction(listaId: string): Promise<{ ok: true; missaoId: string } | { ok: false; erro: string }> {
  const { supabase, user } = await sessao();
  if (!user) return { ok: false, erro: "Sua sessão expirou." };
  if (!UUID.test(listaId)) return { ok: false, erro: "Lista inválida." };

  // RLS: só membro enxerga a lista.
  const { data: lista } = await supabase.from("turma_listas").select("id, question_ids").eq("id", listaId).maybeSingle();
  if (!lista) return { ok: false, erro: "Lista não encontrada." };

  const { data: envio } = await supabase
    .from("turma_lista_envios")
    .select("mission_id")
    .eq("lista_id", listaId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (envio?.mission_id) return { ok: true, missaoId: envio.mission_id as string };

  const { missaoId } = await criarListaPorIds(supabase, user.id, (lista.question_ids as string[]) ?? []);
  if (!missaoId) return { ok: false, erro: "Não foi possível abrir a lista agora." };

  const { error } = await createAdminClient()
    .from("turma_lista_envios")
    .upsert({ lista_id: listaId, user_id: user.id, mission_id: missaoId }, { onConflict: "lista_id,user_id" });
  if (error) console.error("[turmas] envio:", error);
  return { ok: true, missaoId };
}

// ── Mural ──────────────────────────────────────────────────────────────────

const ROTULO_TIPO: Record<TipoPost, string> = { aviso: "Aviso", material: "Material", duvida: "Dúvida" };

function linkValido(bruto: unknown): string | null {
  const s = String(bruto ?? "").trim();
  if (!s) return null;
  try {
    const u = new URL(s);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString().slice(0, 500) : null;
  } catch {
    return null;
  }
}

/** Monitor publica aviso/material; aluno só pergunta (dúvida). */
export async function publicarPostTurmaAction(input: {
  turmaId: string;
  texto: string;
  tipo: TipoPost;
  link?: string;
  fixado?: boolean;
}): Promise<ResultadoTurma> {
  const { supabase, user } = await sessao();
  if (!user) return { ok: false, erro: "Sua sessão expirou." };
  if (!UUID.test(input.turmaId)) return { ok: false, erro: "Turma inválida." };
  const monitor = await souMonitor(supabase, input.turmaId);
  const tipo: TipoPost = monitor ? (["aviso", "material", "duvida"].includes(input.tipo) ? input.tipo : "aviso") : "duvida";
  const t = texto(input.texto, 2000);
  if (!t) return { ok: false, erro: "Escreva alguma coisa." };
  const link = linkValido(input.link);
  if (input.link && !link) return { ok: false, erro: "O link precisa começar com https://" };

  const { error } = await supabase.from("turma_avisos").insert({
    turma_id: input.turmaId,
    texto: t,
    autor_id: user.id,
    tipo,
    link,
    fixado: monitor && !!input.fixado,
  });
  if (error) {
    // Sem supabase_turmas_v2.sql as colunas novas não existem: publica o básico.
    if (error.code === "42703" && monitor) {
      const r = await supabase.from("turma_avisos").insert({ turma_id: input.turmaId, texto: t, autor_id: user.id });
      if (r.error) return { ok: false, erro: "Não foi possível publicar." };
    } else {
      console.error("[turmas] post:", error);
      return { ok: false, erro: monitor ? "Não foi possível publicar." : "Não foi possível enviar sua dúvida." };
    }
  }
  if (tipo !== "duvida") {
    await notificarTurma(input.turmaId, user.id, { titulo: ROTULO_TIPO[tipo], corpo: t.slice(0, 140) });
  } else {
    await notificarTurma(input.turmaId, user.id, { titulo: "Nova dúvida na turma", corpo: t.slice(0, 140) }, { soMonitores: true });
  }
  revalidatePath(`/turmas/${input.turmaId}`);
  return { ok: true };
}

export async function fixarPostTurmaAction(turmaId: string, avisoId: string, fixado: boolean): Promise<ResultadoTurma> {
  const { supabase, user } = await sessao();
  if (!user) return { ok: false, erro: "Sua sessão expirou." };
  if (!(await souMonitor(supabase, turmaId))) return { ok: false, erro: "Só monitores fixam posts." };
  // Fixar o post de um aluno (dúvida) passa pelo service_role: a policy de
  // update é do monitor, mas a linha pode ter outro autor.
  const { error } = await createAdminClient()
    .from("turma_avisos")
    .update({ fixado: !!fixado })
    .eq("id", avisoId)
    .eq("turma_id", turmaId);
  if (error) return { ok: false, erro: "Não foi possível fixar." };
  revalidatePath(`/turmas/${turmaId}`);
  return { ok: true };
}

export async function excluirAvisoTurmaAction(turmaId: string, avisoId: string): Promise<ResultadoTurma> {
  const { supabase, user } = await sessao();
  if (!user) return { ok: false, erro: "Sua sessão expirou." };
  if (!UUID.test(avisoId)) return { ok: false, erro: "Post inválido." };
  // Autor apaga o próprio (policy); monitor apaga qualquer um.
  const { data: post } = await supabase.from("turma_avisos").select("autor_id").eq("id", avisoId).maybeSingle();
  const proprio = post?.autor_id === user.id;
  if (!proprio && !(await souMonitor(supabase, turmaId))) return { ok: false, erro: "Você não pode apagar este post." };
  const { error } = await supabase.from("turma_avisos").delete().eq("id", avisoId).eq("turma_id", turmaId);
  if (error) return { ok: false, erro: "Não foi possível apagar." };
  revalidatePath(`/turmas/${turmaId}`);
  return { ok: true };
}

export async function comentarPostTurmaAction(turmaId: string, avisoId: string, textoBruto: string): Promise<ResultadoTurma> {
  const { supabase, user } = await sessao();
  if (!user) return { ok: false, erro: "Sua sessão expirou." };
  if (!UUID.test(turmaId) || !UUID.test(avisoId)) return { ok: false, erro: "Post inválido." };
  const t = texto(textoBruto, 1500);
  if (!t) return { ok: false, erro: "Escreva o comentário." };
  const { error } = await supabase
    .from("turma_comentarios")
    .insert({ aviso_id: avisoId, turma_id: turmaId, autor_id: user.id, texto: t });
  if (error) {
    console.error("[turmas] comentar:", error);
    return { ok: false, erro: "Não foi possível comentar." };
  }
  // Avisa o autor do post (se não for eu) — é a resposta que ele esperava.
  const { data: post } = await supabase.from("turma_avisos").select("autor_id, tipo").eq("id", avisoId).maybeSingle();
  if (post?.autor_id && post.autor_id !== user.id) {
    await notificarTurma(
      turmaId,
      user.id,
      { titulo: post.tipo === "duvida" ? "Responderam sua dúvida" : "Novo comentário", corpo: t.slice(0, 140) },
      { soUsuarios: [post.autor_id as string] },
    );
  }
  revalidatePath(`/turmas/${turmaId}`);
  return { ok: true };
}

export async function excluirComentarioTurmaAction(turmaId: string, comentarioId: string): Promise<ResultadoTurma> {
  const { supabase, user } = await sessao();
  if (!user) return { ok: false, erro: "Sua sessão expirou." };
  // RLS: autor ou monitor.
  const { error } = await supabase.from("turma_comentarios").delete().eq("id", comentarioId).eq("turma_id", turmaId);
  if (error) return { ok: false, erro: "Não foi possível apagar." };
  revalidatePath(`/turmas/${turmaId}`);
  return { ok: true };
}

// ── Encontros (agenda de monitoria) ────────────────────────────────────────

export async function criarEncontroTurmaAction(input: {
  turmaId: string;
  titulo: string;
  inicio: string; // ISO com fuso (vem do datetime-local convertido no cliente)
  duracaoMin: number;
  local?: string;
  link?: string;
}): Promise<ResultadoTurma> {
  const { supabase, user } = await sessao();
  if (!user) return { ok: false, erro: "Sua sessão expirou." };
  if (!(await souMonitor(supabase, input.turmaId))) return { ok: false, erro: "Só monitores marcam encontros." };
  const titulo = texto(input.titulo, 120);
  if (titulo.length < 2) return { ok: false, erro: "Dê um nome ao encontro." };
  const inicio = new Date(input.inicio);
  if (Number.isNaN(inicio.getTime())) return { ok: false, erro: "Escolha dia e hora." };
  const link = linkValido(input.link);
  if (input.link && !link) return { ok: false, erro: "O link precisa começar com https://" };
  const duracao = Math.max(15, Math.min(600, Math.round(Number(input.duracaoMin) || 120)));

  const { error } = await supabase.from("turma_encontros").insert({
    turma_id: input.turmaId,
    titulo,
    inicio: inicio.toISOString(),
    duracao_min: duracao,
    local: texto(input.local, 160) || null,
    link,
    criado_por: user.id,
  });
  if (error) {
    console.error("[turmas] encontro:", error);
    return { ok: false, erro: error.code === "42P01" ? "Rode a migração supabase_turmas_v2.sql pra usar a agenda." : "Não foi possível marcar." };
  }
  const quando = inicio.toLocaleString("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Sao_Paulo",
  });
  await notificarTurma(input.turmaId, user.id, { titulo: `Monitoria: ${titulo}`, corpo: quando });
  revalidatePath(`/turmas/${input.turmaId}`);
  return { ok: true };
}

export async function excluirEncontroTurmaAction(turmaId: string, encontroId: string): Promise<ResultadoTurma> {
  const { supabase, user } = await sessao();
  if (!user) return { ok: false, erro: "Sua sessão expirou." };
  if (!(await souMonitor(supabase, turmaId))) return { ok: false, erro: "Só monitores apagam encontros." };
  const { error } = await supabase.from("turma_encontros").delete().eq("id", encontroId).eq("turma_id", turmaId);
  if (error) return { ok: false, erro: "Não foi possível apagar." };
  revalidatePath(`/turmas/${turmaId}`);
  return { ok: true };
}

/** "Vi a turma agora" — zera o contador de novidades do cartão. */
export async function marcarTurmaVistaAction(turmaId: string): Promise<void> {
  const { supabase, user } = await sessao();
  if (!user || !UUID.test(turmaId)) return;
  await supabase
    .from("turma_leituras")
    .upsert({ turma_id: turmaId, user_id: user.id, visto_em: new Date().toISOString() }, { onConflict: "turma_id,user_id" });
}