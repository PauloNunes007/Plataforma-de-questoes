import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { usuarioDaSessao } from "@/lib/auth/sessao";
import { carregarProva } from "@/lib/discursivas/provas-data";
import { ProvaDiscursivaView } from "@/components/discursivas/prova-view";

export const metadata: Metadata = {
  title: "Prova discursiva",
};

// A correção por IA lê a prova inteira (várias fotos, várias questões) numa
// chamada só e pode passar de um minuto. Server Actions herdam este teto.
export const maxDuration = 300;

export default async function ProvaDiscursivaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const user = await usuarioDaSessao(supabase);
  if (!user) return null;

  const dados = /^[0-9a-f-]{36}$/i.test(id) ? await carregarProva(supabase, user, id) : null;

  if (!dados) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-sm text-muted-foreground">Essa prova não existe (ou não é sua).</p>
        <Link
          href="/discursivas/prova"
          className="rounded-xl bg-questly-purple-deep px-5 py-2.5 text-sm font-medium text-white"
        >
          Montar uma prova
        </Link>
      </div>
    );
  }

  return <ProvaDiscursivaView dados={dados} userId={user.id} />;
}
