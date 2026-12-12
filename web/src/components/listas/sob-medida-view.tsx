"use client";

import { useRouter } from "next/navigation";
import { EditorBlocos } from "./editor-blocos";
import { criarListaBlocosAction } from "@/lib/listas/actions";

export function SobMedidaView({
  materias,
  ehPro,
  iaDisponivel,
}: {
  materias: { id: string; nome: string }[];
  ehPro: boolean;
  iaDisponivel: boolean;
}) {
  const router = useRouter();
  return (
    <div className="surface rounded-2xl p-5 sm:p-6">
      <EditorBlocos
        materias={materias}
        materiaInicial={null}
        ehPro={ehPro}
        iaDisponivel={iaDisponivel}
        comTitulo={false}
        rotuloAcao="Começar lista"
        onConfirmar={async (d) => {
          const r = await criarListaBlocosAction({ materiaId: d.materiaId, blocos: d.blocos });
          if (!r.ok) return r.erro;
          router.push(`/questao?missao=${r.missaoId}`);
          return null;
        }}
      />
    </div>
  );
}
