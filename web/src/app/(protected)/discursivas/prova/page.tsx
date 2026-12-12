import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { usuarioDaSessao } from "@/lib/auth/sessao";
import { carregarMontadorProva } from "@/lib/discursivas/provas-data";
import { PageHeader } from "@/components/page-header";
import { MontadorProvaDiscursiva } from "@/components/discursivas/montador-prova";

export const metadata: Metadata = {
  title: "Prova discursiva",
};

export default async function ProvaDiscursivaMontarPage() {
  const supabase = await createClient();
  const user = await usuarioDaSessao(supabase);
  if (!user) return null;

  const dados = await carregarMontadorProva(supabase, user);

  return (
    <div className="casca-media flex flex-col gap-5 py-6 lg:py-8">
      <PageHeader
        titulo="Prova discursiva"
        descricao="A gente sorteia as questões, você baixa o PDF, resolve no papel e manda a foto. Sai a nota final."
        voltarHref="/discursivas"
        voltarLabel="Discursivas"
      />
      <MontadorProvaDiscursiva dados={dados} />
    </div>
  );
}
