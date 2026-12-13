import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Lock, Sparkles } from "lucide-react";
import { CascaPublica } from "@/components/provas/casca";
import { ChipDificuldade, JsonLd, Migalhas } from "@/components/exercicios/pecas";
import { ResolverPublico } from "@/components/exercicios/resolver-publico";
import { MathText } from "@/components/questao/math-text";
import { acharTopico, carregarIrmas, carregarQuestaoPublica } from "@/lib/exercicios/dados";
import { hrefMateria, hrefQuestao, hrefTopico, idDoSlug, slugDaQuestao, textoPlano } from "@/lib/exercicios/slug";
import { APP_URL } from "@/lib/app-url";
import { corDaDisciplina } from "@/lib/questao/disciplina-cor";

// Uma questão pública: é a página que o Google entrega pra quem pesquisa o
// próprio exercício. Resolvível sem conta (ResolverPublico), com o começo da
// resolução no HTML e o resto atrás do cadastro.
//
// Sem generateStaticParams: são milhares, e pré-gerar todas no build deixaria
// o deploy lento. Cada uma é gerada na primeira visita e cacheada por ISR.
export const revalidate = 86400;

type Params = { materia: string; topico: string; questao: string };

async function carregar(p: Params) {
  const id = idDoSlug(p.questao);
  if (!id) return null;
  const [achado, q] = await Promise.all([acharTopico(p.materia, p.topico), carregarQuestaoPublica(id)]);
  if (!achado || !q || q.topicoId !== achado.topico.id) return null;
  return { ...achado, q };
}

function resumo(enunciado: string, max = 155) {
  const t = textoPlano(enunciado);
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const dados = await carregar(await params);
  if (!dados) return { title: "Exercício não encontrado" };
  const { materia: m, topico: t, q } = dados;
  const titulo = `${resumo(q.enunciado, 70)} | Exercício de ${t.nome}`;
  const href = hrefQuestao(m.slug, t.slug, q.id, q.enunciado);
  const descricao = `Exercício resolvido de ${t.nome} (${m.nome}): ${resumo(q.enunciado, 110)} Resolva online e confira a resposta.`;
  return {
    title: { absolute: `${titulo} · Expectrum` },
    description: descricao,
    alternates: { canonical: href },
    openGraph: { title: titulo, description: descricao, url: href, type: "article" },
  };
}

export default async function PaginaQuestao({ params }: { params: Promise<Params> }) {
  const p = await params;
  const dados = await carregar(p);
  if (!dados) notFound();
  const { materia: m, topico: t, q } = dados;

  // Slug com o texto antigo (o enunciado foi editado) → manda pro endereço atual,
  // senão o Google indexaria duas URLs pra mesma questão.
  if (p.questao !== slugDaQuestao(q.id, q.enunciado)) {
    permanentRedirect(hrefQuestao(m.slug, t.slug, q.id, q.enunciado));
  }

  const irmas = await carregarIrmas(t.id, q.id);
  const cor = corDaDisciplina(m.nome);
  const proxima = irmas[0] ? hrefQuestao(m.slug, t.slug, irmas[0].id, irmas[0].enunciado) : null;
  const url = `${APP_URL}${hrefQuestao(m.slug, t.slug, q.id, q.enunciado)}`;

  return (
    <CascaPublica>
      <JsonLd
        dados={[
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Exercícios", item: `${APP_URL}/exercicios` },
              { "@type": "ListItem", position: 2, name: m.nome, item: `${APP_URL}${hrefMateria(m.slug)}` },
              { "@type": "ListItem", position: 3, name: t.nome, item: `${APP_URL}${hrefTopico(m.slug, t.slug)}` },
            ],
          },
          {
            "@context": "https://schema.org",
            "@type": "Quiz",
            name: `Exercício de ${t.nome}`,
            url,
            inLanguage: "pt-BR",
            educationalLevel: "Ensino superior",
            about: { "@type": "Thing", name: t.nome },
            isPartOf: { "@type": "Course", name: m.nome, url: `${APP_URL}${hrefMateria(m.slug)}` },
          },
        ]}
      />

      <div className="mx-auto grid max-w-6xl gap-8 px-5 pb-20 pt-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <article className="min-w-0">
          <Migalhas
            itens={[
              { nome: "Exercícios", href: "/exercicios" },
              { nome: m.nome, href: hrefMateria(m.slug) },
              { nome: t.nome, href: hrefTopico(m.slug, t.slug) },
            ]}
          />

          <div className="surface mt-5 overflow-hidden">
            <div className="h-1.5" style={{ background: cor.gradiente }} />
            <div className="p-5 sm:p-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[12px] font-bold uppercase tracking-wider text-muted-foreground">
                  {m.nome} · {t.nome}
                </span>
                <ChipDificuldade dificuldade={q.dificuldade} />
                {q.subtopico && (
                  <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11.5px] font-semibold text-muted-foreground">
                    {q.subtopico}
                  </span>
                )}
              </div>
              <h1 className="sr-only">Exercício de {t.nome}: {resumo(q.enunciado, 90)}</h1>
              <div className="mt-4 text-[16.5px] leading-[1.75] text-foreground sm:text-[17px]">
                <MathText text={q.enunciado} />
              </div>
              {q.imagemUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={q.imagemUrl}
                  alt={`Figura do exercício de ${t.nome}`}
                  className="mx-auto mt-5 max-h-[420px] rounded-xl border border-border bg-white p-2"
                />
              )}

              <div className="mt-6">
                <ResolverPublico
                  id={q.id}
                  alternativas={q.alternativas}
                  proximaHref={proxima}
                  passosOcultos={q.passosOcultos}
                  temResolucao={q.temResolucao}
                />
              </div>
            </div>
          </div>

          {q.teaser && (
            <section className="surface mt-5 overflow-hidden">
              <div className="p-5 sm:p-7">
                <h2 className="font-heading text-[20px] font-bold">Como resolver</h2>
                <div className="relative mt-3 max-h-[260px] overflow-hidden text-[15px] leading-[1.75] text-foreground/90">
                  <MathText text={q.teaser} />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-card to-transparent" />
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-3 rounded-2xl bg-muted/60 p-4">
                  <Lock size={18} className="shrink-0 text-muted-foreground" />
                  <p className="min-w-0 flex-1 text-[14px] leading-relaxed">
                    <strong>Faltam {q.passosOcultos} {q.passosOcultos === 1 ? "passo" : "passos"} da resolução.</strong> Crie sua conta
                    grátis pra ver a resolução completa.
                  </p>
                  <Link
                    href="/login"
                    className="inline-flex h-10 items-center rounded-xl bg-questly-green px-4 text-[13.5px] font-bold text-white transition hover:brightness-105 dark:text-[#0c1512]"
                  >
                    Ver resolução
                  </Link>
                </div>
              </div>
            </section>
          )}
        </article>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
          <div className="overflow-hidden rounded-3xl p-5 text-white" style={{ background: cor.gradienteProfundo }}>
            <Sparkles size={20} />
            <p className="mt-2 font-heading text-[19px] font-bold leading-snug">Treine {t.nome} até cair na prova sem susto</p>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/85">
              Na Expectrum você monta listas por assunto, faz simulados cronometrados e vê seus pontos fracos. Começar é grátis.
            </p>
            <Link
              href="/login"
              className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-xl bg-white text-[14px] font-bold text-neutral-900 transition hover:bg-white/90"
            >
              Criar conta grátis
            </Link>
          </div>

          {irmas.length > 0 && (
            <div className="surface p-4">
              <p className="px-1 text-[13px] font-bold">Mais exercícios de {t.nome}</p>
              <ul className="mt-2 flex flex-col">
                {irmas.map((ir) => (
                  <li key={ir.id}>
                    <Link
                      href={hrefQuestao(m.slug, t.slug, ir.id, ir.enunciado)}
                      className="block rounded-xl px-2 py-2.5 text-[13.5px] leading-snug text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
                    >
                      <span className="line-clamp-2">
                        <MathText text={ir.enunciado} />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href={hrefTopico(m.slug, t.slug)}
                className="mt-1 block px-2 text-[13px] font-bold text-questly-green-dark hover:underline"
              >
                Ver todos os {t.total} exercícios
              </Link>
            </div>
          )}
        </aside>
      </div>
    </CascaPublica>
  );
}
