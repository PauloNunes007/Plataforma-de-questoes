"use client";

import { useMemo, useState } from "react";
import katex from "katex";
import { Check, Copy, Search } from "lucide-react";
import { DISCIPLINAS, SECOES, type Disciplina, type Formula } from "@/lib/formulario/conteudo";

// Formulário de exatas. Usado em dois lugares: a página /formulario e a
// gaveta "Formulário" dentro da questão discursiva (modo compacto) — consultar
// uma fórmula no meio da resolução não pode custar sair da questão.

function normalizar(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

function CartaoFormula({ f }: { f: Formula }) {
  const [copiado, setCopiado] = useState(false);
  const html = useMemo(
    () => katex.renderToString(f.tex, { throwOnError: false, displayMode: true }),
    [f.tex],
  );

  async function copiar() {
    try {
      await navigator.clipboard.writeText(`$$${f.tex}$$`);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1400);
    } catch {
      // Clipboard bloqueado (http, iframe) — sem barulho, o botão só não confirma.
    }
  }

  return (
    <div className="group surface relative flex flex-col gap-1 p-3.5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[12px] font-semibold text-muted-foreground">{f.nome}</p>
        <button
          type="button"
          onClick={copiar}
          title="Copiar LaTeX"
          aria-label={`Copiar LaTeX de ${f.nome}`}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground/60 transition-colors hover:bg-muted hover:text-foreground"
        >
          {copiado ? <Check size={14} className="text-questly-green" /> : <Copy size={13} />}
        </button>
      </div>
      <div className="max-w-full overflow-x-auto text-[15px] [&_.katex-display]:my-1" dangerouslySetInnerHTML={{ __html: html }} />
      {f.nota && <p className="text-[11.5px] leading-snug text-muted-foreground">{f.nota}</p>}
    </div>
  );
}

export function FormularioView({ compacto = false, inicial }: { compacto?: boolean; inicial?: Disciplina | null }) {
  const [disciplina, setDisciplina] = useState<Disciplina | "todas">(inicial ?? "todas");
  const [busca, setBusca] = useState("");

  const secoes = useMemo(() => {
    const termo = normalizar(busca.trim());
    return SECOES.filter((s) => disciplina === "todas" || s.disciplina === disciplina)
      .map((s) => ({
        ...s,
        formulas: termo
          ? s.formulas.filter(
              (f) =>
                normalizar(f.nome).includes(termo) ||
                normalizar(s.titulo).includes(termo) ||
                normalizar(f.nota ?? "").includes(termo),
            )
          : s.formulas,
      }))
      .filter((s) => s.formulas.length > 0);
  }, [disciplina, busca]);

  return (
    <div className="flex flex-col gap-4">
      <div className={`flex flex-col gap-3 ${compacto ? "" : "sm:flex-row sm:items-center"}`}>
        <label className="relative flex-1">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar: cadeia, Bernoulli, por partes…"
            className="h-10 w-full rounded-xl border border-input bg-background pl-9 pr-3 text-sm outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-questly-blue focus:ring-4 focus:ring-questly-blue/10"
          />
        </label>
        <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-0.5">
          {(["todas", ...DISCIPLINAS] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDisciplina(d)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-[12px] font-semibold transition-colors ${
                disciplina === d
                  ? "bg-foreground text-background"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {d === "todas" ? "Tudo" : d}
            </button>
          ))}
        </div>
      </div>

      {secoes.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">Nenhuma fórmula encontrada para “{busca}”.</p>
      ) : (
        secoes.map((s) => (
          <section key={s.id}>
            <div className="mb-2 flex items-baseline gap-2">
              <h2 className="font-heading text-[15px] font-semibold">{s.titulo}</h2>
              {disciplina === "todas" && <span className="text-[11px] text-muted-foreground">{s.disciplina}</span>}
            </div>
            <div className={`grid grid-cols-1 gap-2.5 ${compacto ? "" : "md:grid-cols-2"}`}>
              {s.formulas.map((f) => (
                <CartaoFormula key={f.nome} f={f} />
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
