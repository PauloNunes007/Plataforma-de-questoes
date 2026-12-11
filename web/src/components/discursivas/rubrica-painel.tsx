"use client";

import { Check, Minus, X } from "lucide-react";
import { MathText } from "@/components/questao/math-text";
import {
  formatarNota,
  pontosDoCriterio,
  type CriterioRubrica,
  type NivelCriterio,
} from "@/lib/discursivas/tipos";

// A rubrica é o coração da correção: cada critério vale X pontos e recebe
// total / metade / nada. Na autocorreção o aluno marca; na correção por IA
// vem marcado e com comentário, e o aluno ainda pode mudar (contestar) —
// o critério alterado ganha um aviso, e a tentativa é salva como "ajustada".

const OPCOES: { nivel: NivelCriterio; rotulo: string; Icone: typeof Check; ativo: string }[] = [
  { nivel: "total", rotulo: "Fiz", Icone: Check, ativo: "bg-questly-green text-white dark:text-[#0c1512]" },
  { nivel: "parcial", rotulo: "Parcial", Icone: Minus, ativo: "bg-questly-gold text-white dark:text-[#1a1406]" },
  { nivel: "nenhum", rotulo: "Não fiz", Icone: X, ativo: "bg-questly-red text-white" },
];

export function RubricaPainel({
  rubrica,
  niveis,
  comentarios,
  niveisIa,
  editavel,
  onMudar,
}: {
  rubrica: CriterioRubrica[];
  niveis: Record<string, NivelCriterio | undefined>;
  comentarios?: Record<string, string | null | undefined>;
  niveisIa?: Record<string, NivelCriterio>;
  editavel: boolean;
  onMudar: (criterioId: string, nivel: NivelCriterio) => void;
}) {
  // Agrupa por item (a), (b)… mantendo a ordem da rubrica.
  const grupos: { item: string | null; criterios: CriterioRubrica[] }[] = [];
  for (const c of rubrica) {
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.item === c.item) ultimo.criterios.push(c);
    else grupos.push({ item: c.item, criterios: [c] });
  }

  return (
    <div className="flex flex-col gap-4">
      {grupos.map((g, gi) => (
        <div key={gi} className="flex flex-col gap-2">
          {g.item && (
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Item ({g.item})</p>
          )}
          {g.criterios.map((c) => {
            const nivel = niveis[c.id];
            const ganho = nivel ? pontosDoCriterio(c, nivel) : null;
            const comentario = comentarios?.[c.id];
            const contestado = niveisIa && nivel && niveisIa[c.id] && niveisIa[c.id] !== nivel;
            const borda =
              nivel === "total"
                ? "border-questly-green/40"
                : nivel === "parcial"
                  ? "border-questly-gold/50"
                  : nivel === "nenhum"
                    ? "border-questly-red/35"
                    : "border-border";
            return (
              <div key={c.id} className={`rounded-2xl border bg-card p-3.5 transition-colors ${borda}`}>
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1 text-[13.5px] leading-relaxed">
                    <MathText text={c.descricao} />
                  </div>
                  <span className="shrink-0 rounded-lg bg-muted px-2 py-1 text-[11.5px] font-semibold tabular-nums">
                    {ganho == null ? "—" : formatarNota(ganho)} / {formatarNota(c.pontos)}
                  </span>
                </div>

                {comentario && (
                  <div className="mt-2 rounded-xl bg-questly-purple-light/60 px-3 py-2 text-[12.5px] leading-relaxed text-foreground/90">
                    <MathText text={comentario} />
                  </div>
                )}
                {contestado && (
                  <p className="mt-1.5 text-[11px] font-medium text-questly-gold-dark">
                    Você mudou o veredito da IA neste critério.
                  </p>
                )}

                <div
                  role="radiogroup"
                  aria-label="Quanto deste critério você cumpriu"
                  className="mt-3 grid grid-cols-3 gap-1 rounded-xl bg-muted p-1"
                >
                  {OPCOES.map(({ nivel: n, rotulo, Icone, ativo }) => {
                    const sel = nivel === n;
                    return (
                      <button
                        key={n}
                        type="button"
                        role="radio"
                        aria-checked={sel}
                        disabled={!editavel}
                        onClick={() => onMudar(c.id, n)}
                        className={`flex h-9 items-center justify-center gap-1.5 rounded-lg text-[12.5px] font-semibold transition-all disabled:cursor-default ${
                          sel ? `${ativo} shadow-sm` : "text-muted-foreground enabled:hover:bg-card enabled:hover:text-foreground"
                        } ${!editavel && !sel ? "opacity-50" : ""}`}
                      >
                        <Icone size={14} strokeWidth={2.4} />
                        {rotulo}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
