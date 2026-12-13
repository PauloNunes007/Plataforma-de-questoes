import { Fragment } from "react";
import katex from "katex";

// Mesmos 4 delimitadores do KATEX_OPTS legado (js/questao.js): $$...$$ e
// \[...\] em modo display, $...$ e \(...\) inline. LaTeX malformado não
// deve travar a página do aluno — throwOnError:false faz o KaTeX
// renderizar o trecho quebrado em vermelho em vez de lançar exceção.
//
// Código (questões de Programação): bloco cercado por três crases
// (```python ... ```) vira um bloco monoespaçado, e `trecho` entre crases vira
// <code> inline. O código é casado ANTES da matemática e nunca passa pelo
// KaTeX: um `$` ou `\(` dentro de um programa é texto, não fórmula. Nenhuma
// questão de exatas do banco usa crase, então isso não muda nada nelas.
const REGEX_DELIMITADORES =
  /```[A-Za-z0-9_+-]*[ \t]*\n?([\s\S]*?)```|`([^`\n]+)`|\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\$([^$\n]+?)\$|\\\(([\s\S]+?)\\\)/g;

type Segmento =
  | { tipo: "texto"; conteudo: string }
  | { tipo: "math"; conteudo: string; display: boolean }
  | { tipo: "codigo"; conteudo: string; bloco: boolean };

function segmentar(texto: string): Segmento[] {
  const segmentos: Segmento[] = [];
  let ultimoIndice = 0;
  let match: RegExpExecArray | null;

  const regex = new RegExp(REGEX_DELIMITADORES);
  while ((match = regex.exec(texto)) !== null) {
    if (match.index > ultimoIndice) {
      segmentos.push({ tipo: "texto", conteudo: texto.slice(ultimoIndice, match.index) });
    }
    if (match[1] != null) {
      segmentos.push({ tipo: "codigo", conteudo: match[1].replace(/\n$/, ""), bloco: true });
    } else if (match[2] != null) {
      segmentos.push({ tipo: "codigo", conteudo: match[2], bloco: false });
    } else {
      const displayMath = match[3] ?? match[4];
      const inlineMath = match[5] ?? match[6];
      if (displayMath != null) {
        segmentos.push({ tipo: "math", conteudo: displayMath, display: true });
      } else {
        segmentos.push({ tipo: "math", conteudo: inlineMath as string, display: false });
      }
    }
    ultimoIndice = regex.lastIndex;
  }
  if (ultimoIndice < texto.length) {
    segmentos.push({ tipo: "texto", conteudo: texto.slice(ultimoIndice) });
  }
  return segmentos;
}

export function MathText({ text, className }: { text: string | null | undefined; className?: string }) {
  if (!text) return null;
  const segmentos = segmentar(text);

  return (
    <span className={className} style={{ whiteSpace: "pre-wrap" }}>
      {segmentos.map((seg, i) => {
        if (seg.tipo === "texto") {
          return <Fragment key={i}>{seg.conteudo}</Fragment>;
        }
        if (seg.tipo === "codigo") {
          return seg.bloco ? (
            // bloco de programa: rola de lado sozinho (linha longa não pode
            // empurrar a página no celular) e nunca quebra linha — em Python a
            // indentação É a sintaxe, e quebrar mudaria o que o código diz.
            // <span> em bloco, não <pre>: o MathText pode morar dentro de um
            // <p>, e <pre> ali é HTML inválido (erro de hidratação).
            <span
              key={i}
              className="rolagem-x my-2 block max-w-full rounded-lg border border-border bg-muted/60 px-3.5 py-3 font-mono text-[0.86em] leading-relaxed text-foreground"
              style={{ whiteSpace: "pre" }}
            >
              <code>{seg.conteudo}</code>
            </span>
          ) : (
            <code
              key={i}
              className="rounded-md border border-border bg-muted/60 px-1.5 py-px font-mono text-[0.88em] text-foreground"
            >
              {seg.conteudo}
            </code>
          );
        }
        const html = katex.renderToString(seg.conteudo, {
          throwOnError: false,
          displayMode: seg.display,
        });
        return seg.display ? (
          // equação longa/matriz não deve forçar a página inteira a rolar
          // de lado num celular — ela rola sozinha dentro dessa div.
          // `rolagem-x` em vez de `overflow-x-auto`: o gesto para aqui em vez
          // de arrastar a questão atrás, e a barra não fica desenhada por
          // baixo de toda fórmula em bloco (eram várias por enunciado).
          <div key={i} className="rolagem-x max-w-full" dangerouslySetInnerHTML={{ __html: html }} />
        ) : (
          <span key={i} dangerouslySetInnerHTML={{ __html: html }} />
        );
      })}
    </span>
  );
}
