"use client";

// Retrospectiva do semestre — "stories" no espírito do Wrapped.
//
// Repasse de 2026-12 ("muito básica, só número"): o semestre deixou de ser uma
// planilha com fundo colorido e virou uma HISTÓRIA. O que mudou:
//   • os stories andam sozinhos (barra no topo), segurar pausa, tocar à
//     esquerda/direita volta/avança — o gesto que todo mundo já conhece;
//   • número vira comparação ("dá 12 provas inteiras", "3 temporadas de
//     série") e chega contando, não estampado;
//   • um palpite no meio ("qual matéria você mais estudou?") — o aluno joga
//     antes de saber, que é o que faz o Wrapped prender;
//   • um Top 5 de matérias como lista de "mais ouvidas";
//   • o perfil do semestre é REVELADO com o brasão do arquétipo.
// Os números continuam os mesmos de `calc.ts` (recontados no servidor), e a
// imagem pra compartilhar continua vindo de /retrospectiva/imagem.

import { useCallback, useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { Check, ChevronLeft, ChevronRight, Download, Lock, Pause, Play, Share2, Sparkles, X } from "lucide-react";
import { ProBadge } from "@/components/plano/pro-ui";
import { Insignia, type NomeInsignia, type TomInsignia } from "@/components/insignias/insignia";
import { gerarCartaRetrospectivaAction } from "@/lib/retrospectiva/actions";
import {
  DIAS_SEMANA,
  MIN_QUESTOES_RETRO,
  faixaHora,
  formatarDiaCurto,
  pct,
  type ArquetipoId,
  type Periodo,
  type Retrospectiva,
} from "@/lib/retrospectiva/calc";

/** Quanto cada story fica na tela antes de andar sozinho. */
const DURACAO_MS = 6500;

type Tema = { fundo: string; a: string; b: string };

const TEMAS: Record<string, Tema> = {
  roxo: { fundo: "#160f33", a: "#7c3aed", b: "#f472b6" },
  verde: { fundo: "#04231a", a: "#10b981", b: "#a3e635" },
  rosa: { fundo: "#2a0619", a: "#ec4899", b: "#f59e0b" },
  azul: { fundo: "#06163a", a: "#3b82f6", b: "#22d3ee" },
  laranja: { fundo: "#2b1203", a: "#f97316", b: "#facc15" },
  grafite: { fundo: "#0b0f19", a: "#6366f1", b: "#14b8a6" },
};

const BRASAO: Record<ArquetipoId, { insignia: NomeInsignia; tom: TomInsignia }> = {
  atirador: { insignia: "alvo", tom: "ouro" },
  maratonista: { insignia: "raio", tom: "rubi" },
  relogio: { insignia: "cronometro", tom: "platina" },
  coruja: { insignia: "lua", tom: "prata" },
  madrugador: { insignia: "sol", tom: "ouro" },
  explorador: { insignia: "constelacao", tom: "diamante" },
  persistente: { insignia: "ascensao", tom: "esmeralda" },
  estreante: { insignia: "broto", tom: "esmeralda" },
};

function turnoDaHora(h: number): { nome: string; frase: string } {
  if (h < 5) return { nome: "Turno da coruja", frase: "Enquanto a cidade dormia, você resolvia integral." };
  if (h < 9) return { nome: "Turno do café", frase: "Questão antes de o dia começar. Respeito." };
  if (h < 13) return { nome: "Turno da manhã", frase: "Cabeça fresca, questão difícil. Estratégia de quem entende." };
  if (h < 18) return { nome: "Turno da tarde", frase: "Entre uma aula e outra, sempre cabia mais uma." };
  if (h < 22) return { nome: "Turno da noite", frase: "Janta, banho e lista. O clássico do universitário." };
  return { nome: "Turno da madrugada", frase: "Já passou das 22h e você ainda estava lá. Lendário." };
}

/* ───────────────────────────── peças visuais ───────────────────────────── */

function Fundo({ tema, reduzir }: { tema: Tema; reduzir: boolean | null }) {
  const blob = (cor: string, cls: string, dx: number, dy: number, dur: number) => (
    <motion.div
      aria-hidden
      className={`absolute rounded-full opacity-70 blur-3xl ${cls}`}
      style={{ background: cor }}
      animate={reduzir ? undefined : { x: [0, dx, 0], y: [0, dy, 0], scale: [1, 1.15, 1] }}
      transition={{ duration: dur, repeat: Infinity, ease: "easeInOut" }}
    />
  );
  return (
    <motion.div
      className="absolute inset-0 overflow-hidden"
      style={{ background: tema.fundo }}
      initial={{ opacity: 0.5 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {blob(tema.a, "-left-24 -top-24 size-[420px]", 60, 40, 9)}
      {blob(tema.b, "-bottom-32 -right-24 size-[460px]", -50, -60, 11)}
      {blob(tema.a, "left-1/3 top-1/2 size-[260px] opacity-40", 40, -30, 13)}
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
          backgroundSize: "22px 22px",
        }}
      />
    </motion.div>
  );
}

/** Número que chega contando — sem setState: o valor vive num MotionValue. */
function Contador({ valor, decimais = 0, sufixo = "" }: { valor: number; decimais?: number; sufixo?: string }) {
  const reduzir = useReducedMotion();
  const mv = useMotionValue(reduzir ? valor : 0);
  const texto = useTransform(mv, (v) =>
    `${v.toLocaleString("pt-BR", { minimumFractionDigits: decimais, maximumFractionDigits: decimais })}${sufixo}`,
  );
  useEffect(() => {
    if (reduzir) return;
    const c = animate(mv, valor, { duration: 1.4, ease: [0.16, 1, 0.3, 1] });
    return () => c.stop();
  }, [mv, valor, reduzir]);
  return <motion.span>{texto}</motion.span>;
}

function Kicker({ children }: { children: React.ReactNode }) {
  return (
    <motion.p
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="inline-flex w-fit rounded-full bg-white/12 px-3 py-1 text-[11.5px] font-bold uppercase tracking-[0.16em] text-white/85 backdrop-blur"
    >
      {children}
    </motion.p>
  );
}

function Titulo({ children, atraso = 0.1, className = "" }: { children: React.ReactNode; atraso?: number; className?: string }) {
  return (
    <motion.h2
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: atraso, type: "spring", stiffness: 120, damping: 16 }}
      className={`mt-4 font-heading text-[38px] font-bold leading-[1.02] tracking-tight text-balance sm:text-[52px] ${className}`}
    >
      {children}
    </motion.h2>
  );
}

function Numerao({ children, atraso = 0.25 }: { children: React.ReactNode; atraso?: number }) {
  return (
    <motion.p
      initial={{ opacity: 0, scale: 0.7 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: atraso, type: "spring", stiffness: 140, damping: 13 }}
      className="tnum mt-3 bg-gradient-to-br from-white to-white/70 bg-clip-text font-heading text-[84px] font-bold leading-none tracking-tighter text-transparent sm:text-[112px]"
    >
      {children}
    </motion.p>
  );
}

function Frase({ children, atraso = 0.55 }: { children: React.ReactNode; atraso?: number }) {
  return (
    <motion.p
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: atraso }}
      className="mt-5 max-w-md text-[18px] leading-snug text-white/90 text-balance sm:text-[21px]"
    >
      {children}
    </motion.p>
  );
}

function Selo({ children, atraso = 0.9 }: { children: React.ReactNode; atraso?: number }) {
  return (
    <motion.span
      initial={{ opacity: 0, rotate: -18, scale: 0.4 }}
      animate={{ opacity: 1, rotate: -6, scale: 1 }}
      transition={{ delay: atraso, type: "spring", stiffness: 200, damping: 12 }}
      className="mt-6 inline-flex w-fit items-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-[15px] font-bold text-[#160f33] shadow-2xl"
    >
      {children}
    </motion.span>
  );
}

/* ───────────────────────────── a vista ───────────────────────────── */

type Slide = { id: string; tema: Tema; auto: boolean; conteudo: React.ReactNode };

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
  const [pausado, setPausado] = useState(false);
  const [palpite, setPalpite] = useState<string | null>(null);
  const r = retro;
  const vazio = r.questoes < MIN_QUESTOES_RETRO;

  // Opções do palpite: a campeã + até duas outras, em ordem estável (por nome),
  // pra que a posição da certa não entregue a resposta.
  const opcoesPalpite = r.materias.length >= 2 ? r.materias.slice(0, 3).map((m) => m.nome).sort((a, b) => a.localeCompare(b)) : [];
  const campea = r.materias[0]?.nome ?? null;

  const slides: Slide[] = [];

  slides.push({
    id: "intro",
    tema: TEMAS.roxo,
    auto: !vazio,
    conteudo: (
      <>
        <Kicker>Retrospectiva {r.periodo.rotulo}</Kicker>
        <Titulo className="text-[44px] sm:text-[64px]">
          {vazio ? "Seu semestre mal começou." : (
            <>
              Oi, {r.nome}.<br />
              <span className="bg-gradient-to-r from-[#f9a8d4] to-[#c4b5fd] bg-clip-text text-transparent">Bora relembrar?</span>
            </>
          )}
        </Titulo>
        <Frase>
          {vazio
            ? `Resolva pelo menos ${MIN_QUESTOES_RETRO} questões neste semestre e a sua retrospectiva aparece aqui.`
            : "Seu semestre de exatas, contado do jeito que ele merece. Segure pra pausar, toque pra pular."}
        </Frase>
        <div className="mt-8 flex flex-wrap gap-2" onClick={(e) => e.stopPropagation()}>
          {periodos.map((p) => (
            <Link
              key={p.rotulo}
              href={`/retrospectiva?periodo=${p.ano}-${p.semestre}`}
              className={`rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
                p.rotulo === r.periodo.rotulo ? "bg-white text-[#160f33]" : "bg-white/15 text-white hover:bg-white/25"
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
            className="mt-6 inline-flex h-12 w-fit items-center rounded-2xl bg-white px-5 text-[14px] font-bold text-[#160f33]"
          >
            Resolver questões
          </Link>
        )}
      </>
    ),
  });

  if (!vazio) {
    if (opcoesPalpite.length >= 2 && campea) {
      slides.push({
        id: "palpite",
        tema: TEMAS.rosa,
        auto: palpite != null,
        conteudo: (
          <>
            <Kicker>Valendo nada</Kicker>
            <Titulo>Qual matéria você mais estudou?</Titulo>
            <div className="mt-8 flex w-full max-w-md flex-col gap-2.5" onClick={(e) => e.stopPropagation()}>
              {opcoesPalpite.map((nome, k) => {
                const certa = nome === campea;
                const escolhida = palpite === nome;
                const revelado = palpite != null;
                return (
                  <motion.button
                    key={nome}
                    type="button"
                    disabled={revelado}
                    onClick={() => setPalpite(nome)}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0, scale: revelado && certa ? 1.03 : 1 }}
                    transition={{ delay: 0.3 + k * 0.08 }}
                    className={`flex min-h-14 items-center justify-between gap-3 rounded-2xl px-5 text-left text-[16px] font-bold transition-colors ${
                      revelado
                        ? certa
                          ? "bg-white text-[#2a0619]"
                          : escolhida
                            ? "bg-white/10 text-white/50 line-through"
                            : "bg-white/10 text-white/50"
                        : "bg-white/15 text-white hover:bg-white/25"
                    }`}
                  >
                    <span className="truncate">{nome}</span>
                    {revelado && certa && <Check size={20} strokeWidth={3} className="shrink-0" />}
                  </motion.button>
                );
              })}
            </div>
            <AnimatePresence>
              {palpite && (
                <Frase atraso={0.1}>
                  {palpite === campea
                    ? `Acertou! Foram ${r.materias[0].n} questões de ${campea}. Você se conhece.`
                    : `Errou feio, errou rude. Foi ${campea}, com ${r.materias[0].n} questões.`}
                </Frase>
              )}
            </AnimatePresence>
          </>
        ),
      });
    }

    const provas = Math.max(1, Math.round(r.questoes / 15));
    slides.push({
      id: "questoes",
      tema: TEMAS.verde,
      auto: true,
      conteudo: (
        <>
          <Kicker>Questões resolvidas</Kicker>
          <Numerao>
            <Contador valor={r.questoes} />
          </Numerao>
          <Frase>
            Dá pra montar <strong>{provas} {provas === 1 ? "prova inteira" : "provas inteiras"}</strong> de 15 questões com o que
            você resolveu. E você acertou {pct(r.taxa)} delas.
          </Frase>
          {r.percentil != null && r.percentil >= 50 && (
            <Selo>
              <Sparkles size={16} /> Top {Math.max(1, 100 - r.percentil)}% de quem mais resolveu
            </Selo>
          )}
        </>
      ),
    });

    if (r.minutos >= 30) {
      const horas = r.minutos / 60;
      const filmes = Math.max(1, Math.round(r.minutos / 140));
      slides.push({
        id: "tempo",
        tema: TEMAS.azul,
        auto: true,
        conteudo: (
          <>
            <Kicker>Tempo de cabeça quente</Kicker>
            <Numerao>
              <Contador valor={horas} decimais={horas < 10 ? 1 : 0} sufixo="h" />
            </Numerao>
            <Frase>
              resolvendo questão. Dava pra ter visto <strong>{filmes} {filmes === 1 ? "filme" : "filmes"}</strong> da Marvel nesse
              tempo — mas você escolheu derivada. Escolha certa.
            </Frase>
          </>
        ),
      });
    }

    slides.push({
      id: "dias",
      tema: TEMAS.laranja,
      auto: true,
      conteudo: (
        <>
          <Kicker>Constância</Kicker>
          <Numerao>
            <Contador valor={r.diasEstudados} />
          </Numerao>
          <Frase>
            dias abrindo o caderno. Sua maior sequência: <strong>{r.maiorSequencia} {r.maiorSequencia === 1 ? "dia" : "dias seguidos"}</strong>
            {r.maiorSequencia >= 7 ? " — isso é disciplina de veterano." : r.maiorSequencia >= 3 ? " — o hábito tá nascendo." : "."}
          </Frase>
          <motion.div
            className="mt-7 flex max-w-md flex-wrap gap-1.5"
            initial="a"
            animate="b"
            variants={{ b: { transition: { staggerChildren: 0.015, delayChildren: 0.7 } } }}
          >
            {Array.from({ length: Math.min(60, r.diasEstudados) }).map((_, k) => (
              <motion.span
                key={k}
                variants={{ a: { opacity: 0, scale: 0 }, b: { opacity: 1, scale: 1 } }}
                className="size-3.5 rounded-[4px] bg-gradient-to-br from-[#fde68a] to-[#f97316]"
              />
            ))}
          </motion.div>
        </>
      ),
    });

    if (r.materias.length > 0) {
      const top = r.materias.slice(0, 5);
      slides.push({
        id: "top5",
        tema: TEMAS.grafite,
        auto: true,
        conteudo: (
          <>
            <Kicker>Suas mais estudadas</Kicker>
            <Titulo>Seu Top {top.length}</Titulo>
            <ol className="mt-7 flex w-full max-w-md flex-col gap-2">
              {top.map((m, k) => (
                <motion.li
                  key={m.nome}
                  initial={{ opacity: 0, x: 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.35 + k * 0.12, type: "spring", stiffness: 140, damping: 16 }}
                  className={`flex items-center gap-4 rounded-2xl px-4 py-3 ${k === 0 ? "bg-white text-[#0b0f19]" : "bg-white/10"}`}
                >
                  <span className={`tnum w-8 font-heading text-[28px] font-bold leading-none ${k === 0 ? "" : "text-white/60"}`}>{k + 1}</span>
                  <span className="min-w-0 flex-1 truncate text-[16px] font-bold">{m.nome}</span>
                  <span className={`tnum shrink-0 text-[13px] font-semibold ${k === 0 ? "text-[#0b0f19]/60" : "text-white/60"}`}>{m.n}</span>
                </motion.li>
              ))}
            </ol>
          </>
        ),
      });
    }

    if (r.topicoForte) {
      slides.push({
        id: "forte",
        tema: TEMAS.laranja,
        auto: true,
        conteudo: (
          <>
            <Kicker>Seu superpoder</Kicker>
            <Titulo>
              Em <span className="text-[#fde68a]">{r.topicoForte.nome}</span>, você foi praticamente imbatível.
            </Titulo>
            <Selo>
              {pct(r.topicoForte.taxa)} de acerto em {r.topicoForte.n} questões
            </Selo>
          </>
        ),
      });
    }

    if (r.evolucao) {
      const subiu = r.evolucao.fim - r.evolucao.inicio;
      slides.push({
        id: "evolucao",
        tema: TEMAS.verde,
        auto: true,
        conteudo: (
          <>
            <Kicker>Plot twist</Kicker>
            <Titulo>{subiu >= 0.03 ? "Você ficou melhor. Muito melhor." : subiu <= -0.03 ? "O conteúdo apertou no fim." : "Firme do começo ao fim."}</Titulo>
            <div className="mt-8 flex items-end gap-4">
              {[
                { rot: "começo", v: r.evolucao.inicio },
                { rot: "fim", v: r.evolucao.fim },
              ].map((b, k) => (
                <div key={b.rot} className="flex flex-col items-center gap-2">
                  <span className="tnum text-[22px] font-bold">{pct(b.v)}</span>
                  <motion.div
                    className={`w-20 rounded-2xl ${k === 0 ? "bg-white/30" : "bg-white"}`}
                    initial={{ height: 0 }}
                    animate={{ height: Math.max(16, b.v * 190) }}
                    transition={{ delay: 0.4 + k * 0.3, type: "spring", stiffness: 80, damping: 14 }}
                  />
                  <span className="text-[12px] font-semibold uppercase tracking-wide text-white/70">{b.rot}</span>
                </div>
              ))}
            </div>
            <Frase atraso={1}>
              {subiu >= 0.03
                ? `+${Math.round(subiu * 100)} pontos de acerto entre a primeira e a segunda metade. Isso é aprendizado de verdade.`
                : subiu <= -0.03
                  ? "Normal quando a matéria fica mais pesada. O próximo semestre começa daqui."
                  : "Mesmo com o conteúdo ficando mais difícil, você segurou o nível."}
            </Frase>
          </>
        ),
      });
    }

    if (r.horaFavorita != null && r.diaSemanaFavorito != null) {
      const turno = turnoDaHora(r.horaFavorita);
      slides.push({
        id: "ritmo",
        tema: TEMAS.azul,
        auto: true,
        conteudo: (
          <>
            <Kicker>Seu horário nobre</Kicker>
            <Numerao>{faixaHora(r.horaFavorita)}</Numerao>
            <Titulo atraso={0.5} className="text-[30px] sm:text-[38px]">
              {turno.nome}
            </Titulo>
            <Frase atraso={0.8}>
              {turno.frase} Seu dia favorito foi <strong>{DIAS_SEMANA[r.diaSemanaFavorito]}</strong>
              {r.melhorDia ? (
                <>
                  , e o recorde veio em {formatarDiaCurto(r.melhorDia.dia)}: <strong>{r.melhorDia.n} questões</strong> num dia só.
                </>
              ) : (
                "."
              )}
            </Frase>
          </>
        ),
      });
    }

    if (r.simulados.feitos > 0 || r.discursivas.feitas > 0) {
      slides.push({
        id: "provas",
        tema: TEMAS.rosa,
        auto: true,
        conteudo: (
          <>
            <Kicker>Treino de guerra</Kicker>
            <Titulo>Você treinou como se fosse dia de prova.</Titulo>
            <div className="mt-7 grid w-full max-w-md grid-cols-2 gap-3">
              {[
                { n: r.simulados.feitos, rot: "simulados", extra: r.simulados.melhorNota != null ? `melhor nota ${r.simulados.melhorNota.toFixed(1)}` : null },
                { n: r.discursivas.feitas, rot: "discursivas", extra: r.discursivas.melhorNota != null ? `melhor nota ${r.discursivas.melhorNota.toFixed(1)}` : null },
              ].map((c, k) => (
                <motion.div
                  key={c.rot}
                  initial={{ opacity: 0, y: 20, rotate: k ? 4 : -4 }}
                  animate={{ opacity: 1, y: 0, rotate: k ? 2 : -2 }}
                  transition={{ delay: 0.4 + k * 0.15 }}
                  className="rounded-3xl bg-white/12 p-5 backdrop-blur"
                >
                  <p className="tnum font-heading text-[48px] font-bold leading-none">
                    <Contador valor={c.n} />
                  </p>
                  <p className="mt-2 text-[14px] font-semibold">{c.rot}</p>
                  {c.extra && <p className="text-[12.5px] text-white/70">{c.extra}</p>}
                </motion.div>
              ))}
            </div>
          </>
        ),
      });
    }

    const brasao = BRASAO[r.arquetipo.id];
    slides.push({
      id: "arquetipo",
      tema: TEMAS.roxo,
      auto: true,
      conteudo: (
        <div className="flex flex-col items-center text-center">
          <Kicker>Seu perfil de estudo é…</Kicker>
          <motion.div
            initial={reduzir ? undefined : { scale: 0, rotate: -180, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ delay: 0.6, type: "spring", stiffness: 90, damping: 11 }}
            className="mt-8 drop-shadow-[0_0_40px_rgba(196,181,253,0.55)]"
          >
            <Insignia nome={brasao.insignia} tom={brasao.tom} size={150} />
          </motion.div>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3 }}
            className="mt-6 font-heading text-[46px] font-bold leading-none tracking-tight sm:text-[60px]"
          >
            {r.arquetipo.nome}
          </motion.p>
          <Frase atraso={1.6}>{r.arquetipo.frase}</Frase>
        </div>
      ),
    });

    slides.push({
      id: "resumo",
      tema: TEMAS.grafite,
      auto: false,
      conteudo: <Resumo retro={r} ehPro={ehPro} iaDisponivel={iaDisponivel} brasao={brasao} />,
    });
  }

  const total = slides.length;
  const indice = Math.min(i, total - 1);
  const atual = slides[indice];
  const ultimo = indice >= total - 1;
  const avancar = useCallback(() => setI((x) => Math.min(total - 1, x + 1)), [total]);
  const voltar = useCallback(() => setI((x) => Math.max(0, x - 1)), []);

  useEffect(() => {
    function tecla(e: KeyboardEvent) {
      if (e.key === "ArrowRight") avancar();
      else if (e.key === "ArrowLeft") voltar();
      else if (e.key === " ") {
        e.preventDefault();
        setPausado((p) => !p);
      }
    }
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [avancar, voltar]);

  const anda = atual.auto && !reduzir;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black text-white">
      <style>{`@keyframes retro-barra{from{transform:scaleX(0)}to{transform:scaleX(1)}}`}</style>
      <AnimatePresence initial={false}>
        <Fundo key={atual.id} tema={atual.tema} reduzir={reduzir} />
      </AnimatePresence>

      <div className="relative flex h-full w-full max-w-xl flex-col px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))]">
        {/* barras: a do story atual anda sozinha e, ao terminar, avança */}
        <div className="flex gap-1.5">
          {slides.map((s, k) => (
            <div key={s.id} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/25">
              {k < indice ? (
                <div className="h-full w-full bg-white" />
              ) : k === indice ? (
                <div
                  key={`${s.id}-${anda}`}
                  className="h-full w-full origin-left bg-white"
                  style={
                    anda
                      ? { animation: `retro-barra ${DURACAO_MS}ms linear forwards`, animationPlayState: pausado ? "paused" : "running" }
                      : { transform: "scaleX(1)", opacity: 0.85 }
                  }
                  onAnimationEnd={() => {
                    if (!ultimo) avancar();
                  }}
                />
              ) : null}
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-[13px] font-bold tracking-tight text-white/85">Expectrum · {r.periodo.rotulo}</span>
          <div className="flex items-center gap-1">
            {atual.auto && (
              <button
                type="button"
                onClick={() => setPausado((p) => !p)}
                aria-label={pausado ? "Continuar" : "Pausar"}
                className="flex size-9 items-center justify-center rounded-full hover:bg-white/15"
              >
                {pausado ? <Play size={16} /> : <Pause size={16} />}
              </button>
            )}
            <Link href="/dashboard" aria-label="Fechar retrospectiva" className="flex size-9 items-center justify-center rounded-full hover:bg-white/15">
              <X size={18} />
            </Link>
          </div>
        </div>

        <div
          className="relative flex flex-1 cursor-pointer select-none flex-col justify-center"
          onPointerDown={() => setPausado(true)}
          onPointerUp={() => setPausado(false)}
          onPointerLeave={() => setPausado(false)}
          onClick={(e) => {
            if (ultimo) return;
            const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
            if (e.clientX - rect.left < rect.width * 0.3) voltar();
            else if (atual.id !== "palpite" || palpite) avancar();
          }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={atual.id}
              initial={reduzir ? undefined : { opacity: 0, y: 24, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduzir ? undefined : { opacity: 0, y: -16, filter: "blur(6px)" }}
              transition={{ duration: 0.35 }}
              className="flex cursor-default flex-col"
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
            disabled={indice === 0}
            aria-label="Anterior"
            className="flex size-11 items-center justify-center rounded-full bg-white/12 backdrop-blur disabled:opacity-30"
          >
            <ChevronLeft size={20} />
          </button>
          <span className="tnum text-[12px] font-semibold text-white/70">
            {indice + 1} / {total}
          </span>
          <button
            type="button"
            onClick={avancar}
            disabled={ultimo || (atual.id === "palpite" && !palpite)}
            aria-label="Próximo"
            className="flex size-11 items-center justify-center rounded-full bg-white/12 backdrop-blur disabled:opacity-30"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────────── resumo final ───────────────────────────── */

function Resumo({
  retro: r,
  ehPro,
  iaDisponivel,
  brasao,
}: {
  retro: Retrospectiva;
  ehPro: boolean;
  iaDisponivel: boolean;
  brasao: { insignia: NomeInsignia; tom: TomInsignia };
}) {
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
    ["questões", r.questoes.toLocaleString("pt-BR")],
    ["de acerto", pct(r.taxa)],
    ["dias estudando", String(r.diasEstudados)],
    ["dias seguidos", String(r.maiorSequencia)],
  ];

  return (
    <div className="max-h-[74dvh] overflow-y-auto pr-1 [scrollbar-width:none]">
      {/* o "cartão" do semestre — o mesmo que vira imagem pra compartilhar */}
      <motion.div
        initial={{ opacity: 0, y: 30, rotate: -2 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ type: "spring", stiffness: 110, damping: 15 }}
        className="relative overflow-hidden rounded-[28px] p-5 shadow-2xl"
        style={{ background: "linear-gradient(150deg,#7c3aed 0%,#db2777 55%,#f59e0b 100%)" }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/80">Meu semestre {r.periodo.rotulo}</p>
            <p className="mt-1 truncate font-heading text-[26px] font-bold leading-tight">{r.arquetipo.nome}</p>
            <p className="truncate text-[13px] text-white/85">{r.nome}</p>
          </div>
          <Insignia nome={brasao.insignia} tom={brasao.tom} size={64} />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {cards.map(([k, v]) => (
            <div key={k} className="rounded-2xl bg-black/20 px-3.5 py-2.5 backdrop-blur">
              <p className="tnum font-heading text-[26px] font-bold leading-none">{v}</p>
              <p className="mt-1 text-[11.5px] font-semibold text-white/80">{k}</p>
            </div>
          ))}
        </div>
        {r.materias[0] && (
          <p className="mt-3 truncate text-[13px] text-white/90">
            Matéria do semestre: <strong>{r.materias[0].nome}</strong>
          </p>
        )}
      </motion.div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={compartilhar}
          className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-white px-4 text-[14px] font-bold text-[#0b0f19]"
        >
          <Share2 size={16} /> Compartilhar
        </button>
        <a
          href={urlImagem}
          download={`retrospectiva-${r.periodo.rotulo}.png`}
          className="inline-flex h-12 items-center gap-2 rounded-2xl bg-white/15 px-4 text-[14px] font-semibold hover:bg-white/25"
        >
          <Download size={16} /> Baixar
        </a>
      </div>

      {/* Carta do professor — IA, só Pro */}
      <div className="mt-4 rounded-3xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur">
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
              Uma carta escrita pela IA a partir do seu semestre: o que você mandou bem, onde prestar atenção e uma meta pro
              próximo. Exclusivo do Pro.
            </p>
            <Link href="/pro" className="mt-3 inline-flex h-10 items-center gap-2 rounded-xl bg-white/15 px-4 text-[13px] font-semibold hover:bg-white/25">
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
              className="mt-3 inline-flex h-10 items-center gap-2 rounded-xl bg-white px-4 text-[13px] font-semibold text-[#0b0f19] disabled:opacity-60"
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
