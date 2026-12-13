// Peças de servidor das páginas públicas de exercícios (/exercicios/*).
// Sem estado e sem animação: quem chega vem do Google, e o que importa é o HTML
// sair pronto e leve (mesma postura de components/provas/casca.tsx).

import Link from "next/link";
import { ChevronRight, ImageIcon } from "lucide-react";
import { MathText } from "@/components/questao/math-text";
import type { ItemLista } from "@/lib/exercicios/dados";
import { hrefQuestao } from "@/lib/exercicios/slug";

const ROTULO_DIF: Record<string, { rotulo: string; classe: string }> = {
  facil: { rotulo: "Fácil", classe: "bg-questly-green-light text-questly-green-dark" },
  medio: { rotulo: "Médio", classe: "bg-questly-gold-light text-questly-gold-dark" },
  dificil: { rotulo: "Difícil", classe: "bg-questly-red-light text-questly-red-dark" },
};

export function ChipDificuldade({ dificuldade }: { dificuldade: string | null }) {
  const d = ROTULO_DIF[dificuldade ?? ""];
  if (!d) return null;
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11.5px] font-bold ${d.classe}`}>{d.rotulo}</span>;
}

export function Migalhas({ itens }: { itens: { nome: string; href?: string }[] }) {
  return (
    <nav aria-label="Você está em" className="flex flex-wrap items-center gap-1 text-[13px] text-muted-foreground">
      {itens.map((it, i) => (
        <span key={i} className="inline-flex items-center gap-1">
          {i > 0 && <ChevronRight size={13} className="opacity-60" />}
          {it.href ? (
            <Link href={it.href} className="font-medium transition-colors hover:text-foreground">
              {it.nome}
            </Link>
          ) : (
            <span className="font-semibold text-foreground">{it.nome}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

/** Uma linha da lista de exercícios: número, enunciado em 3 linhas e o nível. */
export function LinhaExercicio({
  item,
  numero,
  materiaSlug,
  topicoSlug,
}: {
  item: ItemLista;
  numero: number;
  materiaSlug: string;
  topicoSlug: string;
}) {
  return (
    <li>
      <Link
        href={hrefQuestao(materiaSlug, topicoSlug, item.id, item.enunciado)}
        className="group surface-interativa flex gap-4 p-4 sm:p-5"
      >
        <span className="tnum flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted font-heading text-[14px] font-bold text-muted-foreground transition-colors group-hover:bg-questly-green group-hover:text-white">
          {numero}
        </span>
        <span className="min-w-0 flex-1">
          <span className="line-clamp-3 text-[14.5px] leading-relaxed text-foreground">
            <MathText text={item.enunciado} />
          </span>
          <span className="mt-2 flex flex-wrap items-center gap-2">
            <ChipDificuldade dificuldade={item.dificuldade} />
            {item.temFigura && (
              <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-muted-foreground">
                <ImageIcon size={12} /> com figura
              </span>
            )}
            <span className="ml-auto text-[12.5px] font-bold text-questly-green-dark opacity-0 transition-opacity group-hover:opacity-100">
              Resolver →
            </span>
          </span>
        </span>
      </Link>
    </li>
  );
}

export function JsonLd({ dados }: { dados: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(dados) }} />;
}
