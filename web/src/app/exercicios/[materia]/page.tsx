import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { CascaPublica } from "@/components/provas/casca";
import { JsonLd, Migalhas } from "@/components/exercicios/pecas";
import { acharMateria, carregarMapaExercicios } from "@/lib/exercicios/dados";
import { hrefMateria, hrefTopico } from "@/lib/exercicios/slug";
import { APP_URL } from "@/lib/app-url";
import { corDaDisciplina } from "@/lib/questao/disciplina-cor";

// Uma matéria: a lista de assuntos, na ordem da ementa. Responde buscas do
// tipo "exercícios de cálculo 1" e distribui o leitor pros tópicos.
export const revalidate = 3600;

type Params = { materia: string };

export async function generateStaticParams(): Promise<Params[]> {
  const mapa = await carregarMapaExercicios();
  return mapa.materias.map((m) => ({ materia: m.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { materia: slug } = await params;
  const m = await acharMateria(slug);
  if (!m) return { title: "Matéria não encontrada" };
  const titulo = `Exercícios de ${m.nome} resolvidos (${m.total} questões por assunto)`;
  const assuntos = m.topicos.slice(0, 5).map((t) => t.nome).join(", ");
  const descricao = `${m.total} exercícios de ${m.nome} com resposta e resolução passo a passo, separados por assunto: ${assuntos}. Resolva online e confira na hora.`;
  return {
    title: { absolute: `${titulo} · Expectrum` },
    description: descricao,
    alternates: { canonical: hrefMateria(m.slug) },
    openGraph: { title: titulo, description: descricao, url: hrefMateria(m.slug), type: "website" },
  };
}

export default async function PaginaMateria({ params }: { params: Promise<Params> }) {
  const { materia: slug } = await params;
  const m = await acharMateria(slug);
  if (!m) notFound();
  const cor = corDaDisciplina(m.nome);

  return (
    <CascaPublica>
      <JsonLd
        dados={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Exercícios", item: `${APP_URL}/exercicios` },
            { "@type": "ListItem", position: 2, name: m.nome, item: `${APP_URL}${hrefMateria(m.slug)}` },
          ],
        }}
      />
      <section className="mx-auto max-w-6xl px-5 pb-8 pt-10">
        <Migalhas itens={[{ nome: "Exercícios", href: "/exercicios" }, { nome: m.nome }]} />
        <div className="mt-5 overflow-hidden rounded-3xl p-7 sm:p-9" style={{ background: cor.gradienteProfundo }}>
          <p className="text-[12px] font-bold uppercase tracking-wider text-white/75">
            {m.total.toLocaleString("pt-BR")} exercícios · {m.topicos.length} assuntos
          </p>
          <h1 className="mt-2 font-heading text-[32px] font-bold leading-tight text-white sm:text-[44px]">
            Exercícios de {m.nome}
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-white/85">
            Escolha o assunto que cai na sua prova. Cada exercício pode ser resolvido aqui mesmo, e você confere a resposta na hora.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-20">
        <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {m.topicos.map((t, i) => (
            <li key={t.id}>
              <Link href={hrefTopico(m.slug, t.slug)} className="group surface-interativa flex h-full items-center gap-4 p-4">
                <span
                  className="tnum flex size-10 shrink-0 items-center justify-center rounded-xl font-heading text-[15px] font-bold text-white"
                  style={{ background: cor.gradiente }}
                >
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-bold leading-snug">{t.nome}</span>
                  <span className="tnum mt-0.5 block text-[12.5px] text-muted-foreground">
                    {t.total} {t.total === 1 ? "exercício" : "exercícios"}
                  </span>
                </span>
                <ArrowRight size={16} className="shrink-0 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </CascaPublica>
  );
}
