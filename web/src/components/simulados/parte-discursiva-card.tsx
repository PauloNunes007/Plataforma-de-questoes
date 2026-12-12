// Cartão da PARTE DISCURSIVA de um simulado misto, na tela de resultado.
//
// A objetiva é corrigida na hora; a discursiva é resolvida no papel e
// corrigida por foto (IA ou autocorreção com a rubrica), na tela da prova
// discursiva. Enquanto ela não for corrigida, a nota final não existe — e o
// cartão diz isso em vez de mostrar a nota objetiva como se fosse a final.

import Link from "next/link";
import { Camera, PenLine, Scale } from "lucide-react";
import type { ParteDiscursiva } from "@/lib/simulados/simulados-data";
import { notaFinalMista } from "@/lib/discursivas/tipos";

function corDaNota(n: number) {
  return n >= 7 ? "text-questly-green-dark" : n >= 5 ? "text-questly-gold-dark" : "text-questly-red-dark";
}

export function ParteDiscursivaCard({
  parte,
  notaObjetiva,
  questoesObjetivas,
}: {
  parte: ParteDiscursiva;
  notaObjetiva: number;
  questoesObjetivas: number;
}) {
  const href = `/discursivas/prova/${parte.id}`;
  const corrigida = parte.status === "corrigida" && parte.nota != null;
  const final = corrigida
    ? notaFinalMista({ nota: notaObjetiva, questoes: questoesObjetivas }, { nota: parte.nota!, questoes: parte.questoes })
    : null;

  return (
    <section className="surface overflow-hidden">
      <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:p-7">
        <div className="min-w-0 flex-1">
          <span className="kicker">Simulado misto · parte discursiva</span>
          <h2 className="mt-1 font-heading text-[19px] font-bold leading-tight">
            {corrigida ? "Sua nota final do simulado" : `Falta a parte discursiva: ${parte.questoes} ${parte.questoes === 1 ? "questão" : "questões"}`}
          </h2>
          <p className="mt-1.5 max-w-xl text-[13.5px] leading-relaxed text-muted-foreground">
            {corrigida
              ? "A nota final junta as duas partes, e cada questão pesa o mesmo, seja objetiva ou discursiva."
              : "Resolva no papel, tire foto das folhas e corrija com a IA ou pela rubrica. Sua nota final aparece aqui quando a discursiva for corrigida."}
          </p>
        </div>

        {corrigida ? (
          <div className="flex shrink-0 items-center gap-3">
            <Parcela rotulo="objetiva" nota={notaObjetiva} n={questoesObjetivas} />
            <span className="text-muted-foreground">+</span>
            <Parcela rotulo="discursiva" nota={parte.nota!} n={parte.questoes} />
            <span className="text-muted-foreground">=</span>
            <div className="rounded-2xl bg-questly-purple-light px-4 py-3 text-center">
              <p className={`font-heading text-[34px] font-bold leading-none ${corDaNota(final!)}`}>{final!.toFixed(1)}</p>
              <p className="mt-1 text-[10.5px] font-bold uppercase tracking-wide text-questly-purple-dark">final</p>
            </div>
          </div>
        ) : (
          <Link
            href={href}
            className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-questly-purple-deep px-5 text-[14px] font-bold text-white shadow-sm transition hover:brightness-110"
          >
            <Camera size={17} /> Resolver discursivas
          </Link>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border/60 bg-muted/40 px-6 py-3 text-[12px] text-muted-foreground sm:px-7">
        <span className="inline-flex items-center gap-1.5">
          <Scale size={13} /> Peso por questão: {questoesObjetivas} objetivas + {parte.questoes} discursivas
        </span>
        <Link href={href} className="inline-flex items-center gap-1.5 font-semibold text-foreground hover:underline">
          <PenLine size={13} /> {corrigida ? "Ver correção da discursiva" : "Abrir a prova discursiva"}
        </Link>
      </div>
    </section>
  );
}

function Parcela({ rotulo, nota, n }: { rotulo: string; nota: number; n: number }) {
  return (
    <div className="text-center">
      <p className={`tnum font-heading text-[22px] font-bold leading-none ${corDaNota(nota)}`}>{nota.toFixed(1)}</p>
      <p className="mt-1 text-[10.5px] font-semibold text-muted-foreground">
        {rotulo} · {n}
      </p>
    </div>
  );
}
