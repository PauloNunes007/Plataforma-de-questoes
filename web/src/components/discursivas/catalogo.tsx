"use client";

// Discursivas (repasse 2026-12-12, a pedido: "tá solto um monte de questão
// aleatória… bota igual a de questões"). Agora são DOIS níveis, como o banco
// objetivo: o hub escolhe a disciplina (ou abre uma prova), e cada disciplina
// tem a própria página com os assuntos num trilho lateral e as questões do
// assunto escolhido — nada de despejar o catálogo inteiro na tela.

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Clock,
  FileText,
  History,
  Layers,
  PenLine,
  RotateCcw,
  Sparkles,
  Target,
} from "lucide-react";
import { MathText } from "@/components/questao/math-text";
import { NotaAnel } from "@/components/discursivas/nota-anel";
import { Select } from "@/components/ui/select";
import type { CatalogoDiscursivas, ItemCatalogo, MateriaCatalogo } from "@/lib/discursivas/dados";
import { formatarNota, rotuloDificuldade } from "@/lib/discursivas/tipos";
import { corDoCartao, VERNIZ_CARTAO } from "@/lib/questly/paleta-cartoes";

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

function pct(a: number, b: number) {
  return b > 0 ? Math.round((a / b) * 100) : 0;
}

// ── Peças compartilhadas ───────────────────────────────────────────────────

export function CartaoQuestao({ q }: { q: ItemCatalogo }) {
  const dif = rotuloDificuldade(q.dificuldade);
  const feita = q.melhorNota != null && q.notaMaxima != null;
  return (
    <Link
      href={`/discursivas/${q.id}`}
      className="group surface surface-interativa flex h-full items-start gap-3.5 rounded-2xl p-4 transition-all hover:border-questly-purple/40"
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
        <div className="mt-1.5 line-clamp-3 text-[12.5px] leading-relaxed text-muted-foreground [&_.katex]:text-[1em]">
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

function UltimasCorrecoes({ dados }: { dados: CatalogoDiscursivas }) {
  return (
    <div className="surface rounded-2xl p-4">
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
                <span className="text-[11px] font-semibold tabular-nums text-muted-foreground">{formatarNota(h.nota)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function AtalhoFormulario() {
  return (
    <Link href="/formulario" className="group surface surface-interativa flex items-center gap-3 rounded-2xl p-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-questly-blue-light font-serif text-[18px] text-questly-blue-dark">
        Σ
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[13.5px] font-semibold">Formulário de exatas</p>
        <p className="text-[12px] leading-snug text-muted-foreground">Derivadas, integrais, trigonometria e física.</p>
      </div>
      <ArrowRight size={16} className="text-muted-foreground/50 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

// ── Hub ────────────────────────────────────────────────────────────────────

export function CatalogoDiscursivasView({ dados }: { dados: CatalogoDiscursivas }) {
  const { resumo, cotaIa } = dados;
  // "Treinar por assunto" rola até as disciplinas e acende a grade por um
  // instante — a seção fica logo abaixo, e sem o brilho o clique parecia morto.
  const [destaque, setDestaque] = useState(false);
  const tiles = [
    { rotulo: "Questões resolvidas", valor: String(resumo.resolvidas), Icone: CheckCircle2, cor: "text-questly-green-dark" },
    {
      rotulo: "Aproveitamento",
      valor: resumo.aproveitamento == null ? "—" : `${Math.round(resumo.aproveitamento * 100)}%`,
      Icone: Target,
      cor: "text-questly-blue-dark",
    },
    {
      rotulo: cotaIa.disponivel && cotaIa.pro ? `Correções por IA usadas hoje (de ${cotaIa.limite})` : "Correção por IA",
      valor: !cotaIa.disponivel ? "em breve" : !cotaIa.pro ? "Pro" : String(cotaIa.usadas),
      Icone: Sparkles,
      cor: "text-questly-purple-dark dark:text-questly-purple",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_340px] 2xl:grid-cols-[minmax(0,1fr)_380px]">
      <div className="flex min-w-0 flex-col gap-6">
        {/* Duas portas: treinar por assunto × fazer uma prova */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <a
            href="#disciplinas"
            onClick={(e) => {
              e.preventDefault();
              const alvo = document.getElementById("disciplinas");
              alvo?.scrollIntoView({ behavior: "smooth", block: "start" });
              setDestaque(true);
              window.setTimeout(() => setDestaque(false), 1400);
            }}
            className="group relative flex min-h-[150px] flex-col justify-between overflow-hidden rounded-3xl p-5 text-white shadow-lg transition-transform hover:-translate-y-0.5"
            style={{ background: "linear-gradient(135deg, #2b1d5c 0%, #4a2a8a 55%, #6b3fb3 100%)" }}
          >
            <span className="pointer-events-none absolute -right-3 -top-10 font-serif text-[150px] leading-none text-white/[0.07]" aria-hidden>
              ∫
            </span>
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15">
              <Layers size={21} />
            </span>
            <div className="relative">
              <p className="font-heading text-[18px] font-semibold">Treinar por assunto</p>
              <p className="mt-0.5 text-[12.5px] leading-relaxed text-white/75">
                Escolha a disciplina, depois o assunto, e resolva uma questão de cada vez com correção por rubrica.
              </p>
            </div>
          </a>
          <Link
            href="/discursivas/prova"
            className="group relative flex min-h-[150px] flex-col justify-between overflow-hidden rounded-3xl p-5 text-white shadow-lg transition-transform hover:-translate-y-0.5"
            style={{ background: "linear-gradient(135deg, #1f1546 0%, #3b2477 55%, #5b3fc4 100%)" }}
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15">
              <FileText size={21} />
            </span>
            <div className="relative">
              <p className="flex items-center gap-2 font-heading text-[18px] font-semibold">
                Fazer uma prova discursiva
                <ArrowRight size={18} className="transition-transform group-hover:translate-x-0.5" />
              </p>
              <p className="mt-0.5 text-[12.5px] leading-relaxed text-white/75">
                A gente sorteia as questões e gera o PDF. Resolva no papel, mande as fotos e receba a nota final.
              </p>
            </div>
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {tiles.map(({ rotulo, valor, Icone, cor }) => (
            <div key={rotulo} className="surface rounded-2xl px-3 py-3 sm:px-4">
              <Icone size={16} strokeWidth={2} className={cor} />
              <p className="mt-2 font-heading text-[20px] font-semibold tabular-nums sm:text-[24px]">{valor}</p>
              <p className="text-[11px] leading-tight text-muted-foreground sm:text-[12px]">{rotulo}</p>
            </div>
          ))}
        </div>

        <section id="disciplinas" className={`scroll-mt-24 rounded-3xl transition-shadow duration-500 ${destaque ? "ring-2 ring-questly-purple/60 ring-offset-4 ring-offset-background" : ""}`}>
          <h2 className="mb-3 text-[13px] font-semibold uppercase tracking-wide text-muted-foreground">Escolha a disciplina</h2>
          {!dados.disponivel || dados.materias.length === 0 ? (
            <div className="surface flex flex-col items-center gap-3 rounded-2xl px-6 py-12 text-center">
              <PenLine size={22} className="text-muted-foreground" />
              <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
                {dados.disponivel
                  ? "Ainda não há questões discursivas cadastradas. Elas aparecem aqui assim que forem publicadas."
                  : "As questões discursivas ainda estão sendo instaladas na plataforma. Volte em breve!"}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {dados.materias.map((m, i) => {
                const [corA, corB] = corDoCartao(i);
                const p = pct(m.resolvidas, m.total);
                return (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: i * 0.04 }}
                  >
                    <Link
                      href={`/discursivas/materia/${m.id}`}
                      className="group relative flex h-full min-h-[132px] flex-col justify-between overflow-hidden rounded-2xl p-4 text-white shadow-md transition-transform hover:-translate-y-1 hover:shadow-lg"
                      style={{ background: `${VERNIZ_CARTAO}, linear-gradient(135deg, ${corA}, ${corB})` }}
                    >
                      <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/15" />
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-[16px] font-bold leading-tight">{m.nome}</p>
                        {m.minha && (
                          <span className="shrink-0 rounded-full bg-black/25 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wide">
                            Sua
                          </span>
                        )}
                      </div>
                      <div>
                        <p className="text-[12px] font-semibold">
                          {m.topicos.length} {m.topicos.length === 1 ? "assunto" : "assuntos"} · {m.total} questões
                        </p>
                        <div className="mt-2 flex items-center gap-2">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/25">
                            <div className="h-full rounded-full bg-white" style={{ width: `${p}%` }} />
                          </div>
                          <span className="text-[11px] font-bold tabular-nums">{m.resolvidas}/{m.total}</span>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <aside className="flex flex-col gap-4 xl:sticky xl:top-20 xl:self-start">
        <div className="surface rounded-2xl p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Como funciona</p>
          <ol className="mt-3 flex flex-col gap-3">
            {[
              { Icone: PenLine, t: "Resolva", d: "No papel, como na prova — ou digitando com o teclado de fórmulas." },
              { Icone: Camera, t: "Fotografe", d: "Mande a foto da folha. Até 4 páginas por questão." },
              { Icone: Sparkles, t: "Receba a correção", d: "Critério por critério, com nota e onde perdeu ponto." },
            ].map(({ Icone, t, d }, i) => (
              <li key={t} className="flex gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-questly-purple-light text-questly-purple-dark">
                  <Icone size={15} />
                </span>
                <div>
                  <p className="text-[13px] font-semibold">
                    <span className="mr-1 text-muted-foreground">{i + 1}.</span>
                    {t}
                  </p>
                  <p className="text-[12px] leading-snug text-muted-foreground">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <UltimasCorrecoes dados={dados} />
        <AtalhoFormulario />
      </aside>
    </div>
  );
}

// ── Página da disciplina ───────────────────────────────────────────────────

type Status = "todas" | "nao_feitas" | "feitas";
const STATUS: { id: Status; rotulo: string }[] = [
  { id: "todas", rotulo: "Todas" },
  { id: "nao_feitas", rotulo: "Não feitas" },
  { id: "feitas", rotulo: "Feitas" },
];
const DIFS = [
  { id: "facil", rotulo: "Fácil" },
  { id: "medio", rotulo: "Médio" },
  { id: "dificil", rotulo: "Difícil" },
] as const;

export function MateriaDiscursivasView({ materia }: { materia: MateriaCatalogo }) {
  const [topicoId, setTopicoId] = useState<string>("todos");
  const [status, setStatus] = useState<Status>("todas");
  const [difs, setDifs] = useState<Set<string>>(new Set());

  const passa = (q: ItemCatalogo) => {
    const feita = q.melhorNota != null;
    if (status === "feitas" && !feita) return false;
    if (status === "nao_feitas" && feita) return false;
    if (difs.size > 0 && !difs.has(q.dificuldade ?? "medio")) return false;
    return true;
  };

  const grupos = materia.topicos
    .filter((t) => topicoId === "todos" || t.id === topicoId)
    .map((t) => ({ ...t, visiveis: t.questoes.filter(passa) }))
    .filter((t) => t.visiveis.length > 0);
  const todas = materia.topicos.flatMap((t) => t.questoes);
  const proxima = grupos.flatMap((g) => g.visiveis).find((q) => q.melhorNota == null) ?? todas.find((q) => q.melhorNota == null) ?? null;
  const totalVisivel = grupos.reduce((s, g) => s + g.visiveis.length, 0);
  const feitas = todas.filter((q) => q.melhorNota != null && q.notaMaxima);
  const media = feitas.length ? feitas.reduce((s, q) => s + q.melhorNota! / q.notaMaxima!, 0) / feitas.length : null;
  const pctFeitas = pct(materia.resolvidas, materia.total);

  return (
    <div className="flex flex-col gap-5">
      {/* Placar da disciplina + a ação do momento */}
      <div className="surface flex flex-col gap-4 rounded-2xl p-5 md:flex-row md:items-center md:gap-6">
        <div className="flex items-center gap-4">
          <div className="relative size-16 shrink-0">
            <svg viewBox="0 0 36 36" className="size-16 -rotate-90">
              <circle cx="18" cy="18" r="15.5" fill="none" strokeWidth="3.5" className="stroke-muted" />
              <circle
                cx="18"
                cy="18"
                r="15.5"
                fill="none"
                strokeWidth="3.5"
                strokeLinecap="round"
                className="stroke-questly-purple"
                strokeDasharray={`${(pctFeitas / 100) * 97.4} 97.4`}
              />
            </svg>
            <span className="tnum absolute inset-0 flex items-center justify-center text-[13px] font-bold">{pctFeitas}%</span>
          </div>
          <div>
            <p className="font-heading text-[18px] font-semibold">
              {materia.resolvidas} de {materia.total} feitas
            </p>
            <p className="text-[12.5px] text-muted-foreground">
              {materia.topicos.length} assuntos
              {media != null ? ` · média das suas melhores notas ${Math.round(media * 100)}%` : " · comece por uma fácil"}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 md:ml-auto">
          <Link
            href="/discursivas/prova"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border px-4 text-[13px] font-semibold transition-colors hover:border-questly-purple/50"
          >
            <FileText size={15} /> Fazer uma prova
          </Link>
          {proxima && (
            <Link
              href={`/discursivas/${proxima.id}`}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-questly-purple-deep px-4 text-[13px] font-semibold text-white hover:brightness-110"
            >
              {materia.resolvidas === 0 ? "Começar" : "Próxima não feita"} <ArrowRight size={15} />
            </Link>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[280px_minmax(0,1fr)] 2xl:grid-cols-[320px_minmax(0,1fr)]">
        {/* Assuntos — trilho no desktop, select no celular */}
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <div className="lg:hidden">
            <Select
              value={topicoId}
              onValueChange={(v) => setTopicoId(v || "todos")}
              aria-label="Assunto"
              opcoes={[
                { value: "todos", label: "Todos os assuntos", detalhe: `${materia.total} questões` },
                ...materia.topicos.map((t) => ({
                  value: t.id,
                  label: t.nome,
                  detalhe: `${t.questoes.filter((q) => q.melhorNota != null).length}/${t.questoes.length} feitas`,
                })),
              ]}
            />
          </div>
          <nav className="surface hidden max-h-[calc(100dvh-7rem)] flex-col gap-0.5 overflow-y-auto rounded-2xl p-2 lg:flex">
            <p className="px-2.5 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Assuntos</p>
            <BotaoTopico ativo={topicoId === "todos"} onClick={() => setTopicoId("todos")} nome="Todos os assuntos" feitas={materia.resolvidas} total={materia.total} />
            {materia.topicos.map((t) => (
              <BotaoTopico
                key={t.id}
                ativo={topicoId === t.id}
                onClick={() => setTopicoId(t.id)}
                nome={t.nome}
                feitas={t.questoes.filter((q) => q.melhorNota != null).length}
                total={t.questoes.length}
              />
            ))}
          </nav>
        </aside>

        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-xl bg-muted p-1">
              {STATUS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStatus(s.id)}
                  className={`h-8 rounded-lg px-3 text-[12.5px] font-semibold transition-colors ${
                    status === s.id ? "bg-card shadow-sm" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {s.rotulo}
                </button>
              ))}
            </div>
            <div className="flex rounded-xl bg-muted p-1">
              {DIFS.map((d) => {
                const on = difs.has(d.id);
                return (
                  <button
                    key={d.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => {
                      const n = new Set(difs);
                      if (on) n.delete(d.id);
                      else n.add(d.id);
                      setDifs(n);
                    }}
                    className={`h-8 rounded-lg px-3 text-[12.5px] font-semibold transition-colors ${
                      on ? `${COR_DIF[d.id]} shadow-sm` : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {d.rotulo}
                  </button>
                );
              })}
            </div>
            <span className="ml-auto text-[12px] text-muted-foreground">
              {totalVisivel} {totalVisivel === 1 ? "questão" : "questões"}
            </span>
          </div>

          {totalVisivel === 0 ? (
            <p className="rounded-2xl border border-dashed border-border px-5 py-10 text-center text-[13.5px] text-muted-foreground">
              Nenhuma questão com esse filtro.
            </p>
          ) : (
            grupos.map((t) => {
              const feitasT = t.questoes.filter((q) => q.melhorNota != null).length;
              return (
                <section key={t.id} className="surface overflow-hidden rounded-2xl">
                  <header className="flex items-center gap-3 border-b border-border bg-muted/30 px-4 py-3 sm:px-5">
                    {t.ordem ? (
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-questly-purple-light text-[12px] font-bold text-questly-purple-dark">
                        {t.ordem}
                      </span>
                    ) : null}
                    <h3 className="min-w-0 flex-1 truncate text-[14.5px] font-semibold">{t.nome}</h3>
                    <span className="tnum shrink-0 text-[12px] text-muted-foreground">
                      {feitasT}/{t.questoes.length} feitas
                    </span>
                  </header>
                  <ul className="divide-y divide-border">
                    {t.visiveis.map((q, i) => (
                      <LinhaQuestao key={q.id} q={q} numero={i + 1} />
                    ))}
                  </ul>
                </section>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

/** Uma questão como LINHA de altura fixa: status à esquerda, título e a
 *  primeira linha do enunciado no meio, e a ação/nota sempre no mesmo lugar à
 *  direita — o olho corre a coluna da direita e acha o que falta fazer. */
function LinhaQuestao({ q, numero }: { q: ItemCatalogo; numero: number }) {
  const dif = rotuloDificuldade(q.dificuldade);
  const feita = q.melhorNota != null && q.notaMaxima != null;
  return (
    <li>
      <Link href={`/discursivas/${q.id}`} className="group flex items-center gap-3.5 px-4 py-3.5 transition-colors hover:bg-muted/40 sm:px-5">
        <span
          className={`flex size-8 shrink-0 items-center justify-center rounded-full text-[12.5px] font-bold ${
            feita ? "bg-questly-green text-white dark:text-[#0c1512]" : "bg-muted text-muted-foreground"
          }`}
        >
          {feita ? <CheckCircle2 size={16} strokeWidth={2.4} /> : numero}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-2">
            <p className="truncate text-[14px] font-semibold">{q.titulo}</p>
            {dif && (
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${COR_DIF[q.dificuldade ?? ""] ?? ""}`}>{dif}</span>
            )}
            {q.instituicao && (
              <span className="hidden shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10.5px] font-semibold text-muted-foreground sm:inline">
                {q.instituicao}
                {q.ano ? ` ${q.ano}` : ""}
              </span>
            )}
          </div>
          <div className="mt-0.5 line-clamp-1 text-[12.5px] text-muted-foreground [&_.katex]:text-[1em]">
            <MathText text={q.previa.replace(/\$\$/g, "$")} />
          </div>
        </div>
        <div className="hidden shrink-0 flex-col items-end gap-0.5 text-[11.5px] text-muted-foreground md:flex">
          <span className="inline-flex items-center gap-1">
            <Clock size={12} /> ~{q.tempoEstimadoMin} min
          </span>
          {q.tentativas > 0 && (
            <span className="inline-flex items-center gap-1">
              <RotateCcw size={12} /> {q.tentativas} {q.tentativas === 1 ? "tentativa" : "tentativas"}
            </span>
          )}
        </div>
        <div className="flex w-[92px] shrink-0 justify-end">
          {feita ? (
            <span className="flex items-center gap-2">
              <span className="tnum text-[13px] font-bold">{formatarNota(q.melhorNota!)}</span>
              <NotaAnel nota={q.melhorNota!} max={q.notaMaxima!} tamanho={34} espessura={3.5} />
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-questly-purple-light px-3 py-1.5 text-[12px] font-semibold text-questly-purple-dark transition-transform group-hover:translate-x-0.5">
              Resolver <ArrowRight size={13} strokeWidth={2.2} />
            </span>
          )}
        </div>
      </Link>
    </li>
  );
}
function BotaoTopico({
  ativo,
  onClick,
  nome,
  feitas,
  total,
}: {
  ativo: boolean;
  onClick: () => void;
  nome: string;
  feitas: number;
  total: number;
}) {
  const p = pct(feitas, total);
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-col gap-1.5 rounded-xl px-2.5 py-2 text-left transition-colors ${
        ativo ? "bg-questly-purple-light text-questly-purple-dark" : "hover:bg-muted/70"
      }`}
    >
      <span className="flex items-baseline justify-between gap-2">
        <span className="text-[13px] font-semibold leading-snug">{nome}</span>
        <span className={`shrink-0 text-[11px] tabular-nums ${ativo ? "" : "text-muted-foreground"}`}>
          {feitas}/{total}
        </span>
      </span>
      <span className="h-1 overflow-hidden rounded-full bg-foreground/10">
        <span className="block h-full rounded-full bg-questly-purple" style={{ width: `${p}%` }} />
      </span>
    </button>
  );
}
