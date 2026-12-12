import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { usuarioDaSessao } from "@/lib/auth/sessao";
import { consultarConviteTurmaAction } from "@/lib/turmas/actions";
import { normalizarCodigoTurma } from "@/lib/turmas/tipos";
import { EntrarTurmaView } from "@/components/turmas/entrar-turma-view";

// Convite de turma: o link que o monitor manda no grupo. Rota PÚBLICA (ver
// PREFIXOS_PUBLICOS em src/proxy.ts) — quem clica pode ainda não ter conta.
// Sem conta, o código fica num cookie e TurmaAutoEntrar (no layout protegido)
// coloca o aluno na turma na primeira tela logada.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ codigo: string }> }): Promise<Metadata> {
  const { codigo } = await params;
  const c = await consultarConviteTurmaAction(codigo);
  const titulo = c.estado === "valido" ? `Entre na turma ${c.nome}` : "Convite de turma";
  return {
    title: { absolute: `${titulo} · Expectrum` },
    description: c.estado === "valido" ? `${c.monitorNome} te convidou para a turma no Expectrum.` : undefined,
    robots: { index: false, follow: false },
  };
}

export default async function EntrarTurmaPage({ params }: { params: Promise<{ codigo: string }> }) {
  const { codigo } = await params;
  const supabase = await createClient();
  const [user, convite] = await Promise.all([usuarioDaSessao(supabase), consultarConviteTurmaAction(codigo)]);
  return <EntrarTurmaView codigo={normalizarCodigoTurma(codigo)} convite={convite} logado={!!user} />;
}
