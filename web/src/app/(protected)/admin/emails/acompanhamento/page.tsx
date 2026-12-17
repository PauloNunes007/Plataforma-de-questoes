import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { usuarioDaSessao } from "@/lib/auth/sessao";
import { ADMIN_EMAIL } from "@/lib/admin/auth";
import { estatisticasCampanha, listarCampanhas, type EstatisticasCampanha } from "@/lib/email/campanha";
import { PREFIXO_CAMPANHA_RETRO } from "@/lib/email/retrospectiva-campanha";
import { AcompanhamentoEmails } from "@/components/admin/acompanhamento-emails";

export const metadata: Metadata = { title: "Quem abriu os e-mails" };

export default async function AdminAcompanhamentoEmailsPage({
  searchParams,
}: {
  searchParams: Promise<{ campanha?: string }>;
}) {
  const supabase = await createClient();
  const user = await usuarioDaSessao(supabase);
  if (!user || user.email !== ADMIN_EMAIL) redirect("/dashboard");

  const { campanha: pedida } = await searchParams;
  const campanhas = await listarCampanhas();
  // Padrão: a retrospectiva mais recente, que é o motivo desta tela existir;
  // senão, a última campanha disparada.
  const escolhida =
    (pedida && campanhas.some((c) => c.campanha === pedida) ? pedida : null) ??
    campanhas.find((c) => c.campanha.startsWith(PREFIXO_CAMPANHA_RETRO))?.campanha ??
    campanhas[0]?.campanha ??
    null;

  let estatisticas: EstatisticasCampanha | null = null;
  if (escolhida) estatisticas = await estatisticasCampanha(escolhida);

  return <AcompanhamentoEmails campanhas={campanhas} inicial={estatisticas} />;
}
