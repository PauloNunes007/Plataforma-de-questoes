"use client";

// Histórico de uma questão discursiva (2026-12-12, a pedido: "quando eu clico
// numa questão que eu já fiz, quero ver tudo que eu fiz — o que errei, o que a
// IA falou, um resuminho"). Tudo aqui é LEITURA do que já foi salvo em
// `respostas_discursivas`: nenhuma chamada nova à IA, nenhum custo.
//
// O "resumo" é aritmética sobre as tentativas (primeira × melhor × última) e
// sobre a rubrica da última: os critérios que ainda não saíram inteiros viram
// "o que falta". Não é texto gerado — é o mesmo veredito, reorganizado.

import { useState } from "react";
import {
  AlertTriangle,
  CalendarDays,
  Check,
  ChevronDown,
  Clock,
  Lightbulb,
  Minus,
  PenLine,
  Sparkles,
  ThumbsUp,
  TrendingDown,
  TrendingUp,
  X,
  XCircle,
} from "lucide-react";
import { MathText } from "@/components/questao/math-text";
import { NotaAnel } from "@/components/discursivas/nota-anel";
import type { TentativaDetalhe } from "@/lib/discursivas/dados";
import {
  faixaDaNota,
  formatarNota,
  pontosDoCriterio,
  type CriterioRubrica,
  type NivelCriterio,
} from "@/lib/discursivas/tipos";

function dataLonga(iso: string): string {
  return new Date(iso).toLocaleDateString("pt-BR", { day: "numeric", month: "short", year: "numeric" });
}

function duracao(seg: number | null): string | null {
  if (!seg) return null;
  const m = Math.round(seg / 60);
  return m < 1 ? "<1 min" : `${m} min`;
}

const NIVEL: Record<NivelCriterio, { Icone: typeof Check; cor: string; rotulo: string }> = {
  total: { Icone: Check, cor: "bg-questly-green-light text-questly-green-dark", rotulo: "Fez" },
  parcial: { Icone: Minus, cor: "bg-questly-gold-light text-questly-gold-dark", rotulo: "Parcial" },
  nenhum: { Icone: X, cor: "bg-questly-red-light text-questly-red-dark", rotulo: "Não fez" },
};

export function HistoricoQuestao({
  historico,
  rubrica,
  onRefazer,
}: {
  historico: TentativaDetalhe[];
  rubrica: CriterioRubrica[];
  onRefazer: () => void;
}) {
  // historico vem do mais novo pro mais velho.
  const ultima = historico[0];
  const primeira = historico[historico.length - 1];
  const melhor = historico.reduce((b, t) => (t.nota / t.nota_maxima > b.nota / b.nota_maxima ? t : b), ultima);
  const delta = historico.length > 1 ? ultima.nota - primeira.nota : null;

  const porId = new Map(ultima.avaliacao.map((a) => [a.criterio_id, a.nivel]));
  const faltando = rubrica.filter((c) => (porId.get(c.id) ?? "nenhum") !== "total");
  // Critério que já saiu inteiro numa tentativa e escorregou na última.
  const jaAcertou = new Set(
    historico.slice(1).flatMap((t) => t.avaliacao.filter((a) => a.nivel === "total").map((a) => a.criterio_id)),
  );

  const [aberta, setAberta] = useState<string | null>(ultima.id);

  return (
    <div className="flex flex-col gap-4">
      {/* Resumo */}
      <section className="surface overflow-hidden rounded-2xl">
        <div className="flex items-center gap-4 border-b border-border p-5">
          <NotaAnel nota={melhor.nota} max={melhor.nota_maxima} tamanho={84} />
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Sua melhor nota</p>
            <p className="mt-0.5 font-heading text-[20px] font-semibold">{faixaDaNota(melhor.nota, melhor.nota_maxima).rotulo}</p>
            <p className="mt-1 text-[12.5px] text-muted-foreground">
              {historico.length} {historico.length === 1 ? "tentativa" : "tentativas"} · primeira em {dataLonga(primeira.created_at)}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-3 divide-x divide-border text-center">
          {[
            { r: "1ª tentativa", v: formatarNota(primeira.nota) },
            { r: "Última", v: formatarNota(ultima.nota) },
            {
              r: "Evolução",
              v: delta == null ? "—" : `${delta > 0 ? "+" : ""}${formatarNota(delta)}`,
              cor: delta == null ? "" : delta > 0 ? "text-questly-green-dark" : delta < 0 ? "text-questly-red-dark" : "",
              Icone: delta == null || delta === 0 ? null : delta > 0 ? TrendingUp : TrendingDown,
            },
          ].map((k) => (
            <div key={k.r} className="px-2 py-3">
              <p className={`tnum flex items-center justify-center gap-1 font-heading text-[19px] font-semibold ${k.cor ?? ""}`}>
                {k.Icone && <k.Icone size={15} />}
                {k.v}
              </p>
              <p className="text-[11.5px] text-muted-foreground">{k.r}</p>
            </div>
          ))}
        </div>
      </section>

      {/* O que falta */}
      <section className="surface rounded-2xl p-5">
        <p className="text-[14px] font-semibold">{faltando.length === 0 ? "Na última você fez tudo" : "O que ainda falta"}</p>
        {faltando.length === 0 ? (
          <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
            Todos os critérios da rubrica saíram inteiros. Refaça daqui a alguns dias pra ver se ficou.
          </p>
        ) : (
          <ul className="mt-3 flex flex-col gap-2">
            {faltando.map((c) => {
              const n = porId.get(c.id) ?? "nenhum";
              const info = NIVEL[n];
              return (
                <li key={c.id} className="flex items-start gap-2.5 text-[13px] leading-relaxed">
                  <span className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md ${info.cor}`}>
                    <info.Icone size={12} strokeWidth={2.6} />
                  </span>
                  <span className="min-w-0 flex-1">
                    {c.item && <span className="mr-1 font-semibold">({c.item})</span>}
                    <MathText text={c.descricao} />
                    <span className="ml-1 text-[11.5px] text-muted-foreground">
                      · {formatarNota(pontosDoCriterio(c, n))}/{formatarNota(c.pontos)}
                      {jaAcertou.has(c.id) ? " · você já acertou isso antes" : ""}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        )}
        <button
          type="button"
          onClick={onRefazer}
          className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-xl bg-questly-purple-deep px-4 text-[13px] font-semibold text-white hover:brightness-110"
        >
          <PenLine size={15} /> Resolver de novo
        </button>
      </section>

      {/* Cada tentativa */}
      <section className="flex flex-col gap-2.5">
        <p className="px-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Todas as tentativas</p>
        {historico.map((t, i) => (
          <CartaoTentativa
            key={t.id}
            t={t}
            numero={historico.length - i}
            rubrica={rubrica}
            aberta={aberta === t.id}
            onAlternar={() => setAberta((a) => (a === t.id ? null : t.id))}
          />
        ))}
      </section>
    </div>
  );
}

function CartaoTentativa({
  t,
  numero,
  rubrica,
  aberta,
  onAlternar,
}: {
  t: TentativaDetalhe;
  numero: number;
  rubrica: CriterioRubrica[];
  aberta: boolean;
  onAlternar: () => void;
}) {
  const porId = new Map(t.avaliacao.map((a) => [a.criterio_id, a]));
  const tempo = duracao(t.tempo_gasto_seg);
  return (
    <article className="surface overflow-hidden rounded-2xl">
      <button type="button" onClick={onAlternar} aria-expanded={aberta} className="flex w-full items-center gap-3 px-4 py-3 text-left">
        <NotaAnel nota={t.nota} max={t.nota_maxima} tamanho={40} espessura={4} />
        <div className="min-w-0 flex-1">
          <p className="text-[13.5px] font-semibold">
            Tentativa {numero}
            <span className="ml-1.5 font-normal text-muted-foreground">
              · {formatarNota(t.nota)} de {formatarNota(t.nota_maxima)}
            </span>
          </p>
          <p className="flex flex-wrap items-center gap-x-2.5 text-[11.5px] text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <CalendarDays size={11} /> {dataLonga(t.created_at)}
            </span>
            {tempo && (
              <span className="inline-flex items-center gap-1">
                <Clock size={11} /> {tempo}
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              {t.modo === "ia" ? <Sparkles size={11} /> : <Check size={11} />}
              {t.modo === "ia" ? "Corrigida por IA" : "Autocorreção"}
              {t.ajustada ? " · ajustada" : ""}
            </span>
            {t.daProva && <span>· em prova</span>}
          </p>
        </div>
        <ChevronDown size={17} className={`shrink-0 text-muted-foreground transition-transform ${aberta ? "rotate-180" : ""}`} />
      </button>

      {aberta && (
        <div className="flex flex-col gap-4 border-t border-border px-4 py-4">
          {t.feedback && (
            <div className="flex flex-col gap-3">
              {(t.feedback.legibilidade === "ruim" || t.feedback.legibilidade === "parcial") && (
                <p className="flex items-start gap-2 rounded-xl bg-questly-orange-light px-3 py-2 text-[12px] text-questly-orange-dark">
                  <AlertTriangle size={14} className="mt-0.5 shrink-0" /> A foto estava difícil de ler em alguns trechos.
                </p>
              )}
              <div className="text-[13.5px] leading-relaxed">
                <MathText text={t.feedback.resumo} />
              </div>
              {t.feedback.erros.length > 0 && (
                <div>
                  <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-questly-red-dark">
                    <XCircle size={13} /> Onde perdeu pontos
                  </p>
                  <ul className="flex flex-col gap-1.5">
                    {t.feedback.erros.map((e, i) => (
                      <li key={i} className="rounded-xl bg-questly-red-light/60 px-3 py-2 text-[12.5px] leading-relaxed">
                        <span className="font-semibold">
                          <MathText text={e.onde} />:
                        </span>{" "}
                        <MathText text={e.explicacao} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {t.feedback.pontos_fortes.length > 0 && (
                <div>
                  <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-questly-green-dark">
                    <ThumbsUp size={13} /> Mandou bem
                  </p>
                  <ul className="flex flex-col gap-1 text-[12.5px] leading-relaxed">
                    {t.feedback.pontos_fortes.map((p, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="mt-[0.55em] size-1.5 shrink-0 rounded-full bg-questly-green" />
                        <MathText text={p} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {t.feedback.dica && (
                <p className="flex items-start gap-2 rounded-xl bg-questly-gold-light px-3 py-2.5 text-[12.5px] leading-relaxed">
                  <Lightbulb size={15} className="mt-0.5 shrink-0 text-questly-gold-dark" />
                  <span>
                    <strong className="font-semibold">Dica: </strong>
                    <MathText text={t.feedback.dica} />
                  </span>
                </p>
              )}
            </div>
          )}

          {t.avaliacao.length > 0 && (
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Rubrica</p>
              <ul className="flex flex-col divide-y divide-border rounded-xl border border-border">
                {rubrica.map((c) => {
                  const a = porId.get(c.id);
                  const n: NivelCriterio = a?.nivel ?? "nenhum";
                  const info = NIVEL[n];
                  return (
                    <li key={c.id} className="flex items-start gap-2.5 px-3 py-2.5">
                      <span className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md ${info.cor}`} title={info.rotulo}>
                        <info.Icone size={12} strokeWidth={2.6} />
                      </span>
                      <div className="min-w-0 flex-1 text-[12.5px] leading-relaxed">
                        {c.item && <span className="mr-1 font-semibold">({c.item})</span>}
                        <MathText text={c.descricao} />
                        {a?.comentario && (
                          <p className="mt-0.5 text-[12px] text-muted-foreground">
                            <MathText text={a.comentario} />
                          </p>
                        )}
                      </div>
                      <span className="tnum shrink-0 text-[12px] font-semibold text-muted-foreground">
                        {formatarNota(pontosDoCriterio(c, n))}/{formatarNota(c.pontos)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {(t.respostaTexto || t.fotos.length > 0) && (
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">O que você entregou</p>
              {t.respostaTexto && (
                <div className="rounded-xl bg-muted/50 px-3.5 py-3 text-[13.5px] leading-relaxed">
                  <MathText text={t.respostaTexto} />
                </div>
              )}
              {t.fotos.length > 0 && (
                <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {t.fotos.map((url, i) => (
                    <a key={url} href={url} target="_blank" rel="noreferrer" className="block">
                      {/* eslint-disable-next-line @next/next/no-img-element -- URL assinada do bucket privado */}
                      <img src={url} alt={`Página ${i + 1}`} className="aspect-[3/4] w-full rounded-xl border border-border object-cover" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </article>
  );
}
