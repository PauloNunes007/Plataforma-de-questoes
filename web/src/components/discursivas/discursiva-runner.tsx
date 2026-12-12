"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore, useTransition } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  BookOpenCheck,
  Camera,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  History,
  Clock,
  Eye,
  EyeOff,
  Keyboard,
  Lightbulb,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Send,
  Sigma,
  Sparkles,
  ThumbsUp,
  XCircle,
} from "lucide-react";
import { FiguraQuestao } from "@/components/questao/figura-questao";
import { MathKeyboard } from "@/components/questao/math-keyboard";
import { MathText } from "@/components/questao/math-text";
import { ModalPainel } from "@/components/ui/modal-painel";
import { TutorIa } from "@/components/tutor/tutor-ia";
import { FormularioView } from "@/components/formulario/formulario-view";
import { TextoRico } from "@/components/discursivas/texto-rico";
import { NotaAnel } from "@/components/discursivas/nota-anel";
import { RubricaPainel } from "@/components/discursivas/rubrica-painel";
import { FotosResposta, type FotoResposta } from "@/components/discursivas/fotos-resposta";
import { HistoricoQuestao } from "@/components/discursivas/historico-questao";
import { corrigirComIaAction, salvarRespostaDiscursivaAction } from "@/lib/discursivas/actions";
import type { DadosQuestaoDiscursiva } from "@/lib/discursivas/dados";
import {
  calcularNota,
  faixaDaNota,
  formatarNota,
  notaMaxima,
  rotuloDificuldade,
  type AvaliacaoCriterio,
  type FeedbackIa,
  type NivelCriterio,
} from "@/lib/discursivas/tipos";
import type { Disciplina } from "@/lib/formulario/conteudo";

type Fase = "resolvendo" | "escolher" | "corrigindo" | "avaliando" | "salvo";
type Modo = "auto" | "ia";

function relogio(seg: number): string {
  const h = Math.floor(seg / 3600);
  const m = Math.floor((seg % 3600) / 60);
  const s = seg % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

function disciplinaDoFormulario(materia: string | null): Disciplina | null {
  if (!materia) return null;
  if (/c[aá]lculo i$/i.test(materia)) return "Cálculo I";
  if (/c[aá]lculo/i.test(materia)) return "Cálculo II e III";
  if (/f[ií]sica ii/i.test(materia)) return "Física II";
  if (/f[ií]sica/i.test(materia)) return "Física I";
  return null;
}

// Rascunho do texto em localStorage, lido por useSyncExternalStore: ler no
// render inicial faria servidor e cliente discordarem do HTML, e copiar pra
// estado dentro de um efeito bate na regra react-hooks/set-state-in-effect.
const semInscricao = () => () => {};
function useRascunho(chave: string): string | null {
  return useSyncExternalStore(
    semInscricao,
    () => {
      try {
        return localStorage.getItem(chave);
      } catch {
        return null;
      }
    },
    () => null,
  );
}

const ETAPAS_IA = [
  "Lendo a sua resolução…",
  "Conferindo critério por critério…",
  "Procurando onde o raciocínio desviou…",
  "Escrevendo o feedback…",
];

export function DiscursivaRunner({ dados, userId }: { dados: DadosQuestaoDiscursiva; userId: string }) {
  const { questao, contexto, cotaIa, proximaId, historico, sequencia } = dados;
  // Questão já feita abre no histórico: é o que o aluno quer ver ao voltar nela.
  const [painel, setPainel] = useState<"resolver" | "historico">(historico.length > 0 ? "historico" : "resolver");
  const router = useRouter();
  const chaveRascunho = `expectrum:discursiva:${questao.id}`;
  const rascunho = useRascunho(chaveRascunho);

  const [fase, setFase] = useState<Fase>("resolvendo");
  const [aba, setAba] = useState<"foto" | "texto">("foto");
  const [texto, setTexto] = useState("");
  const [rascunhoDispensado, setRascunhoDispensado] = useState(false);
  const [fotos, setFotos] = useState<FotoResposta[]>([]);
  const [segundos, setSegundos] = useState(0);
  const [pausado, setPausado] = useState(false);
  const [formularioAberto, setFormularioAberto] = useState(false);

  const [modo, setModo] = useState<Modo | null>(null);
  const [niveis, setNiveis] = useState<Record<string, NivelCriterio | undefined>>({});
  const [niveisIa, setNiveisIa] = useState<Record<string, NivelCriterio>>({});
  const [comentarios, setComentarios] = useState<Record<string, string | null | undefined>>({});
  const [feedback, setFeedback] = useState<FeedbackIa | null>(null);
  const [restantesIa, setRestantesIa] = useState(Math.max(0, cotaIa.limite - cotaIa.usadas));
  const [etapaIa, setEtapaIa] = useState(0);
  const [erro, setErro] = useState<string | null>(null);
  const [mostrarResolucao, setMostrarResolucao] = useState(true);
  const [salvando, iniciarSalvar] = useTransition();
  const [notaSalva, setNotaSalva] = useState<number | null>(null);

  const max = useMemo(() => notaMaxima(questao.rubrica), [questao.rubrica]);
  const avaliacao: AvaliacaoCriterio[] = questao.rubrica
    .filter((c) => niveis[c.id])
    .map((c) => ({ criterio_id: c.id, nivel: niveis[c.id]!, comentario: comentarios[c.id] ?? null }));
  const notaAoVivo = calcularNota(questao.rubrica, avaliacao);
  const tudoMarcado = questao.rubrica.every((c) => niveis[c.id]);
  const ajustada = modo === "ia" && questao.rubrica.some((c) => niveisIa[c.id] && niveis[c.id] !== niveisIa[c.id]);

  // Cronômetro: corre só enquanto o aluno resolve. setState dentro do
  // callback do intervalo (não no corpo do efeito) — permitido pelo compilador.
  useEffect(() => {
    if (fase !== "resolvendo" || pausado || painel !== "resolver") return;
    const t = setInterval(() => setSegundos((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [fase, pausado, painel]);

  // Mensagens de progresso enquanto a IA corrige — a espera é de dezenas de
  // segundos, e uma tela parada nesse tempo parece travada.
  useEffect(() => {
    if (fase !== "corrigindo") return;
    const t = setInterval(() => setEtapaIa((e) => Math.min(e + 1, ETAPAS_IA.length - 1)), 6000);
    return () => clearInterval(t);
  }, [fase]);

  const fotosProntas = fotos.filter((f) => f.estado === "pronta" && f.caminho).map((f) => f.caminho!) as string[];
  const enviandoFoto = fotos.some((f) => f.estado === "enviando");
  const temResposta = texto.trim().length > 0 || fotosProntas.length > 0;
  const estourou = segundos > questao.tempo_estimado_min * 60;
  const dif = rotuloDificuldade(questao.dificuldade);

  function mudarTexto(v: string) {
    setTexto(v);
    try {
      if (v.trim()) localStorage.setItem(chaveRascunho, v);
      else localStorage.removeItem(chaveRascunho);
    } catch {}
  }

  function entregar() {
    setErro(null);
    setFase("escolher");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function iniciarAutocorrecao() {
    setModo("auto");
    setNiveis({});
    setComentarios({});
    setFeedback(null);
    setFase("avaliando");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function iniciarIa() {
    setErro(null);
    setModo("ia");
    setEtapaIa(0);
    setFase("corrigindo");
    window.scrollTo({ top: 0, behavior: "smooth" });
    const r = await corrigirComIaAction({ questaoId: questao.id, respostaTexto: texto, imagens: fotosProntas });
    if (!r.ok) {
      setErro(r.erro);
      setFase("escolher");
      return;
    }
    const n: Record<string, NivelCriterio> = {};
    const c: Record<string, string | null | undefined> = {};
    r.dados.avaliacao.forEach((a) => {
      n[a.criterio_id] = a.nivel;
      c[a.criterio_id] = a.comentario;
    });
    setNiveis(n);
    setNiveisIa(n);
    setComentarios(c);
    setFeedback(r.dados.feedback);
    setRestantesIa(r.dados.restantesHoje);
    setFase("avaliando");
  }

  function salvar() {
    if (!modo || !tudoMarcado) return;
    setErro(null);
    iniciarSalvar(async () => {
      const r = await salvarRespostaDiscursivaAction({
        questaoId: questao.id,
        respostaTexto: texto,
        imagens: fotosProntas,
        modo,
        avaliacao,
        feedback,
        ajustada,
        tempoGastoSeg: segundos,
      });
      if (!r.ok) {
        setErro(r.erro);
        return;
      }
      try {
        localStorage.removeItem(chaveRascunho);
      } catch {}
      setNotaSalva(r.dados.nota);
      setFase("salvo");
      window.scrollTo({ top: 0, behavior: "smooth" });
      router.refresh();
    });
  }

  function refazer() {
    setPainel("resolver");
    setFase("resolvendo");
    setTexto("");
    setFotos([]);
    setSegundos(0);
    setPausado(false);
    setModo(null);
    setNiveis({});
    setNiveisIa({});
    setComentarios({});
    setFeedback(null);
    setNotaSalva(null);
    setErro(null);
    setRascunhoDispensado(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const mostrarRascunho = fase === "resolvendo" && !rascunhoDispensado && !texto && !!rascunho?.trim();

  // ─────────────────────────────── layout ───────────────────────────────
  return (
    <div className="casca flex flex-col gap-5 pb-28 pt-4 lg:pt-6">
      {/* Barra superior */}
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={contexto.materiaId ? `/discursivas/materia/${contexto.materiaId}` : "/discursivas"}
          className="inline-flex min-h-9 items-center gap-0.5 rounded-lg pr-2 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ChevronLeft size={16} strokeWidth={2} /> {contexto.materiaNome ?? "Discursivas"}
        </Link>
        {sequencia && sequencia.ids.length > 1 && (
          <NavSequencia ids={sequencia.ids} pos={sequencia.pos} feitas={sequencia.feitas} topico={contexto.topicoNome} />
        )}
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFormularioAberto(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-[12.5px] font-semibold transition-colors hover:border-questly-blue/40"
          >
            <Sigma size={15} strokeWidth={2} /> Formulário
          </button>
          <div
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-2.5 text-[13px] font-semibold tabular-nums ${
              estourou && fase === "resolvendo"
                ? "border-questly-orange/50 bg-questly-orange-light text-questly-orange-dark"
                : "border-border bg-card"
            }`}
            title={`Tempo de prova sugerido: ~${questao.tempo_estimado_min} min`}
          >
            <Clock size={14} strokeWidth={2} />
            {relogio(segundos)}
            {fase === "resolvendo" && (
              <button
                type="button"
                onClick={() => setPausado((p) => !p)}
                aria-label={pausado ? "Retomar cronômetro" : "Pausar cronômetro"}
                className="ml-0.5 flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                {pausado ? <Play size={13} /> : <Pause size={13} />}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] 2xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        {/* ───────────── Coluna da questão ───────────── */}
        <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-4 lg:max-h-[calc(100dvh-2rem)] lg:self-start lg:overflow-y-auto">
          <article className="surface overflow-hidden rounded-2xl">
            <div className="flex flex-wrap items-center gap-1.5 border-b border-border bg-muted/40 px-5 py-3 sm:px-7">
              <span className="rounded-full bg-questly-purple-deep px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wide text-white">
                Discursiva
              </span>
              {contexto.materiaNome && <span className="text-[12px] font-semibold">{contexto.materiaNome}</span>}
              {contexto.topicoNome && <span className="text-[12px] text-muted-foreground">· {contexto.topicoNome}</span>}
              <span className="ml-auto flex items-center gap-1.5">
                {dif && (
                  <span className="rounded-full bg-card px-2 py-0.5 text-[10.5px] font-semibold text-muted-foreground ring-1 ring-border">
                    {dif}
                  </span>
                )}
                <span className="rounded-full bg-card px-2 py-0.5 text-[10.5px] font-semibold text-muted-foreground ring-1 ring-border">
                  vale {formatarNota(max)}
                </span>
              </span>
            </div>
            <div className="min-h-[220px] px-5 py-6 text-[16.5px] leading-[1.75] sm:px-7 sm:py-7 lg:min-h-[340px] 2xl:text-[17.5px] [&_.katex-display]:my-5 [&_.katex]:text-[1.08em]">
              {questao.instituicao && (
                <p className="mb-2 text-[11.5px] font-semibold uppercase tracking-wide text-muted-foreground">
                  {questao.instituicao}
                  {questao.ano ? ` · ${questao.ano}` : ""}
                </p>
              )}
              <TextoRico texto={questao.enunciado} />
              {questao.imagem_url && (
                <FiguraQuestao src={questao.imagem_url} alt="Figura do enunciado" className="mt-4 min-h-40" />
              )}
            </div>
          </article>

          {/* Resolução de referência — aparece depois de entregar */}
          {(fase === "avaliando" || fase === "salvo") && (
            <section className="surface overflow-hidden">
              <button
                type="button"
                onClick={() => setMostrarResolucao((m) => !m)}
                className="flex w-full items-center gap-2 border-b border-border bg-questly-green-light/50 px-5 py-3 text-left"
              >
                <BookOpenCheck size={16} className="text-questly-green-dark" />
                <span className="text-[13px] font-semibold text-questly-green-dark">Resolução comentada</span>
                <span className="ml-auto text-muted-foreground">
                  {mostrarResolucao ? <EyeOff size={15} /> : <Eye size={15} />}
                </span>
              </button>
              {mostrarResolucao && (
                <div className="px-5 py-4 text-[14.5px] leading-relaxed">
                  <TextoRico texto={questao.resolucao} />
                  {questao.resposta_final && (
                    <div className="mt-4 rounded-xl bg-muted px-3.5 py-2.5 text-[13.5px]">
                      <span className="mr-1.5 font-semibold">Resposta:</span>
                      <MathText text={questao.resposta_final} />
                    </div>
                  )}
                </div>
              )}
            </section>
          )}

          <TutorIa
            tipo="discursiva"
            questaoId={questao.id}
            ehPro={dados.cotaIa.pro}
            respondida={fase === "salvo" || dados.tentativas.length > 0}
          />

        </div>

        {/* ───────────── Coluna da resposta / correção ───────────── */}
        <div className="flex min-w-0 flex-col gap-4">
          {historico.length > 0 && fase === "resolvendo" && (
            <div className="grid grid-cols-2 gap-1 rounded-2xl bg-muted p-1" role="tablist" aria-label="Resolver ou ver histórico">
              {(
                [
                  { id: "resolver", rotulo: "Resolver", Icone: Send },
                  { id: "historico", rotulo: `Histórico (${historico.length})`, Icone: History },
                ] as const
              ).map(({ id, rotulo, Icone }) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={painel === id}
                  onClick={() => setPainel(id)}
                  className={`flex h-10 items-center justify-center gap-1.5 rounded-xl text-[13px] font-semibold transition-all ${
                    painel === id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icone size={15} strokeWidth={2} /> {rotulo}
                </button>
              ))}
            </div>
          )}

          {painel === "historico" && fase === "resolvendo" ? (
            <HistoricoQuestao historico={historico} rubrica={questao.rubrica} onRefazer={refazer} />
          ) : (
          <AnimatePresence mode="wait">
            {fase === "resolvendo" && (
              <motion.div
                key="resolvendo"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="flex flex-col gap-4"
              >
                {mostrarRascunho && (
                  <div className="flex items-center gap-3 rounded-2xl border border-questly-blue/30 bg-questly-blue-light/60 px-4 py-3">
                    <p className="flex-1 text-[12.5px]">Você tem um rascunho digitado desta questão.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setTexto(rascunho ?? "");
                        setAba("texto");
                      }}
                      className="rounded-lg bg-questly-blue px-3 py-1.5 text-[12px] font-semibold text-white"
                    >
                      Recuperar
                    </button>
                    <button
                      type="button"
                      onClick={() => setRascunhoDispensado(true)}
                      className="text-[12px] font-medium text-muted-foreground hover:text-foreground"
                    >
                      Descartar
                    </button>
                  </div>
                )}

                <div className="surface p-4 sm:p-5">
                  <p className="font-heading text-[16px] font-semibold">Sua resolução</p>
                  <p className="mt-0.5 text-[12.5px] leading-relaxed text-muted-foreground">
                    Resolva como faria na prova, mostrando as contas. Pode mandar foto, digitar, ou os dois.
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
                    {(
                      [
                        { id: "foto", rotulo: "Foto do papel", Icone: Camera, extra: fotos.length ? ` (${fotos.length})` : "" },
                        { id: "texto", rotulo: "Digitar", Icone: Keyboard, extra: texto.trim() ? " ✓" : "" },
                      ] as const
                    ).map(({ id, rotulo, Icone, extra }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setAba(id)}
                        className={`flex h-9 items-center justify-center gap-1.5 rounded-lg text-[12.5px] font-semibold transition-all ${
                          aba === id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        <Icone size={14} strokeWidth={2} />
                        {rotulo}
                        {extra}
                      </button>
                    ))}
                  </div>

                  <div className="mt-4">
                    {aba === "foto" ? (
                      <FotosResposta userId={userId} fotos={fotos} onChange={(f) => setFotos(f)} />
                    ) : (
                      <MathKeyboard
                        value={texto}
                        onChange={mudarTexto}
                        minRows={8}
                        placeholder="Escreva o desenvolvimento. Use a paleta abaixo para frações, integrais, limites…"
                      />
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {fase === "escolher" && (
              <motion.div
                key="escolher"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="flex flex-col gap-3"
              >
                <div>
                  <p className="font-heading text-[18px] font-semibold">Entregue! Como quer corrigir?</p>
                  <p className="mt-0.5 text-[12.5px] text-muted-foreground">
                    Tempo de resolução: {relogio(segundos)} (sugerido ~{questao.tempo_estimado_min} min).
                  </p>
                </div>

                {erro && (
                  <div className="flex items-start gap-2 rounded-2xl border border-questly-red/30 bg-questly-red-light px-4 py-3 text-[12.5px] text-questly-red-dark">
                    <AlertTriangle size={15} className="mt-0.5 shrink-0" /> {erro}
                  </div>
                )}

                <button
                  type="button"
                  onClick={cotaIa.pro ? iniciarIa : () => router.push("/pro")}
                  disabled={!cotaIa.disponivel || (cotaIa.pro && restantesIa <= 0)}
                  className="group relative overflow-hidden rounded-3xl p-5 text-left text-white shadow-lg transition-transform enabled:hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                  style={{ background: "linear-gradient(135deg, #2b1d5c 0%, #4a2a8a 55%, #6b3fb3 100%)" }}
                >
                  <div className="flex items-start gap-3.5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15">
                      <Sparkles size={20} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-[15.5px] font-semibold">Correção por IA</p>
                        <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wide">
                          {!cotaIa.disponivel ? "em breve" : !cotaIa.pro ? "Exclusivo Pro" : `${restantesIa} hoje`}
                        </span>
                      </div>
                      <p className="mt-1 text-[12.5px] leading-relaxed text-white/75">
                        Um corretor lê sua resolução (inclusive a foto), dá o veredito em cada critério da rubrica, aponta
                        onde você errou e por quê. Você ainda pode contestar critério por critério.
                      </p>
                      {cotaIa.disponivel && !cotaIa.pro && (
                        <p className="mt-2 text-[12px] font-medium text-white">
                          Disponível só no plano Pro. Toque para conhecer — a autocorreção abaixo continua liberada.
                        </p>
                      )}
                      {cotaIa.disponivel && cotaIa.pro && restantesIa <= 0 && (
                        <p className="mt-2 text-[12px] font-medium text-white">
                          Acabaram as correções de hoje. Amanhã tem mais.
                        </p>
                      )}
                    </div>
                    <ArrowRight size={18} className="mt-1 shrink-0 opacity-70 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={iniciarAutocorrecao}
                  className="group surface surface-interativa flex items-start gap-3.5 p-5 text-left"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-questly-green-light text-questly-green-dark">
                    <ClipboardCheck size={20} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[15.5px] font-semibold">Autocorreção com gabarito</p>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
                      Compare com a resolução comentada e marque, na rubrica, o que você fez de cada critério. Ilimitada.
                    </p>
                  </div>
                  <ArrowRight size={18} className="mt-1 shrink-0 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setFase("resolvendo")}
                  className="self-start rounded-lg px-1 py-1 text-[12.5px] font-medium text-muted-foreground hover:text-foreground"
                >
                  ← Voltar e mexer na resolução
                </button>
              </motion.div>
            )}

            {fase === "corrigindo" && (
              <motion.div
                key="corrigindo"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="surface flex flex-col items-center gap-5 px-6 py-14 text-center"
              >
                <div className="relative flex h-16 w-16 items-center justify-center">
                  <span className="absolute inset-0 animate-ping rounded-full bg-questly-purple/20" />
                  <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-questly-purple-deep text-white">
                    <Sparkles size={24} />
                  </span>
                </div>
                <div>
                  <p className="font-heading text-[17px] font-semibold">Corrigindo sua resolução</p>
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={etapaIa}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      className="mt-1 text-[13px] text-muted-foreground"
                    >
                      {ETAPAS_IA[etapaIa]}
                    </motion.p>
                  </AnimatePresence>
                </div>
                <p className="max-w-xs text-[11.5px] leading-relaxed text-muted-foreground">
                  Costuma levar de 20 a 60 segundos. Pode ficar nesta tela.
                </p>
              </motion.div>
            )}

            {(fase === "avaliando" || fase === "salvo") && (
              <motion.div
                key="avaliando"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col gap-4"
              >
                {/* Placar */}
                <div className="surface flex items-center gap-4 p-4 sm:p-5">
                  <NotaAnel nota={fase === "salvo" && notaSalva != null ? notaSalva : notaAoVivo} max={max} tamanho={104} />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                      {fase === "salvo" ? "Nota salva" : modo === "ia" ? "Nota da correção" : "Sua nota (ao vivo)"}
                    </p>
                    <p className="mt-0.5 font-heading text-[19px] font-semibold">
                      {tudoMarcado ? faixaDaNota(notaAoVivo, max).rotulo : "Marque todos os critérios"}
                    </p>
                    <p className="mt-1 text-[12px] text-muted-foreground">
                      {modo === "ia" ? "Corrigida por IA" : "Autocorreção"}
                      {ajustada ? " · ajustada por você" : ""} · {relogio(segundos)}
                    </p>
                  </div>
                </div>

                {/* Feedback da IA */}
                {modo === "ia" && feedback && (
                  <div className="surface flex flex-col gap-3.5 p-4 sm:p-5">
                    {feedback.legibilidade === "ruim" || feedback.legibilidade === "parcial" ? (
                      <div className="flex items-start gap-2 rounded-xl bg-questly-orange-light px-3 py-2 text-[12px] text-questly-orange-dark">
                        <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                        {feedback.legibilidade === "ruim"
                          ? "A foto ficou difícil de ler — a correção pode ter perdido passos. Confira os critérios."
                          : "Alguns trechos da foto estavam difíceis de ler. Confira os critérios marcados."}
                      </div>
                    ) : null}
                    <div className="text-[13.5px] leading-relaxed">
                      <MathText text={feedback.resumo} />
                    </div>
                    {feedback.erros.length > 0 && (
                      <div>
                        <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-questly-red-dark">
                          <XCircle size={13} /> Onde você perdeu pontos
                        </p>
                        <ul className="flex flex-col gap-2">
                          {feedback.erros.map((e, i) => (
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
                    {feedback.pontos_fortes.length > 0 && (
                      <div>
                        <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-questly-green-dark">
                          <ThumbsUp size={13} /> Mandou bem
                        </p>
                        <ul className="flex flex-col gap-1 text-[12.5px] leading-relaxed">
                          {feedback.pontos_fortes.map((p, i) => (
                            <li key={i} className="flex gap-2">
                              <span className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-questly-green" />
                              <MathText text={p} />
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {feedback.dica && (
                      <div className="flex items-start gap-2 rounded-xl bg-questly-gold-light px-3 py-2.5 text-[12.5px] leading-relaxed text-foreground">
                        <Lightbulb size={15} className="mt-0.5 shrink-0 text-questly-gold-dark" />
                        <span>
                          <strong className="font-semibold">Dica: </strong>
                          <MathText text={feedback.dica} />
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Sua resposta (na autocorreção, pra comparar lado a lado) */}
                {modo === "auto" && fase === "avaliando" && (texto.trim() || fotos.length > 0) && (
                  <details className="surface group p-4" open>
                    <summary className="cursor-pointer list-none text-[12.5px] font-semibold text-muted-foreground">
                      Sua resolução <span className="font-normal">(toque pra esconder)</span>
                    </summary>
                    {texto.trim() && (
                      <div className="mt-3 text-[14px] leading-relaxed">
                        <MathText text={texto} />
                      </div>
                    )}
                    {fotos.length > 0 && (
                      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {fotos.map((f, i) => (
                          <a key={f.chave} href={f.previa} target="_blank" rel="noreferrer" className="block">
                            {/* eslint-disable-next-line @next/next/no-img-element -- blob: local */}
                            <img
                              src={f.previa}
                              alt={`Página ${i + 1}`}
                              className="aspect-[3/4] w-full rounded-xl border border-border object-cover"
                            />
                          </a>
                        ))}
                      </div>
                    )}
                  </details>
                )}

                <div className="surface p-4 sm:p-5">
                  <p className="font-heading text-[15px] font-semibold">Rubrica de correção</p>
                  <p className="mb-3.5 mt-0.5 text-[12px] leading-relaxed text-muted-foreground">
                    {fase === "salvo"
                      ? "Como cada critério ficou nesta tentativa."
                      : modo === "ia"
                        ? "Discorda de algum veredito? Mude — a nota recalcula na hora."
                        : "Para cada critério, marque o quanto sua resolução cumpriu. Seja honesto: o treino é seu."}
                  </p>
                  <RubricaPainel
                    rubrica={questao.rubrica}
                    niveis={niveis}
                    comentarios={modo === "ia" ? comentarios : undefined}
                    niveisIa={modo === "ia" ? niveisIa : undefined}
                    editavel={fase === "avaliando"}
                    onMudar={(id, n) => setNiveis((atual) => ({ ...atual, [id]: n }))}
                  />
                </div>

                {erro && fase === "avaliando" && (
                  <div className="flex items-start gap-2 rounded-2xl border border-questly-red/30 bg-questly-red-light px-4 py-3 text-[12.5px] text-questly-red-dark">
                    <AlertTriangle size={15} className="mt-0.5 shrink-0" /> {erro}
                  </div>
                )}

                {fase === "salvo" && (
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    <button
                      type="button"
                      onClick={refazer}
                      className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-border bg-card text-[13px] font-semibold transition-colors hover:border-foreground/30"
                    >
                      <RotateCcw size={15} /> Refazer
                    </button>
                    {proximaId ? (
                      <Link
                        href={`/discursivas/${proximaId}`}
                        className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-questly-purple-deep text-[13px] font-semibold text-white shadow-sm transition-all hover:brightness-110 sm:col-span-2"
                      >
                        Próxima questão <ArrowRight size={15} />
                      </Link>
                    ) : (
                      <Link
                        href="/discursivas"
                        className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-questly-purple-deep text-[13px] font-semibold text-white shadow-sm sm:col-span-2"
                      >
                        Ver outras questões <ArrowRight size={15} />
                      </Link>
                    )}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
          )}
        </div>
      </div>

      {/* Barra fixa de ação */}
      {((fase === "resolvendo" && painel === "resolver") || fase === "avaliando") && (
        <div className="fixed inset-x-0 bottom-[calc(56px+env(safe-area-inset-bottom))] z-30 border-t border-border bg-background/90 py-3 backdrop-blur-md lg:bottom-0">
          <div className="casca flex items-center gap-3">
            {fase === "resolvendo" ? (
              <>
                <p className="hidden flex-1 text-[12px] text-muted-foreground sm:block">
                  {enviandoFoto
                    ? "Enviando foto…"
                    : temResposta
                      ? "Pronto? Entregue quando terminar — como na prova."
                      : "Mande a foto da folha ou digite a resolução para entregar."}
                </p>
                <button
                  type="button"
                  onClick={entregar}
                  disabled={!temResposta || enviandoFoto}
                  className="ml-auto inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-questly-purple-deep px-6 text-[14px] font-semibold text-white shadow-sm transition-all enabled:hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
                >
                  {enviandoFoto ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                  Entregar para correção
                </button>
              </>
            ) : (
              <>
                <p className="hidden flex-1 text-[12px] text-muted-foreground sm:block">
                  {tudoMarcado
                    ? `Nota: ${formatarNota(notaAoVivo)} de ${formatarNota(max)}`
                    : `Faltam ${questao.rubrica.filter((c) => !niveis[c.id]).length} critério(s) para marcar.`}
                </p>
                <button
                  type="button"
                  onClick={salvar}
                  disabled={!tudoMarcado || salvando}
                  className="ml-auto inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-questly-green px-6 text-[14px] font-semibold text-white shadow-sm transition-all enabled:hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-45 dark:text-[#0c1512] sm:w-auto"
                >
                  {salvando ? <Loader2 size={16} className="animate-spin" /> : <ClipboardCheck size={16} />}
                  Salvar nota
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <ModalPainel aberto={formularioAberto} titulo="Formulário" onFechar={() => setFormularioAberto(false)} largura="max-w-xl">
        <FormularioView compacto inicial={disciplinaDoFormulario(contexto.materiaNome)} />
      </ModalPainel>
    </div>
  );
}

/** "Limites · 2 de 5" com anterior/próxima e bolinhas de feitas — dá pra
 *  atravessar o assunto inteiro sem voltar à lista. */
function NavSequencia({ ids, pos, feitas, topico }: { ids: string[]; pos: number; feitas: string[]; topico: string | null }) {
  const anterior = ids[pos - 1];
  const proxima = ids[pos + 1];
  const feitasSet = new Set(feitas);
  const botao =
    "flex size-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:text-foreground";
  return (
    <div className="flex items-center gap-2">
      {anterior ? (
        <Link href={`/discursivas/${anterior}`} aria-label="Questão anterior" className={botao}>
          <ChevronLeft size={16} />
        </Link>
      ) : (
        <span className={`${botao} opacity-40`} aria-hidden>
          <ChevronLeft size={16} />
        </span>
      )}
      <div className="hidden flex-col items-center sm:flex">
        <span className="max-w-[220px] truncate text-[11.5px] font-semibold text-muted-foreground">
          {topico ?? "Assunto"} · {pos + 1} de {ids.length}
        </span>
        <span className="mt-1 flex gap-1">
          {ids.map((id, i) => (
            <Link
              key={id}
              href={`/discursivas/${id}`}
              aria-label={`Questão ${i + 1}`}
              className={`h-1.5 rounded-full transition-all ${i === pos ? "w-5 bg-questly-purple" : feitasSet.has(id) ? "w-1.5 bg-questly-green" : "w-1.5 bg-foreground/20"}`}
            />
          ))}
        </span>
      </div>
      <span className="text-[12px] font-semibold text-muted-foreground sm:hidden">
        {pos + 1}/{ids.length}
      </span>
      {proxima ? (
        <Link href={`/discursivas/${proxima}`} aria-label="Próxima questão" className={botao}>
          <ChevronRight size={16} />
        </Link>
      ) : (
        <span className={`${botao} opacity-40`} aria-hidden>
          <ChevronRight size={16} />
        </span>
      )}
    </div>
  );
}