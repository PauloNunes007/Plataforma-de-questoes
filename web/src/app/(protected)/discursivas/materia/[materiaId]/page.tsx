import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { usuarioDaSessao } from "@/lib/auth/sessao";
import { carregarCatalogoDiscursivas } from "@/lib/discursivas/dados";
import { PageHeader } from "@/components/page-header";
import { MateriaDiscursivasView } from "@/components/discursivas/catalogo";

export const metadata: Metadata = { title: "Discursivas" };

export default async function MateriaDiscursivasPage({ params }: { params: Promise<{ materiaId: string }> }) {
  const { materiaId } = await params;
  const supabase = await createClient();
  const user = await usuarioDaSessao(supabase);
  if (!user) return null;

  const dados = await carregarCatalogoDiscursivas(supabase, user);
  const materia = dados.materias.find((m) => m.id === materiaId);
  if (!materia) notFound();

  return (
    <div className="casca flex flex-col gap-5 py-6 lg:py-8">
      <PageHeader
        titulo={`Discursivas de ${materia.nome}`}
        descricao={`${materia.total} questões em ${materia.topicos.length} ${materia.topicos.length === 1 ? "assunto" : "assuntos"} · ${materia.resolvidas} resolvidas`}
        voltarHref="/discursivas"
        voltarLabel="Discursivas"
      />
      <MateriaDiscursivasView materia={materia} />
    </div>
  );
}
