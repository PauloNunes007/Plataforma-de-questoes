import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { usuarioDaSessao } from "@/lib/auth/sessao";
import { carregarCatalogoDiscursivas } from "@/lib/discursivas/dados";
import { PageHeader } from "@/components/page-header";
import { CatalogoDiscursivasView } from "@/components/discursivas/catalogo";

export const metadata: Metadata = {
  title: "Questões discursivas",
};

export default async function DiscursivasPage() {
  const supabase = await createClient();
  const user = await usuarioDaSessao(supabase);
  if (!user) return null;

  const dados = await carregarCatalogoDiscursivas(supabase, user);

  return (
    <div className="mx-auto flex w-full max-w-[1128px] flex-col gap-5 px-4 py-6 sm:px-6 lg:py-8">
      <PageHeader
        titulo="Questões discursivas"
        descricao="Resolva com desenvolvimento, como na prova, e receba a correção critério por critério."
        voltarHref="/questoes"
        voltarLabel="Questões"
      />
      <CatalogoDiscursivasView dados={dados} />
    </div>
  );
}
