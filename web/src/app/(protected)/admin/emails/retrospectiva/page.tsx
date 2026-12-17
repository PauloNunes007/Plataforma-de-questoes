import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { usuarioDaSessao } from "@/lib/auth/sessao";
import { ADMIN_EMAIL } from "@/lib/admin/auth";
import { periodoAtual, periodoDe } from "@/lib/retrospectiva/calc";
import { previaRetrospectiva } from "@/lib/email/retrospectiva-campanha";
import { RetrospectivaEmail } from "@/components/admin/retrospectiva-email";

export const metadata: Metadata = { title: "E-mail da Retrospectiva" };

// Cada e-mail lê o histórico do aluno antes de sair: o lote é mais lento que
// o da campanha comum e precisa do teto inteiro da função.
export const maxDuration = 60;

export default async function AdminRetrospectivaEmailPage() {
  const supabase = await createClient();
  const user = await usuarioDaSessao(supabase);
  if (!user || user.email !== ADMIN_EMAIL) redirect("/dashboard");

  const atual = periodoAtual();
  const anterior = atual.semestre === 1 ? periodoDe(atual.ano - 1, 2) : periodoDe(atual.ano, 1);
  const periodos = [atual, anterior].map((p) => ({ valor: `${p.ano}-${p.semestre}`, rotulo: p.rotulo }));

  const { data: perfil } = await supabase.from("profiles").select("nome").eq("id", user.id).maybeSingle();

  let previaInicial = "";
  let assuntoInicial = "";
  let erroBase: string | null = null;
  try {
    const p = await previaRetrospectiva({ userId: user.id, nome: String(perfil?.nome ?? ""), periodo: atual, variante: "auto" });
    previaInicial = p.html;
    assuntoInicial = p.assunto;
  } catch (e) {
    erroBase = e instanceof Error ? e.message : String(e);
  }

  return (
    <RetrospectivaEmail
      periodos={periodos}
      previaInicial={previaInicial}
      assuntoInicial={assuntoInicial}
      erroBase={erroBase}
      emailAdmin={user.email ?? ""}
    />
  );
}
