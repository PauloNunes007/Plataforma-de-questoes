import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CascaPublica } from "@/components/provas/casca";
import { JsonLd, LinhaExercicio, Migalhas } from "@/components/exercicios/pecas";
import { acharTopico, carregarListaTopico, carregarMapaExercicios } from "@/lib/exercicios/dados";
import { hrefMateria, hrefQuestao, hrefTopico } from "@/lib/exercicios/slug";
import { APP_URL } from "@/lib/app-url";

// Um assunto: a lista inteira de exercícios, do fácil pro difícil. É a página
// que responde "exercícios de regra da cadeia" — a busca mais comum.
export const revalidate = 3600;

type Params = { materia: string; topico: string };

export async function generateStaticParams(): Promise<Params[]> {
  const mapa = await carregarMapaExercicios();
  return mapa.materias.flatMap((m) => m.topicos.map((t) => ({ materia: m.slug, topico: t.slug })));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { materia, topico } = await params;
  const achado = await acharTopico(materia, topico);
  if (!achado) return { title: "Assunto não encontrado" };
  const { materia: m, topico: t } = achado;
  const titulo = `Exercícios de ${t.nome} (${m.nome}) com resolução`;
  const descricao = `${t.total} exercícios de ${t.nome} de ${m.nome}, do fácil ao difícil, com resposta e resolução passo a passo. Resolva online e confira na hora, sem cadastro.`;
  const href = hrefTopico(m.slug, t.slug);
  return {
    title: { absolute: `${titulo} · Expectrum` },
    description: descricao,
    alternates: { canonical: href },
    openGraph: { title: titulo, description: descricao, url: href, type: "website" },
  };
}

export default async function PaginaTopico({ params }: { params: Promise<Params> }) {
  const { materia, topico } = await params;
  const achado = await acharTopico(materia, topico);
  if (!achado) notFound();
  const { materia: m, topico: t } = achado;
  const { itens } = await carregarListaTopico(t.id);
  if (itens.length === 0) notFound();
  const indice = m.topicos.findIndex((x) => x.id === t.id);
  const vizinhos = [m.topicos[indice - 1], m.topicos[indice + 1]].filter(Boolean);

  return (
    <CascaPublica>
      <JsonLd
        dados={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Exercícios", item: `${APP_URL}/exercicios` },
            { "@type": "ListItem", position: 2, name: m.nome, item: `${APP_URL}${hrefMateria(m.slug)}` },
            { "@type": "ListItem", position: 3, name: t.nome, item: `${APP_URL}${hrefTopico(m.slug, t.slug)}` },
          ],
        }}
      />
      <section className="mx-auto max-w-4xl px-5 pb-6 pt-10">
        <Migalhas itens={[{ nome: "Exercícios", href: "/exercicios" }, { nome: m.nome, href: hrefMateria(m.slug) }, { nome: t.nome }]} />
        <p className="mt-6 text-[12px] font-bold uppercase tracking-wider text-muted-foreground">
          {m.nome}
        </p>
        <h1 className="mt-1 font-heading text-[30px] font-bold leading-tight tracking-tight sm:text-[42px]">
          Exercícios de {t.nome}
        </h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
          {itens.length} {itens.length === 1 ? "exercício" : "exercícios"}, do mais fácil pro mais difícil. Clique em um, marque a
          resposta e confira na hora.
        </p>
        <Link
          href={hrefQuestao(m.slug, t.slug, itens[0].id, itens[0].enunciado)}
          className="mt-5 inline-flex h-11 items-center rounded-xl bg-questly-green px-5 text-[14px] font-bold text-white shadow-sm transition hover:brightness-105 dark:text-[#0c1512]"
        >
          Começar pelo primeiro
        </Link>
      </section>

      <section className="mx-auto max-w-4xl px-5 pb-12">
        <ol className="flex flex-col gap-3">
          {itens.map((item, i) => (
            <LinhaExercicio key={item.id} item={item} numero={i + 1} materiaSlug={m.slug} topicoSlug={t.slug} />
          ))}
        </ol>
      </section>

      {vizinhos.length > 0 && (
        <section className="mx-auto max-w-4xl px-5 pb-20">
          <p className="text-[13px] font-bold text-muted-foreground">Outros assuntos de {m.nome}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {vizinhos.map((v) => (
              <Link
                key={v.id}
                href={hrefTopico(m.slug, v.slug)}
                className="rounded-full border border-border bg-card px-4 py-2 text-[13px] font-semibold transition hover:border-foreground/30"
              >
                Exercícios de {v.nome}
              </Link>
            ))}
            <Link
              href={hrefMateria(m.slug)}
              className="rounded-full border border-border bg-card px-4 py-2 text-[13px] font-semibold transition hover:border-foreground/30"
            >
              Todos os assuntos
            </Link>
          </div>
        </section>
      )}
    </CascaPublica>
  );
}
