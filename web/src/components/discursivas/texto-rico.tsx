import { Fragment } from "react";
import { MathText } from "@/components/questao/math-text";

// Enunciados e resoluções discursivas são mais longos que os de múltipla
// escolha: têm itens (a)/(b), parágrafos, **destaques** e listas. O MathText
// sozinho renderiza tudo num bloco `pre-wrap`, o que deixava a resolução
// comentada parecendo um muro de texto. Aqui o texto é dividido em
// parágrafos (linha em branco) e linhas de lista ("- "), e cada pedaço passa
// pelo MathText — a matemática continua com o renderizador de sempre.
//
// Markdown mínimo de propósito (só **negrito**): é o que o autor precisa pra
// marcar "**(a)**", e um parser completo seria superfície de bug à toa.

function Negrito({ texto }: { texto: string }) {
  const partes = texto.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {partes.map((p, i) =>
        p.startsWith("**") && p.endsWith("**") && p.length > 4 ? (
          <strong key={i} className="font-semibold text-foreground">
            <MathText text={p.slice(2, -2)} />
          </strong>
        ) : (
          <Fragment key={i}>{p && <MathText text={p} />}</Fragment>
        ),
      )}
    </>
  );
}

// Bloco de código cercado (```python ... ```) é separado ANTES da divisão em
// parágrafos e vai inteiro pro MathText: uma linha em branco dentro de um
// programa não pode partir o bloco ao meio, e o `**` de potência do Python não
// pode virar negrito.
function separarBlocosDeCodigo(texto: string): string[] {
  return texto.split(/(```[\s\S]*?```)/g);
}

export function TextoRico({ texto, className = "" }: { texto: string | null | undefined; className?: string }) {
  if (!texto) return null;
  const paragrafos = separarBlocosDeCodigo(texto).flatMap((pedaco) =>
    pedaco.startsWith("```")
      ? [pedaco]
      : pedaco.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean),
  );

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      {paragrafos.map((p, i) => {
        if (p.startsWith("```")) {
          return (
            <div key={i} className="min-w-0">
              <MathText text={p} />
            </div>
          );
        }
        const linhas = p.split("\n");
        const ehLista = linhas.every((l) => /^\s*[-•]\s+/.test(l));
        if (ehLista) {
          return (
            <ul key={i} className="flex flex-col gap-1.5 pl-1">
              {linhas.map((l, j) => (
                <li key={j} className="flex gap-2">
                  <span className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-40" />
                  <span className="min-w-0">
                    <Negrito texto={l.replace(/^\s*[-•]\s+/, "")} />
                  </span>
                </li>
              ))}
            </ul>
          );
        }
        return (
          <div key={i} className="min-w-0">
            <Negrito texto={p} />
          </div>
        );
      })}
    </div>
  );
}
