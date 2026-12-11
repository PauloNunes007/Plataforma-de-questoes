import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { FormularioView } from "@/components/formulario/formulario-view";

export const metadata: Metadata = {
  title: "Formulário de exatas",
};

export default function FormularioPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1128px] flex-col gap-5 px-4 py-6 sm:px-6 lg:py-8">
      <PageHeader
        titulo="Formulário de exatas"
        descricao="O resumão da véspera da prova: Cálculo, trigonometria e Física, com busca. Toque no ícone pra copiar o LaTeX."
        voltarHref="/questoes"
        voltarLabel="Questões"
      />
      <FormularioView />
    </div>
  );
}
