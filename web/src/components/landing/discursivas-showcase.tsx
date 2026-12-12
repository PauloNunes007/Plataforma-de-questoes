"use client";

// Seção "Discursivas" da landing. Prova de exatas na federal é discursiva —
// quem só treina marcando X chega na prova sem saber escrever a conta. A
// seção mostra o fluxo real (resolver no papel → foto → correção por rubrica)
// e deixa explícito o que é do Pro: a correção por IA. A autocorreção pelo
// gabarito é de todo mundo, e a tela diz isso sem letra miúda.

import { motion, useReducedMotion } from "framer-motion";
import { Camera, Check, FileText, Minus, PencilLine, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { ProBadge } from "@/components/plano/pro-ui";

const ETAPAS = [
  {
    icon: FileText,
    titulo: "Monte a prova e baixe o PDF",
    desc: "Escolha a disciplina e os assuntos. A gente sorteia as questões e gera a folha pronta pra imprimir, com espaço pra resolver.",
  },
  {
    icon: PencilLine,
    titulo: "Resolva no papel, como na prova",
    desc: "Desenvolvimento completo, conta por conta. Nada de marcar alternativa.",
  },
  {
    icon: Camera,
    titulo: "Fotografe e receba a nota",
    desc: "Manda a foto das folhas e sai a nota de 0 a 10, critério por critério, com onde você perdeu ponto e por quê.",
  },
];

const DISCIPLINAS = ["Cálculo I", "Cálculo II", "Cálculo III", "Álgebra Linear", "Física I", "Física II"];

// Exemplo ilustrativo do formato da correção (não é dado de aluno).
const CRITERIOS: { item: string; pontos: string; nivel: "total" | "parcial" | "nenhum" }[] = [
  { item: "Monta a integral do volume corretamente", pontos: "3,0 / 3,0", nivel: "total" },
  { item: "Resolve a integral com a substituição certa", pontos: "3,0 / 3,0", nivel: "total" },
  { item: "Aplica os limites de integração", pontos: "1,0 / 2,0", nivel: "parcial" },
  { item: "Resposta final com unidade", pontos: "0,0 / 2,0", nivel: "nenhum" },
];

export function DiscursivasShowcase() {
  const reduzir = useReducedMotion();

  return (
    <section id="discursivas" className="relative scroll-mt-16 py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 lg:grid-cols-[1fr_0.95fr]">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-questly-purple-light px-3 py-1 text-xs font-semibold text-questly-purple-dark">
            <Sparkles className="size-3.5" /> Novo · Questões e provas discursivas
          </span>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Prova de exatas é discursiva. Seu treino também deveria ser.
          </h2>
          <p className="mt-4 text-lg text-muted-foreground text-pretty">
            Questões de nível de prova com resolução comentada e rubrica de correção — a mesma lógica que o professor
            usa pra dar ponto parcial.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {DISCIPLINAS.map((d) => (
              <span key={d} className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium">
                {d}
              </span>
            ))}
          </div>

          <ol className="mt-8 flex flex-col gap-4">
            {ETAPAS.map((e, i) => {
              const Icon = e.icon;
              return (
                <motion.li
                  key={e.titulo}
                  initial={reduzir ? undefined : { opacity: 0, x: -14 }}
                  whileInView={reduzir ? undefined : { opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.45, delay: i * 0.08 }}
                  className="flex gap-4"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-questly-purple/10">
                    <Icon className="size-5 text-questly-purple" strokeWidth={1.9} />
                  </span>
                  <div>
                    <h3 className="font-semibold tracking-tight">
                      {i + 1}. {e.titulo}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground text-pretty">{e.desc}</p>
                  </div>
                </motion.li>
              );
            })}
          </ol>

          <div className="mt-8 rounded-2xl border border-border bg-muted/40 p-4 text-sm leading-relaxed">
            <p className="flex flex-wrap items-center gap-2 font-semibold">
              Correção por IA <ProBadge />
            </p>
            <p className="mt-1 text-muted-foreground text-pretty">
              A correção automática pela foto é exclusiva do plano Pro. No plano grátis você monta a prova, baixa o PDF
              e se corrige pelo gabarito comentado.
            </p>
          </div>

          <Link
            href="/login"
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-questly-purple-deep px-6 text-sm font-semibold text-white shadow-sm transition-all hover:brightness-110"
          >
            Começar a treinar discursivas
          </Link>
        </div>

        {/* Cartão de correção ilustrativo */}
        <motion.div
          initial={reduzir ? undefined : { opacity: 0, y: 24 }}
          whileInView={reduzir ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55 }}
          className="relative"
        >
          <div
            className="absolute -inset-6 -z-10 rounded-[40px] opacity-60 blur-3xl"
            style={{ background: "radial-gradient(closest-side, rgba(107,63,179,0.35), transparent)" }}
            aria-hidden
          />
          <div className="surface overflow-hidden rounded-3xl">
            <div
              className="flex items-center gap-4 p-5 text-white"
              style={{ background: "linear-gradient(135deg, #1f1546 0%, #3b2477 55%, #5b3fc4 100%)" }}
            >
              <div className="relative flex size-16 shrink-0 items-center justify-center">
                <svg viewBox="0 0 64 64" className="absolute inset-0 -rotate-90">
                  <circle cx="32" cy="32" r="27" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="6" />
                  <circle
                    cx="32"
                    cy="32"
                    r="27"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 27 * 0.7} ${2 * Math.PI * 27}`}
                  />
                </svg>
                <span className="text-lg font-semibold tabular-nums">7,0</span>
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/70">
                  Questão 2 · Cálculo I
                </p>
                <p className="mt-0.5 font-semibold">Volume de sólido de revolução</p>
                <p className="mt-0.5 text-xs text-white/70">Corrigida por IA a partir da foto</p>
              </div>
            </div>
            <ul className="divide-y divide-border">
              {CRITERIOS.map((c) => (
                <li key={c.item} className="flex items-center gap-3 px-5 py-3">
                  <span
                    className={`flex size-6 shrink-0 items-center justify-center rounded-full ${
                      c.nivel === "total"
                        ? "bg-questly-green-light text-questly-green-dark"
                        : c.nivel === "parcial"
                          ? "bg-questly-gold-light text-questly-gold-dark"
                          : "bg-questly-red-light text-questly-red-dark"
                    }`}
                  >
                    {c.nivel === "total" ? <Check className="size-3.5" /> : c.nivel === "parcial" ? <Minus className="size-3.5" /> : <X className="size-3.5" />}
                  </span>
                  <span className="min-w-0 flex-1 text-sm">{c.item}</span>
                  <span className="text-xs font-semibold tabular-nums text-muted-foreground">{c.pontos}</span>
                </li>
              ))}
            </ul>
            <div className="border-t border-border bg-questly-red-light/40 px-5 py-3 text-sm leading-relaxed">
              <span className="font-semibold">Onde perdeu ponto:</span> trocou o limite superior de 2 para 4 na
              substituição e esqueceu a unidade (cm³) na resposta.
            </div>
          </div>
          <p className="mt-3 text-center text-xs text-muted-foreground">Exemplo ilustrativo do formato da correção.</p>
        </motion.div>
      </div>
    </section>
  );
}
