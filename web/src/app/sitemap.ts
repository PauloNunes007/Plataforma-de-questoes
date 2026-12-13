import type { MetadataRoute } from "next";
import { APP_URL } from "@/lib/app-url";
import { carregarCatalogoProvas } from "@/lib/provas/catalogo";
import { ROTA_P2_2026_2 } from "@/lib/provas/p2-2026-2";
import { carregarMapaExercicios, listarQuestoesParaSitemap } from "@/lib/exercicios/dados";
import { hrefMateria, hrefQuestao, hrefTopico } from "@/lib/exercicios/slug";

// O acervo público de provas antigas entra aqui uma URL por prova: são elas
// que respondem a busca de cauda longa ("p2 de física 2 uff 2024") e o
// sitemap é o que garante que o Google as descubra sem depender de alguém
// linkar cada uma. Se o catálogo não responder, o sitemap sai só com as
// páginas fixas em vez de falhar.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const agora = new Date();
  const [catalogo, mapa, questoes] = await Promise.all([
    carregarCatalogoProvas(),
    carregarMapaExercicios(),
    listarQuestoesParaSitemap(),
  ]);

  // Exercícios públicos (/exercicios/*): matéria → tópico → questão. É o canal
  // de busca de cauda longa ("exercício de regra da cadeia resolvido").
  const slugTopico = new Map<string, { m: string; t: string }>();
  const exercicios: MetadataRoute.Sitemap = [
    { url: `${APP_URL}/exercicios`, lastModified: agora, changeFrequency: "weekly", priority: 0.9 },
  ];
  for (const m of mapa.materias) {
    exercicios.push({ url: `${APP_URL}${hrefMateria(m.slug)}`, lastModified: agora, changeFrequency: "weekly", priority: 0.8 });
    for (const t of m.topicos) {
      slugTopico.set(t.id, { m: m.slug, t: t.slug });
      exercicios.push({ url: `${APP_URL}${hrefTopico(m.slug, t.slug)}`, lastModified: agora, changeFrequency: "weekly", priority: 0.7 });
    }
  }
  for (const q of questoes) {
    const s = q.topic_id ? slugTopico.get(q.topic_id) : null;
    if (!s) continue;
    exercicios.push({ url: `${APP_URL}${hrefQuestao(s.m, s.t, q.id, q.enunciado)}`, changeFrequency: "monthly", priority: 0.5 });
  }

  const provas: MetadataRoute.Sitemap = catalogo.grupos.flatMap((g) =>
    g.provas.map((p) => ({
      url: `${APP_URL}/provas/fisica-uff/${p.slug}`,
      lastModified: agora,
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  );

  return [
    { url: APP_URL, lastModified: agora, changeFrequency: "weekly", priority: 1 },
    {
      url: `${APP_URL}/provas/fisica-uff`,
      lastModified: agora,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${APP_URL}${ROTA_P2_2026_2}`,
      lastModified: agora,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...provas,
    ...exercicios,
    { url: `${APP_URL}/login`, lastModified: agora, changeFrequency: "monthly", priority: 0.5 },
  ];
}
