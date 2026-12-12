import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ehPro } from "@/lib/plano/plano";
import { lerPeriodo, periodoAtual, periodoDe, type Periodo } from "@/lib/retrospectiva/calc";
import { carregarRetrospectiva } from "@/lib/retrospectiva/dados";
import { iaConfigurada } from "@/lib/ia/uso";
import { RetrospectivaView } from "@/components/retrospectiva/retrospectiva-view";

export const metadata: Metadata = { title: "Retrospectiva do semestre" };

function periodosRecentes(hoje = new Date()): Periodo[] {
  const atual = periodoAtual(hoje);
  const anterior = atual.semestre === 1 ? periodoDe(atual.ano - 1, 2) : periodoDe(atual.ano, 1);
  return [atual, anterior];
}

export default async function RetrospectivaPage({
  searchParams,
}: {
  searchParams: Promise<{ periodo?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { periodo: bruto } = await searchParams;
  const periodo = lerPeriodo(bruto);

  const [retro, { data: perfil }] = await Promise.all([
    carregarRetrospectiva(supabase, user.id, periodo),
    supabase.from("profiles").select("plano, plano_expira_em").eq("id", user.id).maybeSingle(),
  ]);

  return (
    <RetrospectivaView
      retro={retro}
      periodos={periodosRecentes()}
      ehPro={ehPro(perfil)}
      iaDisponivel={iaConfigurada()}
    />
  );
}
