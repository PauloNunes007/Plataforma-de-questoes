"use client";

// Retrospectiva do semestre, em formato de "stories" (estilo Wrapped):
// tela cheia, um número por vez, toque à direita avança e à esquerda volta,
// setas do teclado também. O último cartão é o resumo pra compartilhar (a
// imagem sai de /retrospectiva/imagem, gerada no servidor com os MESMOS
// números) e, pra quem é Pro, a carta do professor escrita pela IA.

import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Download, Lock, Share2, Sparkles, X } from "lucide-react";
import { ProBadge } from "@/components/plano/pro-ui";
import { gerarCartaRetrospectivaAction } from "@/lib/retrospectiva/actions";
import {
  DIAS_SEMANA,
  MIN_QUESTOES_RETRO,
  faixaHora,
  formatarDiaCurto,
  pct,
  type Periodo,
  type Retrospectiva,
} from "@/lib/retrospectiva/calc";

type Slide = { id: string; fundo: string; conteudo: React.ReactNode };

const FUNDOS = [
  "linear-gradient(160deg,#1f1546 0%,#3b2477 55%,#5b3fc4 100%)",
  "linear-gradient(160deg,#062e22 0%,#0a855c 60%,#34d399 100%)",
  "linear-gradient(160deg,#3b0a2a 0%,#9d174d 55%,#f472b6 100%)",
  "linear-gradient(160deg,#0b1d3a 0%,#1d4ed8 60%,#60a5fa 100%)",
  "linear-gradient(160deg,#3a1d06 0%,#b45309 55%,#fbbf24 100%)",
  "linear-gradient(160deg,#111827 0%,#334155 55%,#94a3b8 100%)",
];

function Kicker({ children }: { children: React.ReactNode }) {
  return <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-white/70">{children}</p>;
}

function Grande({ children }: { children: React.ReactNode }) {
  return <p className="tnum mt-3 text-[64px] font-semibold leading-none tracking-tight sm:text-[88px]">{children}</p>;
}

function Frase({ children }: { children: React.ReactNode }) {
  return <p className="mt-5 max-w-md text-[19px] leading-snug text-white/90 text-balance sm:text-[22px]">{children}</p>;
}

export function RetrospectivaView({
  retro,
  periodos,
  ehPro,
  iaDisponivel,
}: {
  retro: Retrospectiva;
  periodos: Periodo[];
  ehPro: boolean;
  iaDisponivel: boolean;
}) {
  const reduzir = useReducedMotion();
  const [i, setI] = useState(0);
  const vazio = retro.questoes < MIN_QUESTOES_RETRO;

  const slides = useMemo<Slide[]>(() => {
    const r = retro;
    const s: Slide[] = [];
    s.push({
      id: "intro",
      fundo: FUNDOS[0],
      conteudo: (
        <>
          <Kicker>Retrospectiva {r.periodo.rotulo}</Kicker>
          <p className="mt-4 text-[40px] font-semibold leading-tight tracking-tight text-balance sm:text-[56px]">
            {vazio ? "Seu semestre mal começou" : `${r.nome}, que semestre.`}
          </p>
          <Frase>
            {vazio
              ? `Resolva pelo menos ${MIN_QUESTOES_RETRO} questões neste semestre e a sua retrospectiva aparece aqui.`
              : "Tudo o que você estudou no Expectrum, em alguns números. Toque pra avançar."}
          </Frase>
          <div className="mt-8 flex flex-wrap gap-2" onClick={(e) => e.stopPropagation()}>
            {periodos.map((p) => (
              <Link
                key={p.rotulo}
                href={`/retrospectiva?periodo=${p.ano}-${p.semestre}`}
                className={`rounded-full px-3.5 py-1.5 text-[13px] font-semibold ${
                  p.rotulo === r.periodo.rotulo ? "bg-white text-[#1f1546]" : "bg-white/15 text-white hover:bg-white/25"
                }`}
              >
                {p.rotulo}
              </Link>
            ))}
          </div>
          {vazio && (
            <Link
              href="/questoes"
              onClick={(e) => e.stopPropagation()}
              className="mt-6 inline-flex h-11 items-center rounded-xl bg-white px-5 text-[14px] font-semibold text-[#1f1546]"
            >
              Resolver questões
            </Link>
          )}
        </>
      ),
    });
    if (vazio) return s;

    s.push({
      id: "questoes",
      fundo: FUNDOS[1],
      conteudo: (
        <>
          <Kicker>Questões resolvidas</Kicker>
          <Grande>{r.questoes.toLocaleString("pt-BR")}</Grande>
          <Frase>
            Você acertou <strong>{r.acertos.toLocaleString("pt-BR")}</strong> delas — {pct(r.taxa)} de aproveitamento.
            {r.percentil != null && r.percentil >= 50 && (
              <> No total da plataforma, você resolveu mais questões que {r.percentil}% dos alunos.</>
            )}
          </Frase>
        </>
      ),
    });

    s.push({
      id: "dias",
      fundo: FUNDOS[3],
      conteudo: (
        <>
          <Kicker>Dias de estudo</Kicker>
          <Grande>{r.diasEstudados}</Grande>
          <Frase>
            dias abrindo o caderno. A sua maior sequência foi de <strong>{r.maiorSequencia}</strong>{" "}
            {r.maiorSequencia === 1 ? "dia" : "dias seguidos"}.
          </Frase>
        </>
      ),
    });

    if (r.materias.length > 0) {
      const top = r.materias.slice(0, 4);
      const max = top[0].n;
      s.push({
        id: "materias",
        fundo: FUNDOS[2],
        conteudo: (
          <>
            <Kicker>A matéria do seu semestre</Kicker>
            <p className="mt-3 text-[40px] font-semibold leading-tight tracking-tight text-balance sm:text-[52px]">
              {top[0].nome}
            </p>
            <div className="mt-8 flex w-full max-w-md flex-col gap-3">
              {top.map((m, k) => (
                <div key={m.nome}>
                  <div className="flex justify-between text-[13.5px] text-white/90">
                    <span className="truncate pr-3">{m.nome}</span>
                    <span className="tnum shrink-0">{m.n} questões</span>
                  </div>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-white/15">
                    <motion.div
                      className="h-full rounded-full bg-white"
                      initial={reduzir ? undefined : { width: 0 }}
                      animate={{ width: `${(m.n / max) * 100}%` }}
                      transition={{ duration: 0.7, delay: 0.15 + k * 0.1 }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </>
        ),
      });
    }

    if (r.evolucao) {
      const subiu = r.evolucao.fim - r.evolucao.inicio;
      s.push({
        id: "evolucao",
        fundo: FUNDOS[1],
        conteudo: (
          <>
            <Kicker>Sua evolução</Kicker>
            <p className="tnum mt-4 flex items-baseline gap-4 text-[52px] font-semibold tracking-tight sm:text-[72px]">
              <span className="text-white/55">{pct(r.evolucao.inicio)}</span>
              <span className="text-[32px] text-white/70">→</span>
              <span>{pct(r.evolucao.fim)}</span>
            </p>
            <Frase>
              {subiu >= 0.03
                ? `Seu acerto subiu ${Math.round(subiu * 100)} pontos da primeira para a segunda metade do semestre. Isso é aprendizado de verdade.`
                : subiu <= -0.03
                  ? "Seu acerto caiu um pouco no fim — normal quando o conteúdo fica mais difícil. O próximo semestre começa daqui."
                  : "Você manteve o nível do começo ao fim, mesmo com o conteúdo ficando mais pesado."}
            </Frase>
          </>
        ),
      });
    }

    if (r.topicoForte) {
      s.push({
        id: "forte",
        fundo: FUNDOS[4],
        conteudo: (
          <>
            <Kicker>Seu ponto mais forte</Kicker>
            <p className="mt-3 text-[38px] font-semibold leading-tight tracking-tight text-balance sm:text-[50px]">
              {r.topicoForte.nome}
            </p>
            <Frase>
              {pct(r.topicoForte.taxa)} de acerto em {r.topicoForte.n} questões
              {r.topicoForte.materia ? ` de ${r.topicoForte.materia}` : ""}.
            </Frase>
          </>
        ),
      });
    }

    if (r.horaFavorita != null && r.diaSemanaFavorito != null) {
      s.push({
        id: "ritmo",
        fundo: FUNDOS[3],
        conteudo: (
          <>
            <Kicker>Seu ritmo</Kicker>
            <Grande>{faixaHora(r.horaFavorita)}</Grande>
            <Frase>
              foi o seu horário de estudo favorito, e <strong>{DIAS_SEMANA[r.diaSemanaFavorito]}</strong> o dia em que você
              mais resolveu questões.
              {r.melhorDia && (
                <>
                  {" "}
                  Seu recorde: <strong>{r.melhorDia.n} questões</strong> em {formatarDiaCurto(r.melhorDia.dia)}.
                </>
              )}
            </Frase>
          </>
        ),
      });
    }

    if (r.simulados.feitos > 0 || r.discursivas.feitas > 0) {
      s.push({
        id: "provas",
        fundo: FUNDOS[5],
        conteudo: (
          <>
            <Kicker>Treino de prova</Kicker>
            <div className="mt-6 grid w-full max-w-md grid-cols-2 gap-4">
              <div className="rounded-2xl bg-white/10 p-4">
                <p className="tnum text-[44px] font-semibold leading-none">{r.simulados.feitos}</p>
                <p className="mt-2 text-[14px] text-white/80">
                  simulados
                  {r.simulados.melhorNota != null && <> · melhor nota {r.simulados.melhorNota.toFixed(1)}</>}
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 p-4">
                <p className="tnum text-[44px] font-semibold leading-none">{r.discursivas.feitas}</p>
                <p className="mt-2 text-[14px] text-white/80">
                  discursivas
                  {r.discursivas.melhorNota != null && <> · melhor {r.discursivas.melhorNota.toFixed(1)}</>}
                </p>
              </div>
            </div>
          </>
        ),
      });
    }

    s.push({
      id: "arquetipo",
      fundo: FUNDOS[0],
      conteudo: (
        <>
          <Kicker>O seu perfil do semestre</Kicker>
          <motion.p
            initial={reduzir ? undefined : { scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 160, damping: 14, delay: 0.2 }}
            className="mt-4 text-[46px] font-semibold leading-tight tracking-tight text-balance sm:text-[64px]"
          >
            {r.arquetipo.nome}
          </motion.p>
          <Frase>{r.arquetipo.frase}</Frase>
        </>
      ),
    });

    s.push({ id: "resumo", fundo: FUNDOS[0], conteudo: <Resumo retro={r} ehPro={ehPro} iaDisponivel={iaDisponivel} /> });
    return s;
  }, [retro, vazio, periodos, reduzir, ehPro, iaDisponivel]);

  const total = slides.length;
  const avancar = useCallback(() => setI((x) => Math.min(total - 1, x + 1)), [total]);
  const voltar = useCallback(() => setI((x) => Math.max(0, x - 1)), []);

  useEffect(() => {
    function tecla(e: KeyboardEvent) {
      if (e.key === "ArrowRight") avancar();
      else if (e.key === "ArrowLeft") voltar();
    }
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [avancar, voltar]);

  const atual = slides[Math.min(i, total - 1)];
  const ultimo = i >= total - 1;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black text-white">
      <motion.div
        key={atual.id + "-fundo"}
        className="absolute inset-0"
        style={{ background: atual.fundo }}
        initial={reduzir ? undefined : { opacity: 0.4 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      />

      <div className="relative flex h-full w-full max-w-xl flex-col px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))]">
        {/* progresso */}
        <div className="flex gap-1.5">
          {slides.map((s, k) => (
            <div key={s.id} className="h-1 flex-1 overflow-hidden rounded-full bg-white/25">
              <div className={`h-full rounded-full bg-white transition-all duration-300 ${k <= i ? "w-full" : "w-0"}`} />
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-[13px] font-semibold text-white/80">Expectrum</span>
          <Link href="/dashboard" aria-label="Fechar retrospectiva" className="flex size-9 items-center justify-center rounded-full hover:bg-white/15">
            <X size={18} />
          </Link>
        </div>

        <div
          className="relative flex flex-1 cursor-pointer select-none flex-col justify-center"
          onClick={(e) => {
            if (ultimo) return;
            const r = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
            if (e.clientX - r.left < r.width * 0.3) voltar();
            else avancar();
          }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={atual.id}
              initial={reduzir ? undefined : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduzir ? undefined : { opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
              className="cursor-default"
              onClick={ultimo ? (e) => e.stopPropagation() : undefined}
            >
              {atual.conteudo}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={voltar}
            disabled={i === 0}
            aria-label="Anterior"
            className="flex size-11 items-center justify-center rounded-full bg-white/15 disabled:opacity-30"
          >
            <ChevronLeft size={20} />
          </button>
          <span className="tnum text-[12px] text-white/70">
            {i + 1} / {total}
          </span>
          <button
            type="button"
            onClick={avancar}
            disabled={ultimo}
            aria-label="Próximo"
            className="flex size-11 items-center justify-center rounded-full bg-white/15 disabled:opacity-30"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}

function Resumo({ retro: r, ehPro, iaDisponivel }: { retro: Retrospectiva; ehPro: boolean; iaDisponivel: boolean }) {
  const [carta, setCarta] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [gerando, iniciar] = useTransition();
  const urlImagem = `/retrospectiva/imagem?periodo=${r.periodo.ano}-${r.periodo.semestre}`;

  async function compartilhar() {
    try {
      const resp = await fetch(urlImagem);
      const blob = await resp.blob();
      const arquivo = new File([blob], `retrospectiva-${r.periodo.rotulo}.png`, { type: "image/png" });
      if (navigator.canShare?.({ files: [arquivo] })) {
        await navigator.share({ files: [arquivo], title: `Meu semestre ${r.periodo.rotulo} no Expectrum` });
        return;
      }
    } catch {
      // cancelado ou sem suporte: cai pro download
    }
    window.location.href = urlImagem;
  }

  function gerarCarta() {
    setErro(null);
    iniciar(async () => {
      const res = await gerarCartaRetrospectivaAction(`${r.periodo.ano}-${r.periodo.semestre}`);
      if (res.ok) setCarta(res.texto);
      else setErro(res.erro);
    });
  }

  const cards: [string, string][] = [
    ["Questões", r.questoes.toLocaleString("pt-BR")],
    ["Acerto", pct(r.taxa)],
    ["Dias", String(r.diasEstudados)],
    ["Sequência", String(r.maiorSequencia)],
  ];

  return (
    <div className="max-h-[70dvh] overflow-y-auto pr-1">
      <Kicker>Seu semestre {r.periodo.rotulo}</Kicker>
      <p className="mt-2 text-[30px] font-semibold tracking-tight">{r.arquetipo.nome}</p>
      <div className="mt-5 grid grid-cols-2 gap-3">
        {cards.map(([k, v]) => (
          <div key={k} className="rounded-2xl bg-white/10 px-4 py-3">
            <p className="tnum text-[28px] font-semibold leading-none">{v}</p>
            <p className="mt-1.5 text-[12.5px] text-white/75">{k}</p>
          </div>
        ))}
      </div>
      {r.materias[0] && (
        <p className="mt-4 text-[14px] text-white/85">
          Matéria do semestre: <strong>{r.materias[0].nome}</strong>
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={compartilhar}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-white px-4 text-[14px] font-semibold text-[#1f1546]"
        >
          <Share2 size={16} /> Compartilhar
        </button>
        <a
          href={urlImagem}
          download={`retrospectiva-${r.periodo.rotulo}.png`}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-white/15 px-4 text-[14px] font-semibold hover:bg-white/25"
        >
          <Download size={16} /> Baixar imagem
        </a>
      </div>

      {/* Carta do professor — IA, só Pro */}
      <div className="mt-6 rounded-2xl border border-white/20 bg-white/[0.07] p-4">
        <p className="flex flex-wrap items-center gap-2 text-[14px] font-semibold">
          <Sparkles size={15} /> Carta do professor <ProBadge size="sm" />
        </p>
        {carta ? (
          <div className="mt-3 flex flex-col gap-3 text-[14.5px] leading-relaxed text-white/90">
            {carta.split(/\n+/).map((p, k) => (
              <p key={k}>{p}</p>
            ))}
          </div>
        ) : !ehPro ? (
          <>
            <p className="mt-2 text-[13px] leading-relaxed text-white/75">
              Uma carta escrita pela IA a partir do seu semestre: o que você mandou bem, onde prestar atenção e uma meta
              pro próximo. Exclusivo do Pro.
            </p>
            <Link
              href="/pro"
              className="mt-3 inline-flex h-10 items-center gap-2 rounded-xl bg-white/15 px-4 text-[13px] font-semibold hover:bg-white/25"
            >
              <Lock size={14} /> Conhecer o Pro
            </Link>
          </>
        ) : !iaDisponivel ? (
          <p className="mt-2 text-[13px] text-white/75">A IA ainda não foi ativada nesta plataforma.</p>
        ) : (
          <>
            <p className="mt-2 text-[13px] leading-relaxed text-white/75">
              A IA lê os seus números e escreve um balanço do semestre com uma meta pro próximo.
            </p>
            <button
              type="button"
              onClick={gerarCarta}
              disabled={gerando}
              className="mt-3 inline-flex h-10 items-center gap-2 rounded-xl bg-white px-4 text-[13px] font-semibold text-[#1f1546] disabled:opacity-60"
            >
              {gerando ? "Escrevendo…" : "Escrever minha carta"}
            </button>
          </>
        )}
        {erro && <p className="mt-2 text-[12.5px] text-[#fecaca]">{erro}</p>}
      </div>
    </div>
  );
}
