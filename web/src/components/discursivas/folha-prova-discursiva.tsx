"use client";

// A folha da prova discursiva, do jeito que vai pro papel: cabeçalho com
// identificação, instruções e as questões numeradas, cada uma seguida de
// espaço em branco pra resolver. É desenhada fora da tela (nunca display:none
// — o html2canvas precisa do layout) e rasterizada bloco a bloco pelo mesmo
// gerador das listas e simulados (`lib/imprimir/gerar-pdf.ts`).

import { forwardRef } from "react";
import { MathText } from "@/components/questao/math-text";
import { CSS_IMPRESSAO } from "@/components/imprimir/estilos-impressao";
import type { QuestaoDaProva } from "@/lib/discursivas/provas-data";

/** Espaço de resolução por questão, em mm, proporcional ao tempo sugerido:
 *  ~6 mm por minuto, entre meia página e uma página inteira. */
function espacoMm(tempoMin: number): number {
  return Math.round(Math.min(230, Math.max(120, tempoMin * 6)));
}

/** O enunciado tem **negrito** de markdown; na folha vira texto puro. */
function semMarkdown(t: string): string {
  return t.replace(/\*\*(.+?)\*\*/g, "$1");
}

export const FolhaProvaDiscursiva = forwardRef<
  HTMLDivElement,
  {
    materiaNome: string;
    questoes: QuestaoDaProva[];
    duracaoMin: number;
    nomeAluno: string | null;
    emailAluno: string;
    data: string;
  }
>(function FolhaProvaDiscursiva({ materiaNome, questoes, duracaoMin, nomeAluno, emailAluno, data }, ref) {
  const horas = Math.floor(duracaoMin / 60);
  const minutos = duracaoMin % 60;
  const duracao = horas > 0 ? `${horas}h${minutos ? String(minutos).padStart(2, "0") : ""}` : `${minutos} min`;

  return (
    <div ref={ref} className="folha relative w-[760px] px-10 py-9">
      <style dangerouslySetInnerHTML={{ __html: CSS_IMPRESSAO }} />
      <div className="folha-conteudo">
        <header data-pdf="bloco" className="sem-quebra mb-6">
          <div className="sans flex items-baseline justify-between border-b-2 border-[#0b1016] pb-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em]">Expectrum · Prova discursiva</p>
            <p className="text-[11px] text-[#4b5563]">{data}</p>
          </div>
          <h1 className="mt-4 text-[24px] font-semibold leading-tight">{materiaNome}</h1>
          <p className="sans mt-1 text-[12px] text-[#4b5563]">
            {questoes.length} {questoes.length === 1 ? "questão" : "questões"} · duração {duracao} · cada questão vale 10 ·
            nota final = média
          </p>

          <div className="sans mt-5 grid grid-cols-[1fr_140px] gap-4 text-[12px]">
            <div className="border-b border-[#9aa3ad] pb-1">
              Nome: <span className="text-[#0b1016]">{nomeAluno ?? ""}</span>
            </div>
            <div className="border-b border-[#9aa3ad] pb-1">Nota:</div>
          </div>

          <ol className="sans mt-5 list-decimal space-y-1 rounded-md border border-[#d7dde2] bg-[#f7f8fa] py-3 pl-8 pr-4 text-[11.5px] leading-relaxed text-[#374151]">
            <li>Resolva no espaço abaixo de cada questão (ou em folhas à parte), mostrando todo o desenvolvimento.</li>
            <li>
              <strong>Escreva o número da questão</strong> ao lado de cada resolução — é por ele que a correção encontra
              a sua resposta nas fotos.
            </li>
            <li>Ao terminar, fotografe todas as folhas com boa luz e envie na tela da prova para receber a nota.</li>
          </ol>
        </header>

        <ol className="flex flex-col">
          {questoes.map((q, i) => (
            <li key={q.id} className="questao-bloco pt-4 first:pt-0">
              <div
                className="questao-miolo"
                data-pdf="bloco"
                data-pdf-espaco={espacoMm(q.tempo_estimado_min)}
                data-pdf-separador={i > 0 ? "1" : undefined}
              >
                <p className="sans mb-2 flex items-baseline gap-2 text-[12px] font-bold uppercase tracking-[0.12em]">
                  Questão {i + 1}
                  <span className="font-normal normal-case tracking-normal text-[#6b7280]">
                    {q.topicoNome ? `· ${q.topicoNome}` : ""} · 10 pontos
                  </span>
                </p>
                <div className="text-[15px] leading-[1.62]">
                  <MathText text={semMarkdown(q.enunciado)} />
                </div>
                {q.imagem_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={q.imagem_url} alt="" className="figura-enunciado mt-3 max-h-[190px] w-auto max-w-full object-contain" />
                )}
              </div>
            </li>
          ))}
        </ol>

        <p className="sans mt-10 border-t border-[#dde2e6] pt-3 text-center text-[10px] text-[#8b949e]">
          Gerado por Expectrum para {nomeAluno ? `${nomeAluno} · ` : ""}
          {emailAluno} · uso pessoal
        </p>
      </div>
    </div>
  );
});