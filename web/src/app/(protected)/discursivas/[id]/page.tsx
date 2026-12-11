import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { usuarioDaSessao } from "@/lib/auth/sessao";
import { carregarQuestaoDiscursiva } from "@/lib/discursivas/dados";
import { DiscursivaRunner } from "@/components/discursivas/discursiva-runner";

export const metadata: Metadata = {
  title: "Questão discursiva",
};

// A correção por IA roda numa Server Action desta página e pode levar
// dezenas de segundos (o modelo lê fotos e raciocina sobre a resolução).
// Server Actions herdam o maxDuration da rota.
export const maxDuration = 120;

export default async function DiscursivaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const user = await usuarioDaSessao(supabase);
  if (!user) return null;

  const dados = /^[0-9a-f-]{36}$/i.test(id) ? await carregarQuestaoDiscursiva(supabase, user, id) : null;

  if (!dados) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-sm text-muted-foreground">Essa questão não existe (ou saiu do banco).</p>
        <Link
          href="/discursivas"
          className="rounded-xl bg-questly-green px-5 py-2.5 text-sm font-medium text-white dark:text-[#0c1512]"
        >
          Ver questões discursivas
        </Link>
      </div>
    );
  }

  return <DiscursivaRunner dados={dados} userId={user.id} />;
}
