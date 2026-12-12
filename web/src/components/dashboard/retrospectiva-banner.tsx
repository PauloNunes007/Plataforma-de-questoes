// Convite pra retrospectiva do semestre. Só aparece perto da virada do
// semestre (jun/jul e nov/dez/jan — a regra mora em dashboard-view.tsx) e pra
// quem já tem estudo suficiente pra ela não sair vazia.

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

export function RetrospectivaBanner() {
  return (
    <Link
      href="/retrospectiva"
      className="group relative flex items-center gap-4 overflow-hidden rounded-2xl px-5 py-4 text-white shadow-md transition-transform hover:-translate-y-0.5"
      style={{ background: "linear-gradient(120deg, #1f1546 0%, #5b3fc4 55%, #db2777 100%)" }}
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/15">
        <Sparkles size={20} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold">Sua retrospectiva do semestre chegou</span>
        <span className="block text-[13px] text-white/80">
          Quantas questões, sua matéria do semestre, seu perfil — pronto pra postar.
        </span>
      </span>
      <ArrowRight size={18} className="shrink-0 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}
