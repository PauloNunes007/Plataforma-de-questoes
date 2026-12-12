import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { carregarTurma } from "@/lib/turmas/dados";
import { listarMateriasComQuestoes } from "@/lib/disciplinas/disciplinas-data";
import { ehPro } from "@/lib/plano/plano";
import { iaConfigurada } from "@/lib/ia/uso";
import { TurmaView } from "@/components/turmas/turma-view";

export const metadata: Metadata = { title: "Turma" };
export const dynamic = "force-dynamic";

export default async function TurmaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const turma = await carregarTurma(supabase, user.id, id);
  if (!turma) notFound();

  const [materias, { data: perfil }] = await Promise.all([
    turma.souMonitor ? listarMateriasComQuestoes(supabase) : Promise.resolve([]),
    supabase.from("profiles").select("plano, plano_expira_em").eq("id", user.id).maybeSingle(),
  ]);

  return (
    <TurmaView
      turma={turma}
      userId={user.id}
      materias={materias.map((m) => ({ id: m.id, nome: m.nome }))}
      ehPro={ehPro(perfil)}
      iaDisponivel={iaConfigurada()}
      baseUrl={process.env.NEXT_PUBLIC_APP_URL ?? ""}
      chavePush={process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim() || null}
    />
  );
}
