"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  BookOpenCheck,
  Camera,
  ChevronDown,
  ChevronLeft,
  ClipboardCheck,
  Clock,
  Download,
  FileText,
  Lightbulb,
  Loader2,
  Send,
  Sparkles,
  ThumbsUp,
  XCircle,
} from "lucide-react";
import { MathText } from "@/components/questao/math-text";
import { TextoRico } from "@/components/discursivas/texto-rico";
import { NotaAnel } from "@/components/discursivas/nota-anel";
import { RubricaPainel } from "@/components/discursivas/rubrica-painel";
import { FotosResposta, type FotoResposta } from "@/components/discursivas/fotos-resposta";
import { FolhaProvaDiscursiva } from "@/components/discursivas/folha-prova-discursiva";
import { corrigirProvaComIaAction, salvarAutocorrecaoProvaAction } from "@/lib/discursivas/provas-actions";
import type { DadosProva, QuestaoDaProva } from "@/lib/discursivas/provas-data";
import {
  MAX_FOTOS_PROVA,
  calcularNota,
  faixaDaNota,
  formatarNota,
  notaFinalProva,
  notaMaxima,
  rotuloDificuldade,
  type AvaliacaoCriterio,
  type NivelCriterio,
} from "@/lib/discursivas/tipos";

type Fase = "resolvendo" | "entregar" | "corrigindo" | "autocorrigindo";

function relogio(seg: number): string {
  const s = Math.max(0, Math.floor(seg));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${String(m).padStart(2, "0")}:${ss}`;
}

const ETAPAS_IA = [
  "Lendo as folhas da sua prova…",
  "Achando a resolução de cada questão…",
  "Conferindo critério por critério…",
  "Somando a nota final…",
];

export function ProvaDiscursivaView({ dados, userId }: { dados: DadosProva; userId: string }) {
  if (dados.status === "corrigida") return <ResultadoProva dados={dados} />;
  return <ProvaEmAndamento dados={dados} userId={userId} />;
}

// ─────────────────────────────────────────────────────────────────────────────
// Em andamento
// ─────────────────────────────────────────────────────────────────────────────

function ProvaEmAndamento({ dados, userId }: { dados: DadosProva; userId: string }) {
  const router = useRouter();
  const { questoes, cotaIa } = dados;
  const [fase, setFase] = useState<Fase>("resolvendo");
  const [agora, setAgora] = useState<number | null>(null);
  const [fotos, setFotos] = useState<FotoResposta[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const [etapaIa, setEtapaIa] = useState(0);
  const [niveis, setNiveis] = useState<Record<string, Record<string, NivelCriterio | undefined>>>({});
  const [salvando, iniciarSalvar] = useTransition();
  const [gerandoPdf, setGerandoPdf] = useState(false);
  const [pdf, setPdf] = useState<{ url: string; nome: string } | null>(null);
  const folhaRef = useRef<HTMLDivElement>(null);

  // Relógio: o horário vem do intervalo (setState no callback, não no corpo
  // do efeito). O fim é derivado de iniciada_em — recarregar não zera a prova.
  useEffect(() => {
    const tick = () => setAgora(Date.now());
    const primeiro = setTimeout(tick, 0);
    const t = setInterval(tick, 1000);
    return () => {
      clearTimeout(primeiro);
      clearInterval(t);
    };
  }, []);

  useEffect(() => {
    if (fase !== "corrigindo") return;
    const t = setInterval(() => setEtapaIa((e) => Math.min(e + 1, ETAPAS_IA.length - 1)), 9000);
    return () => clearInterval(t);
  }, [fase]);

  useEffect(() => {
    return () => {
      if (pdf) URL.revokeObjectURL(pdf.url);
    };
  }, [pdf]);

  const fim = new Date(dados.iniciadaEm).getTime() + dados.duracaoMin * 60_000;
  const restante = agora == null ? null : (fim - agora) / 1000;
  const esgotou = restante != null && restante <= 0;

  const fotosProntas = fotos.filter((f) => f.estado === "pronta" && f.caminho).map((f) => f.caminho!) as string[];
  const enviandoFoto = fotos.some((f) => f.estado === "enviando");
  const restantesIa = Math.max(0, cotaIa.limite - cotaIa.usadas);

  // Autocorreção: nota ao vivo
  const notasAuto = questoes.map((q) => {
    const n = niveis[q.id] ?? {};
    const av: AvaliacaoCriterio[] = q.rubrica.filter((c) => n[c.id]).map((c) => ({ criterio_id: c.id, nivel: n[c.id]! }));
    return { q, av, nota: calcularNota(q.rubrica, av), max: notaMaxima(q.rubrica), completa: q.rubrica.every((c) => n[c.id]) };
  });
  const tudoMarcado = notasAuto.every((x) => x.completa);
  const notaAoVivo = notaFinalProva(notasAuto.map((x) => ({ nota: x.nota, max: x.max })));

  async function baixarPdf() {
    const folha = folhaRef.current;
    if (!folha || gerandoPdf) return;
    setErro(null);
    setGerandoPdf(true);
    try {
      const { baixarFolhaEmPdf } = await import("@/lib/imprimir/gerar-pdf");
      const nome = `prova-${dados.materiaNome.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-")}`;
      const { blob, nome: arquivo } = await baixarFolhaEmPdf({ folha, nomeArquivo: nome, email: dados.aluno.email });
      const url = URL.createObjectURL(blob);
      setPdf({ url, nome: arquivo });
      const ios = /iPad|iPhone|iPod/.test(navigator.userAgent);
      if (!ios) {
        const a = document.createElement("a");
        a.href = url;
        a.download = arquivo;
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
    } catch (e) {
      console.error("[prova-discursiva] pdf", e);
      setErro("Não consegui gerar o PDF agora. Tente de novo.");
    } finally {
      setGerandoPdf(false);
    }
  }

  async function corrigirIa() {
    setErro(null);
    setEtapaIa(0);
    setFase("corrigindo");
    window.scrollTo({ top: 0, behavior: "smooth" });
    const r = await corrigirProvaComIaAction({ provaId: dados.id, imagens: fotosProntas });
    if (!r.ok) {
      setErro(r.erro);
      setFase("entregar");
      return;
    }
    router.refresh();
  }

  function fecharAutocorrecao() {
    if (!tudoMarcado) return;
    setErro(null);
    iniciarSalvar(async () => {
      const avaliacoes: Record<string, AvaliacaoCriterio[]> = {};
      for (const x of notasAuto) avaliacoes[x.q.id] = x.av;
      const r = await salvarAutocorrecaoProvaAction({ provaId: dados.id, avaliacoes, imagens: fotosProntas });
      if (!r.ok) {
        setErro(r.erro);
        return;
      }
      router.refresh();
    });
  }

  const dataHoje = new Date(dados.iniciadaEm).toLocaleDateString("pt-BR");

  return (
    <div className="casca-leitura flex flex-col gap-5 pb-28 pt-4 lg:pt-6">
      {/* Folha fora da tela, pronta pro PDF */}
      <div aria-hidden className="pointer-events-none fixed left-[-12000px] top-0">
        <FolhaProvaDiscursiva
          ref={folhaRef}
          materiaNome={dados.materiaNome}
          questoes={questoes}
          duracaoMin={dados.duracaoMin}
          nomeAluno={dados.aluno.nome}
          emailAluno={dados.aluno.email}
          data={dataHoje}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Link
          href="/discursivas/prova"
          className="inline-flex min-h-9 items-center gap-0.5 rounded-lg pr-2 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ChevronLeft size={16} strokeWidth={2} /> Provas
        </Link>
        <div
          className={`ml-auto inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-[13px] font-semibold tabular-nums ${
            esgotou ? "border-questly-orange/50 bg-questly-orange-light text-questly-orange-dark" : "border-border bg-card"
          }`}
          title="Tempo restante de prova"
        >
          <Clock size={14} strokeWidth={2} />
          {restante == null ? "--:--" : esgotou ? "Tempo esgotado" : relogio(restante)}
        </div>
      </div>

      {/* Capa */}
      <section
        className="relative overflow-hidden rounded-3xl p-6 text-white shadow-lg sm:p-7"
        style={{ background: "linear-gradient(135deg, #1f1546 0%, #3b2477 55%, #5b3fc4 100%)" }}
      >
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/70">Prova discursiva</p>
        <h1 className="mt-1 font-heading text-[26px] font-semibold leading-tight sm:text-[30px]">{dados.materiaNome}</h1>
        <p className="mt-1.5 text-[13px] text-white/75">
          {questoes.length} {questoes.length === 1 ? "questão" : "questões"} · {dados.duracaoMin} min · nota final de 0 a 10
          (média das questões)
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={baixarPdf}
            disabled={gerandoPdf}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-white px-4 text-[13px] font-semibold text-[#2b1d5c] shadow-sm transition-all hover:brightness-95 disabled:opacity-70"
          >
            {gerandoPdf ? <Loader2 size={15} className="animate-spin" /> : <Download size={15} />}
            {gerandoPdf ? "Montando o PDF…" : "Baixar prova em PDF"}
          </button>
          {pdf && (
            <a
              href={pdf.url}
              download={pdf.nome}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-white/15 px-4 text-[13px] font-semibold text-white ring-1 ring-white/25"
            >
              <FileText size={15} /> Abrir o PDF
            </a>
          )}
        </div>
        <ol className="mt-5 grid gap-2 text-[12.5px] text-white/80 sm:grid-cols-3">
          {[
            "Baixe e imprima (ou resolva numa folha qualquer).",
            "Escreva o número da questão ao lado de cada resolução.",
            "Fotografe as folhas e envie aqui pra receber a nota.",
          ].map((t, i) => (
            <li key={i} className="flex gap-2 rounded-xl bg-white/10 px-3 py-2">
              <span className="font-bold text-white">{i + 1}.</span> {t}
            </li>
          ))}
        </ol>
      </section>

      {erro && (
        <div className="flex items-start gap-2 rounded-2xl border border-questly-red/30 bg-questly-red-light px-4 py-3 text-[12.5px] text-questly-red-dark">
          <AlertTriangle size={15} className="mt-0.5 shrink-0" /> {erro}
        </div>
      )}

      <AnimatePresence mode="wait">
        {fase === "resolvendo" && (
          <motion.div key="resolvendo" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex flex-col gap-4">
            {questoes.map((q, i) => (
              <CartaoQuestao key={q.id} q={q} numero={i + 1} />
            ))}
          </motion.div>
        )}

        {fase === "entregar" && (
          <motion.div key="entregar" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex flex-col gap-4">
            <div className="surface p-4 sm:p-5">
              <p className="flex items-center gap-2 font-heading text-[16px] font-semibold">
                <Camera size={17} /> Fotos da sua prova
              </p>
              <p className="mb-4 mt-0.5 text-[12.5px] leading-relaxed text-muted-foreground">
                Uma foto por folha, com boa luz e a folha inteira no quadro. Até {MAX_FOTOS_PROVA} fotos.
              </p>
              <FotosResposta
                userId={userId}
                fotos={fotos}
                onChange={(f) => setFotos(f)}
                maximo={MAX_FOTOS_PROVA}
                rotuloLimite="por prova"
              />
            </div>

            <button
              type="button"
              onClick={cotaIa.pro ? corrigirIa : () => router.push("/pro")}
              disabled={!cotaIa.disponivel || (cotaIa.pro && (restantesIa <= 0 || fotosProntas.length === 0 || enviandoFoto))}
              className="group relative overflow-hidden rounded-3xl p-5 text-left text-white shadow-lg transition-transform enabled:hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
              style={{ background: "linear-gradient(135deg, #2b1d5c 0%, #4a2a8a 55%, #6b3fb3 100%)" }}
            >
              <div className="flex items-start gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15">
                  <Sparkles size={20} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[15.5px] font-semibold">Corrigir a prova com IA</p>
                    <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wide">
                      {!cotaIa.disponivel ? "em breve" : !cotaIa.pro ? "Exclusivo Pro" : `${restantesIa} hoje`}
                    </span>
                  </div>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-white/75">
                    Um corretor lê as fotos, acha a resolução de cada questão, corrige pela rubrica e devolve a nota final
                    com o que você errou em cada uma.
                  </p>
                  {cotaIa.disponivel && !cotaIa.pro && (
                    <p className="mt-2 text-[12px] font-medium text-white">
                      Disponível só no plano Pro. Toque para conhecer — a autocorreção abaixo continua liberada.
                    </p>
                  )}
                  {fotosProntas.length === 0 && cotaIa.disponivel && cotaIa.pro && (
                    <p className="mt-2 text-[12px] font-medium text-white">Envie as fotos acima para liberar.</p>
                  )}
                  {cotaIa.disponivel && cotaIa.pro && restantesIa <= 0 && (
                    <p className="mt-2 text-[12px] font-medium text-white">
                      Acabaram as correções de prova de hoje
                      .
                    </p>
                  )}
                </div>
                <ArrowRight size={18} className="mt-1 shrink-0 opacity-70" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setFase("autocorrigindo");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="group surface surface-interativa flex items-start gap-3.5 p-5 text-left"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-questly-green-light text-questly-green-dark">
                <ClipboardCheck size={20} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[15.5px] font-semibold">Autocorreção com gabarito</p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
                  Veja a resolução comentada de cada questão e marque na rubrica o que você fez. A nota final sai na hora.
                  Ilimitada, e as fotos são opcionais.
                </p>
              </div>
              <ArrowRight size={18} className="mt-1 shrink-0 text-muted-foreground/60" />
            </button>

            <button
              type="button"
              onClick={() => setFase("resolvendo")}
              className="self-start rounded-lg px-1 py-1 text-[12.5px] font-medium text-muted-foreground hover:text-foreground"
            >
              ← Voltar para as questões
            </button>
          </motion.div>
        )}

        {fase === "corrigindo" && (
          <motion.div key="corrigindo" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="surface flex flex-col items-center gap-5 px-6 py-14 text-center">
            <div className="relative flex h-16 w-16 items-center justify-center">
              <span className="absolute inset-0 animate-ping rounded-full bg-questly-purple/20" />
              <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-questly-purple-deep text-white">
                <Sparkles size={24} />
              </span>
            </div>
            <div>
              <p className="font-heading text-[17px] font-semibold">Corrigindo sua prova</p>
              <AnimatePresence mode="wait">
                <motion.p key={etapaIa} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} className="mt-1 text-[13px] text-muted-foreground">
                  {ETAPAS_IA[etapaIa]}
                </motion.p>
              </AnimatePresence>
            </div>
            <p className="max-w-xs text-[11.5px] leading-relaxed text-muted-foreground">
              Uma prova inteira leva de 1 a 3 minutos. Não feche esta tela.
            </p>
          </motion.div>
        )}

        {fase === "autocorrigindo" && (
          <motion.div key="auto" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex flex-col gap-4">
            <div className="surface flex items-center gap-4 p-4 sm:p-5">
              <NotaAnel nota={notaAoVivo} max={10} tamanho={92} />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Nota da prova (ao vivo)</p>
                <p className="mt-0.5 font-heading text-[18px] font-semibold">
                  {tudoMarcado ? faixaDaNota(notaAoVivo, 10).rotulo : "Marque a rubrica de cada questão"}
                </p>
                <p className="mt-1 text-[12px] text-muted-foreground">Seja honesto: o treino é seu.</p>
              </div>
            </div>
            {notasAuto.map(({ q, nota, max, completa }, i) => (
              <section key={q.id} className="surface overflow-hidden">
                <div className="flex items-center gap-3 border-b border-border bg-muted/40 px-5 py-3">
                  <span className="text-[12px] font-bold uppercase tracking-wide">Questão {i + 1}</span>
                  {q.topicoNome && <span className="truncate text-[12px] text-muted-foreground">{q.topicoNome}</span>}
                  <span className={`ml-auto text-[12.5px] font-semibold tabular-nums ${completa ? "" : "text-muted-foreground"}`}>
                    {formatarNota(nota)} / {formatarNota(max)}
                  </span>
                </div>
                <div className="grid gap-5 p-5 lg:grid-cols-2">
                  <div className="min-w-0 text-[14px] leading-relaxed">
                    <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-questly-green-dark">
                      <BookOpenCheck size={13} /> Resolução comentada
                    </p>
                    <TextoRico texto={q.resolucao} />
                  </div>
                  <div className="min-w-0">
                    <RubricaPainel
                      rubrica={q.rubrica}
                      niveis={niveis[q.id] ?? {}}
                      editavel
                      onMudar={(id, n) => setNiveis((a) => ({ ...a, [q.id]: { ...(a[q.id] ?? {}), [id]: n } }))}
                    />
                  </div>
                </div>
              </section>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Barra fixa */}
      {(fase === "resolvendo" || fase === "autocorrigindo") && (
        <div className="fixed inset-x-0 bottom-[calc(56px+env(safe-area-inset-bottom))] z-30 border-t border-border bg-background/90 px-4 py-3 backdrop-blur-md lg:bottom-0">
          <div className="mx-auto flex max-w-[1180px] items-center gap-3">
            {fase === "resolvendo" ? (
              <>
                <p className="hidden flex-1 text-[12px] text-muted-foreground sm:block">
                  Terminou no papel? Envie as fotos e escolha como corrigir.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setFase("entregar");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="ml-auto inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-questly-purple-deep px-6 text-[14px] font-semibold text-white shadow-sm transition-all hover:brightness-110 sm:w-auto"
                >
                  <Send size={16} /> Terminei — entregar prova
                </button>
              </>
            ) : (
              <>
                <p className="hidden flex-1 text-[12px] text-muted-foreground sm:block">
                  {tudoMarcado
                    ? `Nota final: ${formatarNota(notaAoVivo)} de 10`
                    : "Marque todos os critérios de todas as questões."}
                </p>
                <button
                  type="button"
                  onClick={() => setFase("entregar")}
                  className="hidden h-11 items-center rounded-xl border border-border bg-card px-4 text-[13px] font-semibold sm:inline-flex"
                >
                  Voltar
                </button>
                <button
                  type="button"
                  onClick={fecharAutocorrecao}
                  disabled={!tudoMarcado || salvando}
                  className="ml-auto inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-questly-green px-6 text-[14px] font-semibold text-white shadow-sm transition-all enabled:hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-45 dark:text-[#0c1512] sm:w-auto"
                >
                  {salvando ? <Loader2 size={16} className="animate-spin" /> : <ClipboardCheck size={16} />}
                  Fechar a nota
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function CartaoQuestao({ q, numero }: { q: QuestaoDaProva; numero: number }) {
  const dif = rotuloDificuldade(q.dificuldade);
  return (
    <article className="surface overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-border bg-muted/40 px-5 py-3">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-questly-purple-deep text-[13px] font-bold text-white">
          {numero}
        </span>
        {q.topicoNome && <span className="text-[12.5px] font-semibold">{q.topicoNome}</span>}
        <span className="ml-auto flex items-center gap-1.5">
          {dif && (
            <span className="rounded-full bg-card px-2 py-0.5 text-[10.5px] font-semibold text-muted-foreground ring-1 ring-border">{dif}</span>
          )}
          <span className="rounded-full bg-card px-2 py-0.5 text-[10.5px] font-semibold text-muted-foreground ring-1 ring-border">
            ~{q.tempo_estimado_min} min
          </span>
        </span>
      </div>
      <div className="px-5 py-5 text-[15.5px] leading-relaxed">
        <TextoRico texto={q.enunciado} />
        {q.imagem_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={q.imagem_url} alt="Figura do enunciado" className="mt-4 max-h-72 w-auto max-w-full object-contain" />
        )}
      </div>
    </article>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Resultado
// ─────────────────────────────────────────────────────────────────────────────

function ResultadoProva({ dados }: { dados: DadosProva }) {
  const nota = dados.nota ?? 0;
  const faixa = faixaDaNota(nota, 10);
  const porQuestao = new Map(dados.correcoes.map((c) => [c.questaoId, c]));
  const [aberta, setAberta] = useState<string | null>(null);
  const min = dados.tempoGastoSeg != null ? Math.round(dados.tempoGastoSeg / 60) : null;

  return (
    <div className="casca-leitura flex flex-col gap-5 pb-16 pt-4 lg:pt-6">
      <Link
        href="/discursivas/prova"
        className="inline-flex min-h-9 items-center gap-0.5 self-start rounded-lg pr-2 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronLeft size={16} strokeWidth={2} /> Provas
      </Link>

      <section className="surface flex flex-col items-center gap-5 p-6 text-center sm:flex-row sm:text-left">
        <NotaAnel nota={nota} max={10} tamanho={132} espessura={12} />
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
            Prova de {dados.materiaNome} · {dados.modo === "ia" ? "corrigida por IA" : "autocorreção"}
          </p>
          <p className="mt-1 font-heading text-[28px] font-semibold leading-tight">
            Nota {formatarNota(nota)} <span className="text-[18px] text-muted-foreground">/ 10</span>
          </p>
          <p
            className={`mt-1 text-[14px] font-semibold ${
              faixa.tom === "verde" ? "text-questly-green-dark" : faixa.tom === "ouro" ? "text-questly-gold-dark" : "text-questly-red-dark"
            }`}
          >
            {faixa.rotulo}
          </p>
          <p className="mt-1 text-[12.5px] text-muted-foreground">
            {dados.questoes.length} questões{min != null ? ` · ${min} min do início à entrega` : ""}
          </p>
        </div>
      </section>

      {dados.feedback?.comentarioGeral && (
        <div className="surface flex items-start gap-3 p-4 sm:p-5">
          <Sparkles size={18} className="mt-0.5 shrink-0 text-questly-purple" />
          <div className="text-[13.5px] leading-relaxed">
            <MathText text={dados.feedback.comentarioGeral} />
            {dados.feedback.legibilidade !== "boa" && (
              <p className="mt-2 flex items-center gap-1.5 text-[12px] text-questly-orange-dark">
                <AlertTriangle size={13} /> Algumas folhas estavam difíceis de ler; a correção pode ter perdido passos.
              </p>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3">
        {dados.questoes.map((q, i) => {
          const c = porQuestao.get(q.id);
          const nq = c?.nota ?? 0;
          const mq = c?.notaMaxima ?? notaMaxima(q.rubrica);
          const aberto = aberta === q.id;
          const niveis: Record<string, NivelCriterio> = {};
          const comentarios: Record<string, string | null | undefined> = {};
          (c?.avaliacao ?? []).forEach((a) => {
            niveis[a.criterio_id] = a.nivel;
            comentarios[a.criterio_id] = a.comentario;
          });
          return (
            <section key={q.id} className="surface overflow-hidden">
              <button
                type="button"
                onClick={() => setAberta(aberto ? null : q.id)}
                className="flex w-full items-center gap-3.5 px-4 py-3.5 text-left sm:px-5"
              >
                <NotaAnel nota={nq} max={mq} tamanho={46} espessura={5} />
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-semibold">
                    Questão {i + 1}
                    {q.topicoNome ? <span className="font-normal text-muted-foreground"> · {q.topicoNome}</span> : null}
                  </p>
                  <p className="text-[12px] text-muted-foreground">
                    {formatarNota(nq)} de {formatarNota(mq)}
                    {c?.feedback?.resumo ? " · ver correção" : ""}
                  </p>
                </div>
                <ChevronDown size={18} className={`shrink-0 text-muted-foreground transition-transform ${aberto ? "rotate-180" : ""}`} />
              </button>
              {aberto && (
                <div className="flex flex-col gap-4 border-t border-border px-4 py-4 sm:px-5">
                  <div className="text-[14.5px] leading-relaxed">
                    <TextoRico texto={q.enunciado} />
                  </div>
                  {c?.feedback && (
                    <div className="flex flex-col gap-3 rounded-2xl bg-muted/50 p-4">
                      <div className="text-[13.5px] leading-relaxed">
                        <MathText text={c.feedback.resumo} />
                      </div>
                      {c.feedback.erros.length > 0 && (
                        <ul className="flex flex-col gap-2">
                          {c.feedback.erros.map((e, k) => (
                            <li key={k} className="flex gap-2 rounded-xl bg-questly-red-light/60 px-3 py-2 text-[12.5px] leading-relaxed">
                              <XCircle size={14} className="mt-0.5 shrink-0 text-questly-red-dark" />
                              <span>
                                <strong className="font-semibold">
                                  <MathText text={e.onde} />:
                                </strong>{" "}
                                <MathText text={e.explicacao} />
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                      {c.feedback.pontos_fortes.length > 0 && (
                        <p className="flex gap-2 text-[12.5px] leading-relaxed">
                          <ThumbsUp size={14} className="mt-0.5 shrink-0 text-questly-green-dark" />
                          <span>
                            <MathText text={c.feedback.pontos_fortes.join(" · ")} />
                          </span>
                        </p>
                      )}
                      {c.feedback.dica && (
                        <p className="flex gap-2 rounded-xl bg-questly-gold-light px-3 py-2 text-[12.5px] leading-relaxed">
                          <Lightbulb size={14} className="mt-0.5 shrink-0 text-questly-gold-dark" />
                          <span>
                            <strong className="font-semibold">Dica: </strong>
                            <MathText text={c.feedback.dica} />
                          </span>
                        </p>
                      )}
                    </div>
                  )}
                  <RubricaPainel
                    rubrica={q.rubrica}
                    niveis={niveis}
                    comentarios={dados.modo === "ia" ? comentarios : undefined}
                    editavel={false}
                    onMudar={() => {}}
                  />
                  <details className="rounded-2xl border border-border">
                    <summary className="flex cursor-pointer items-center gap-2 px-4 py-3 text-[13px] font-semibold text-questly-green-dark">
                      <BookOpenCheck size={15} /> Resolução comentada
                    </summary>
                    <div className="border-t border-border px-4 py-4 text-[14px] leading-relaxed">
                      <TextoRico texto={q.resolucao} />
                      {q.resposta_final && (
                        <div className="mt-4 rounded-xl bg-muted px-3.5 py-2.5 text-[13.5px]">
                          <span className="mr-1.5 font-semibold">Resposta:</span>
                          <MathText text={q.resposta_final} />
                        </div>
                      )}
                    </div>
                  </details>
                  <Link
                    href={`/discursivas/${q.id}`}
                    className="self-start text-[12.5px] font-semibold text-questly-purple-dark hover:underline"
                  >
                    Refazer esta questão sozinha →
                  </Link>
                </div>
              )}
            </section>
          );
        })}
      </div>

      <Link
        href="/discursivas/prova"
        className="inline-flex h-12 items-center justify-center gap-2 self-center rounded-xl bg-questly-purple-deep px-7 text-[14px] font-semibold text-white shadow-sm transition-all hover:brightness-110"
      >
        Montar outra prova <ArrowRight size={16} />
      </Link>
    </div>
  );
}