import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";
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
      <Link
        href="/discursivas/prova"
        className="group flex items-center gap-4 rounded-3xl p-5 text-white shadow-lg transition-transform hover:-translate-y-0.5"
        style={{ background: "linear-gradient(135deg, #1f1546 0%, #3b2477 55%, #5b3fc4 100%)" }}
      >
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15">
          <FileText size={22} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-heading text-[17px] font-semibold">Fazer uma prova discursiva</p>
          <p className="mt-0.5 text-[12.5px] leading-relaxed text-white/75">
            Escolha a disciplina, a gente sorteia as questões e gera o PDF. Resolva no papel, mande as fotos e receba a
            nota final.
          </p>
        </div>
        <ArrowRight size={20} className="shrink-0 opacity-80 transition-transform group-hover:translate-x-0.5" />
      </Link>
      <CatalogoDiscursivasView dados={dados} />
    </div>
  );
}
