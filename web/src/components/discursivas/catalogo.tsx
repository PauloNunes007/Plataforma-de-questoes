"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Clock,
  History,
  PenLine,
  RotateCcw,
  Sparkles,
  Target,
} from "lucide-react";
import { MathText } from "@/components/questao/math-text";
import { NotaAnel } from "@/components/discursivas/nota-anel";
import type { CatalogoDiscursivas, MateriaCatalogo } from "@/lib/discursivas/dados";
import { formatarNota, rotuloDificuldade } from "@/lib/discursivas/tipos";

const COR_DIF: Record<string, string> = {
  facil: "bg-questly-green-light text-questly-green-dark",
  medio: "bg-questly-gold-light text-questly-gold-dark",
  dificil: "bg-questly-red-light text-questly-red-dark",
};

function quando(iso: string): string {
  const d = new Date(iso);
  const hoje = new Date();
  const ontem = new Date();
  ontem.setDate(hoje.getDate() - 1);
  if (d.toDateString() === hoje.toDateString()) return "hoje";
  if (d.toDateString() === ontem.toDateString()) return "ontem";
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
}

function Passos() {
  const passos = [
    { Icone: PenLine, titulo: "Resolva", texto: "No papel, como na prova — ou digitando com o teclado de fórmulas." },
    { Icone: Camera, titulo: "Fotografe", texto: "Mande a foto da folha. Até 4 páginas por questão." },
    { Icone: Sparkles, titulo: "Receba a correção", texto: "Critério por critério, com nota, onde errou e o porquê." },
  ];
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {passos.map(({ Icone, titulo, texto }, i) => (
        <div key={titulo} className="flex gap-3 rounded-2xl bg-white/[0.07] p-3.5 ring-1 ring-white/10">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
            <Icone size={17} strokeWidth={2} />
          </span>
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-white">
              <span className="mr-1 text-white/50">{i + 1}.</span>
              {titulo}
            </p>
            <p className="mt-0.5 text-[12px] leading-snug text-white/70">{texto}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function Resumo({ dados }: { dados: CatalogoDiscursivas }) {
  const { resumo, cotaIa } = dados;
  const tiles = [
    { rotulo: "Questões resolvidas", valor: String(resumo.resolvidas), Icone: CheckCircle2 },
    {
      rotulo: "Aproveitamento",
      valor: resumo.aproveitamento == null ? "—" : `${Math.round(resumo.aproveitamento * 100)}%`,
      Icone: Target,
    },
    {
      rotulo: cotaIa.disponivel && cotaIa.pro ? "Correções por IA hoje" : "Correção por IA",
      valor: !cotaIa.disponivel
        ? "em breve"
        : !cotaIa.pro
          ? "Exclusivo Pro"
          : `${Math.max(0, cotaIa.limite - cotaIa.usadas)}/${cotaIa.limite}`,
      Icone: Sparkles,
    },
  ];
  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-3">
      {tiles.map(({ rotulo, valor, Icone }) => (
        <div key={rotulo} className="rounded-2xl bg-white/[0.07] px-3 py-3 ring-1 ring-white/10 sm:px-4">
          <Icone size={15} strokeWidth={2} className="text-white/60" />
          <p className="mt-2 font-heading text-[20px] font-semibold tabular-nums text-white sm:text-[22px]">{valor}</p>
          <p className="text-[11px] leading-tight text-white/60 sm:text-[12px]">{rotulo}</p>
        </div>
      ))}
    </div>
  );
}

function CartaoQuestao({ q }: { q: MateriaCatalogo["topicos"][number]["questoes"][number] }) {
  const dif = rotuloDificuldade(q.dificuldade);
  const feita = q.melhorNota != null && q.notaMaxima != null;
  return (
    <Link
      href={`/discursivas/${q.id}`}
      className="group surface surface-interativa flex items-start gap-3.5 p-4 transition-all hover:border-questly-purple/40"
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <p className="text-[14px] font-semibold leading-snug">{q.titulo}</p>
          {dif && (
            <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${COR_DIF[q.dificuldade ?? ""] ?? ""}`}>
              {dif}
            </span>
          )}
          {q.instituicao && (
            <span className="rounded-full bg-muted px-2 py-0.5 text-[10.5px] font-semibold text-muted-foreground">
              {q.instituicao}
              {q.ano ? ` ${q.ano}` : ""}
            </span>
          )}
        </div>
        <div className="mt-1.5 line-clamp-2 text-[12.5px] leading-relaxed text-muted-foreground [&_.katex]:text-[1em]">
          <MathText text={q.previa.replace(/\$\$/g, "$")} />
        </div>
        <div className="mt-2.5 flex items-center gap-3 text-[11.5px] text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Clock size={12} strokeWidth={2} /> ~{q.tempoEstimadoMin} min
          </span>
          {q.tentativas > 0 && (
            <span className="inline-flex items-center gap-1">
              <RotateCcw size={12} strokeWidth={2} /> {q.tentativas} {q.tentativas === 1 ? "tentativa" : "tentativas"}
            </span>
          )}
        </div>
      </div>
      {feita ? (
        <div className="flex flex-col items-center gap-1">
          <NotaAnel nota={q.melhorNota!} max={q.notaMaxima!} tamanho={44} espessura={4} />
          <span className="text-[10px] font-medium text-muted-foreground">melhor</span>
        </div>
      ) : (
        <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-full bg-questly-purple-light px-2.5 py-1 text-[11.5px] font-semibold text-questly-purple-dark transition-transform group-hover:translate-x-0.5">
          Resolver <ArrowRight size={13} strokeWidth={2.2} />
        </span>
      )}
    </Link>
  );
}

export function CatalogoDiscursivasView({ dados }: { dados: CatalogoDiscursivas }) {
  const [materiaId, setMateriaId] = useState<string | null>(dados.materias[0]?.id ?? null);
  const materia = useMemo(
    () => dados.materias.find((m) => m.id === materiaId) ?? dados.materias[0] ?? null,
    [dados.materias, materiaId],
  );

  return (
    <div className="flex flex-col gap-6">
      {/* Capa — escura nos dois temas, como o AcaoCard da home (é capa, não card) */}
      <section
        className="relative overflow-hidden rounded-3xl p-5 shadow-lg sm:p-7"
        style={{ background: "linear-gradient(135deg, #2b1d5c 0%, #4a2a8a 55%, #6b3fb3 100%)" }}
      >
        <svg
          className="pointer-events-none absolute -right-10 -top-10 h-64 w-64 text-white/[0.06]"
          viewBox="0 0 100 100"
          aria-hidden
        >
          <text x="10" y="80" fontSize="90" fontFamily="serif" fill="currentColor">
            ∫
          </text>
        </svg>
        <div className="relative flex flex-col gap-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.1em] text-white">
              <Sparkles size={12} strokeWidth={2.2} /> Novo · Modo prova discursiva
            </span>
            <h2 className="mt-3 max-w-[560px] font-heading text-[24px] font-semibold leading-tight text-white sm:text-[28px]">
              Treine do jeito que a prova cobra: com desenvolvimento.
            </h2>
            <p className="mt-1.5 max-w-[560px] text-[13.5px] leading-relaxed text-white/75">
              Cada questão vem com rubrica de correção. Você recebe nota por critério — igual a banca dá — e vê exatamente
              onde perdeu ponto.
            </p>
          </div>
          <Passos />
          <Resumo dados={dados} />
        </div>
      </section>

      {!dados.disponivel || dados.materias.length === 0 ? (
        <div className="surface flex flex-col items-center gap-3 px-6 py-12 text-center">
          <PenLine size={22} className="text-muted-foreground" />
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            {dados.disponivel
              ? "Ainda não há questões discursivas cadastradas. Elas aparecem aqui assim que forem publicadas."
              : "As questões discursivas ainda estão sendo instaladas na plataforma. Volte em breve!"}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="flex min-w-0 flex-col gap-5">
            {/* Seletor de disciplina */}
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
              {dados.materias.map((m) => {
                const ativa = m.id === materia?.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMateriaId(m.id)}
                    className={`shrink-0 rounded-xl border px-3.5 py-2 text-left transition-all ${
                      ativa
                        ? "border-questly-purple bg-questly-purple-light text-questly-purple-dark shadow-sm"
                        : "border-border bg-card text-foreground hover:border-questly-purple/40"
                    }`}
                  >
                    <span className="block text-[13px] font-semibold">{m.nome}</span>
                    <span className={`block text-[11px] ${ativa ? "opacity-80" : "text-muted-foreground"}`}>
                      {m.resolvidas}/{m.total} resolvidas{m.minha ? " · sua" : ""}
                    </span>
                  </button>
                );
              })}
            </div>

            {materia &&
              materia.topicos.map((t) => (
                <section key={t.id}>
                  <div className="mb-2.5 flex items-baseline justify-between gap-3">
                    <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                      {t.ordem ? `${t.ordem}. ` : ""}
                      {t.nome}
                    </h3>
                    <span className="text-[11px] text-muted-foreground">
                      {t.questoes.length} {t.questoes.length === 1 ? "questão" : "questões"}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-3">
                    {t.questoes.map((q) => (
                      <CartaoQuestao key={q.id} q={q} />
                    ))}
                  </div>
                </section>
              ))}
          </div>

          <aside className="flex flex-col gap-4">
            <div className="surface p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                <History size={13} strokeWidth={2} /> Últimas correções
              </p>
              {dados.historico.length === 0 ? (
                <p className="mt-3 text-[12.5px] leading-relaxed text-muted-foreground">
                  Suas notas aparecem aqui. Comece por uma questão fácil pra pegar o jeito da rubrica.
                </p>
              ) : (
                <ul className="mt-2 flex flex-col">
                  {dados.historico.map((h) => (
                    <li key={h.id}>
                      <Link
                        href={`/discursivas/${h.questaoId}`}
                        className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-muted/60"
                      >
                        <NotaAnel nota={h.nota} max={h.notaMaxima} tamanho={36} espessura={3.5} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[12.5px] font-semibold">{h.titulo}</p>
                          <p className="truncate text-[11px] text-muted-foreground">
                            {h.materiaNome ? `${h.materiaNome} · ` : ""}
                            {quando(h.createdAt)} · {h.modo === "ia" ? "IA" : "autocorreção"}
                          </p>
                        </div>
                        <span className="text-[11px] font-semibold tabular-nums text-muted-foreground">
                          {formatarNota(h.nota)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <Link
              href="/formulario"
              className="group surface surface-interativa flex items-center gap-3 p-4"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-questly-blue-light font-serif text-[18px] text-questly-blue-dark">
                Σ
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-semibold">Formulário de exatas</p>
                <p className="text-[12px] leading-snug text-muted-foreground">Derivadas, integrais, trigonometria e física.</p>
              </div>
              <ArrowRight size={16} className="text-muted-foreground/50 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
