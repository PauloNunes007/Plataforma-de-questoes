import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { carregarMinhasTurmas } from "@/lib/turmas/dados";
import { listarMateriasComQuestoes } from "@/lib/disciplinas/disciplinas-data";
import { TurmasHub } from "@/components/turmas/turmas-hub";

export const metadata: Metadata = { title: "Turmas" };
export const dynamic = "force-dynamic";

export default async function TurmasPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [turmas, materias] = await Promise.all([carregarMinhasTurmas(supabase, user.id), listarMateriasComQuestoes(supabase)]);
  return <TurmasHub turmas={turmas} materias={materias.map((m) => ({ id: m.id, nome: m.nome }))} />;
}
