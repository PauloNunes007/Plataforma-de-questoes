"use client";

// Nova lista da turma = editor de blocos + prazo. O pedido do monitor vira a
// lista exatamente ("5 difíceis de derivadas + 2 de otimização"); a IA do Pro
// só preenche os blocos a partir de uma frase.

import { useState } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { EditorBlocos } from "@/components/listas/editor-blocos";
import { criarListaTurmaAction } from "@/lib/turmas/actions";

export function NovaListaTurma({
  turmaId,
  materiaInicial,
  materias,
  ehPro,
  iaDisponivel,
  onFechar,
}: {
  turmaId: string;
  materiaInicial: string | null;
  materias: { id: string; nome: string }[];
  ehPro: boolean;
  iaDisponivel: boolean;
  onFechar: () => void;
}) {
  const router = useRouter();
  const [prazo, setPrazo] = useState("");
  const [aviso, setAviso] = useState<string | null>(null);

  return (
    <div className="surface flex flex-col gap-4 rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[16px] font-semibold">Nova lista</p>
          <p className="text-[12.5px] text-muted-foreground">Monte por blocos: cada linha é exatamente o que entra na lista.</p>
        </div>
        <button type="button" onClick={onFechar} aria-label="Fechar" className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted">
          <X size={16} />
        </button>
      </div>
      {aviso && <p className="rounded-xl bg-questly-orange-light px-3 py-2 text-[12.5px] text-questly-orange-dark">{aviso}</p>}
      <EditorBlocos
        materias={materias}
        materiaInicial={materiaInicial}
        ehPro={ehPro}
        iaDisponivel={iaDisponivel}
        comTitulo
        rotuloAcao="Publicar na turma"
        extras={
          <label className="flex flex-col gap-1.5 sm:max-w-[220px]">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Prazo (opcional)</span>
            <input
              type="date"
              value={prazo}
              onChange={(e) => setPrazo(e.target.value)}
              className="h-[38px] rounded-xl border border-border bg-background px-3 text-[13px]"
            />
          </label>
        }
        onConfirmar={async (d) => {
          const r = await criarListaTurmaAction({ turmaId, ...d, prazo: prazo || null });
          if (!r.ok) return r.erro;
          if (r.faltas > 0) {
            setAviso(`Lista publicada com ${r.total} questões — o banco não tinha o suficiente para todos os blocos.`);
            setTimeout(onFechar, 2500);
          } else onFechar();
          router.refresh();
          return null;
        }}
      />
    </div>
  );
}
