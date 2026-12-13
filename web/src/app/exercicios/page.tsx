import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpenCheck } from "lucide-react";
import { CascaPublica } from "@/components/provas/casca";
import { JsonLd } from "@/components/exercicios/pecas";
import { carregarMapaExercicios } from "@/lib/exercicios/dados";
import { hrefMateria, hrefTopico } from "@/lib/exercicios/slug";
import { APP_URL } from "@/lib/app-url";
import { corDaDisciplina } from "@/lib/questao/disciplina-cor";

// Hub PÚBLICO dos exercícios (rota liberada em PREFIXOS_PUBLICOS, src/proxy.ts).
// É a raiz da árvore matéria → tópico → questão que o Google rastreia; cada
// nível linka o seguinte, e o sitemap lista todos.
export const revalidate = 3600;

const TITULO = "Exercícios resolvidos de Cálculo, Física e Álgebra Linear";
const DESCRICAO =
  "Centenas de exercícios de ciclo básico de exatas, organizados por assunto: limites, derivadas, integrais, vetores, cinemática e mais. Resolva online, confira na hora e veja a resolução passo a passo.";

export const metadata: Metadata = {
  title: { absolute: `${TITULO} · Expectrum` },
  description: DESCRICAO,
  alternates: { canonical: "/exercicios" },
  openGraph: { title: TITULO, description: DESCRICAO, url: "/exercicios", type: "website" },
};

export default async function ExerciciosHub() {
  const mapa = await carregarMapaExercicios();

  return (
    <CascaPublica>
      <JsonLd
        dados={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: TITULO,
          description: DESCRICAO,
          url: `${APP_URL}/exercicios`,
          inLanguage: "pt-BR",
          hasPart: mapa.materias.map((m) => ({ "@type": "Course", name: m.nome, url: `${APP_URL}${hrefMateria(m.slug)}` })),
        }}
      />
      <section className="mx-auto max-w-6xl px-5 pb-10 pt-12 sm:pt-16">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-questly-green-light px-3 py-1 text-[12px] font-bold text-questly-green-dark">
          <BookOpenCheck size={14} /> Exercícios resolvidos
        </span>
        <h1 className="mt-4 max-w-3xl font-heading text-[34px] font-bold leading-[1.08] tracking-tight text-balance sm:text-[48px]">
          {TITULO}
        </h1>
        <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-muted-foreground text-pretty">
          {mapa.total > 0
            ? `${mapa.total.toLocaleString("pt-BR")} exercícios do ciclo básico, por assunto. Escolha um, marque a resposta e confira na hora, sem precisar de conta.`
            : "Os exercícios estão sendo carregados. Volte em instantes."}
        </p>
      </section>

      <section className="mx-auto grid max-w-6xl grid-cols-1 gap-4 px-5 pb-20 md:grid-cols-2 lg:grid-cols-3">
        {mapa.materias.map((m) => {
          const cor = corDaDisciplina(m.nome);
          return (
            <article key={m.id} className="surface flex flex-col overflow-hidden">
              <Link href={hrefMateria(m.slug)} className="group block p-5" style={{ background: cor.gradiente }}>
                <p className="text-[12px] font-bold uppercase tracking-wider text-white/80">
                  {m.total.toLocaleString("pt-BR")} exercícios
                </p>
                <h2 className="mt-1 flex items-center justify-between gap-2 font-heading text-[22px] font-bold text-white">
                  {m.nome}
                  <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                </h2>
              </Link>
              <ul className="flex flex-1 flex-col divide-y divide-border/60">
                {m.topicos.slice(0, 6).map((t) => (
                  <li key={t.id}>
                    <Link
                      href={hrefTopico(m.slug, t.slug)}
                      className="flex items-center justify-between gap-3 px-5 py-2.5 text-[14px] transition-colors hover:bg-muted/50"
                    >
                      <span className="truncate">Exercícios de {t.nome}</span>
                      <span className="tnum shrink-0 text-[12px] font-semibold text-muted-foreground">{t.total}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              {m.topicos.length > 6 && (
                <Link
                  href={hrefMateria(m.slug)}
                  className="border-t border-border/60 px-5 py-3 text-[13px] font-bold text-questly-green-dark hover:underline"
                >
                  Ver os {m.topicos.length} assuntos de {m.nome}
                </Link>
              )}
            </article>
          );
        })}
      </section>
    </CascaPublica>
  );
}
