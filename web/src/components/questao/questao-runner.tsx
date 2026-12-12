"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Atom,
  BarChart3,
  BookOpen,
  Brain,
  BrainCircuit,
  Calculator,
  Check,
  CheckCircle2,
  Crown,
  Dices,
  Dna,
  Dumbbell,
  Flame,
  FlaskConical,
  Globe,
  Landmark,
  Lightbulb,
  Lock,
  NotebookPen,
  PartyPopper,
  Printer,
  Search,
  Sparkles,
  Trophy,
  X,
  XCircle,
  Zap,
} from "lucide-react";
import { MathText } from "@/components/questao/math-text";
import {
  FiguraQuestao,
  figurasDaPergunta,
  usePrefetchFiguras,
} from "@/components/questao/figura-questao";
import { QuestaoAcoes } from "@/components/questao/questao-acoes";
import { TutorIa } from "@/components/tutor/tutor-ia";
import { QuestaoComentarios } from "@/components/questao/questao-comentarios";
import { SeloPrivado } from "@/components/questao/selo-privado";
import { corDaDisciplina } from "@/lib/questao/disciplina-cor";
import {
  questlyDegrauCombo,
  questlyMultiplicadorCombo,
  questlyXpDaResposta,
} from "@/lib/questly/shared";
import {
  questlyMarcoAtingido,
  questlyMarcoBloqueadoPeloPlano,
  type MarcoDiario,
} from "@/lib/questly/marcos";
import { AVISO_RESTANTE, QUESTOES_DIA_FREE } from "@/lib/plano/limites";
import { ProMark } from "@/components/plano/pro-ui";
import { AvisoProLancamento } from "@/components/plano/aviso-pro-lancamento";
import { Insignia } from "@/components/insignias/insignia";
import {
  aceitarDesafioAction,
  classificarMotivoErroAction,
  continuarPraticandoAction,
  finalizarMissaoAction,
  praticarProximoTopicoAction,
  refazerErrosDaListaAction,
  registrarRespostaAction,
  type EvolucaoDominio,
  type FinalizarMissaoResultado,
} from "@/lib/questao/actions";
import {
  alternarFavoritoAction,
  salvarNotaAction,
} from "@/lib/anotacoes/actions";
import {
  guardarErrosDaListaAction,
  guardarNoCadernoAction,
  removerDoCadernoAction,
} from "@/lib/caderno/actions";
import type { MissaoResumo, Pergunta } from "@/lib/questao/types";
import { hrefQuestao, rotuloOrigem } from "@/lib/questao/navegacao";
import { ConviteLembrete } from "@/components/pwa/convite-lembrete";
import {
  PainelEstatisticas,
  useEstatisticasQuestao,
} from "@/components/questao/estatisticas-questao";
import { BarraNav, BotaoNav } from "@/components/ui/botao-nav";
import { BarraAcoes, BotaoAcao } from "@/components/ui/botao-acao";

type EstadoPergunta = {
  selecionada: string | null;
  respondida: boolean;
  correta: boolean | null;
  riscadas: Set<string>;
  attemptId: string | null;
  motivoErro: string | null;
  xpConcedido: number;
  /** acertos seguidos NO MOMENTO desta resposta (0 se errou) */
  combo: number;
  /** dias desde o erro anterior nesta MESMA questão, quando ele acertou agora
   *  (null = não é uma redenção) */
  redencaoDias: number | null;
};

const MOTIVOS_ERRO = [
  { valor: "conceito", rotulo: "Não sabia o conceito", icone: BookOpen },
  { valor: "calculo", rotulo: "Errei a conta", icone: Calculator },
  { valor: "interpretacao", rotulo: "Interpretei errado", icone: Search },
  { valor: "chute", rotulo: "Chutei", icone: Dices },
];

// Componente estático (não uma variável de componente dinâmica) por causa da
// regra react-hooks/static-components do compilador do React 19 — ver
// web/CLAUDE.md: nada de `const Icone = mapa(nome)` + `<Icone/>` no render.
function IconeDisciplina({
  nome,
  className,
}: {
  nome: string | null;
  className?: string;
}) {
  const props = { size: 20, strokeWidth: 2, className };
  if (!nome) return <BookOpen {...props} />;
  if (/matemátic|cálculo|calculo|algebr|geometri/i.test(nome))
    return <Calculator {...props} />;
  if (/física|fisica|eletromag|mecânic|mecanic/i.test(nome))
    return <Atom {...props} />;
  if (/bio/i.test(nome)) return <Dna {...props} />;
  if (/quí?mic|quimic/i.test(nome)) return <FlaskConical {...props} />;
  if (/geografi/i.test(nome)) return <Globe {...props} />;
  if (/históri|historia|human|filosofi|sociologi/i.test(nome))
    return <Landmark {...props} />;
  return <BookOpen {...props} />;
}

function estadoInicial(): EstadoPergunta {
  return {
    selecionada: null,
    respondida: false,
    correta: null,
    riscadas: new Set(),
    attemptId: null,
    motivoErro: null,
    xpConcedido: 0,
    combo: 0,
    redencaoDias: null,
  };
}

export function QuestaoRunner({
  missao,
  perguntas,
  jaAcertadasAntesIds,
  jaTentadasAntesIds,
  topicosMestreInicioIds,
  maestriaInicio,
  streakAtual,
  chavePushPublica,
  favoritosIniciaisIds,
  cadernoIniciaisIds,
  notasIniciais,
  ehPro,
  restanteHoje,
  voltarHref,
  disciplinaNome,
  ehAdmin,
}: {
  missao: MissaoResumo;
  perguntas: Pergunta[];
  jaAcertadasAntesIds: string[];
  jaTentadasAntesIds: string[];
  topicosMestreInicioIds: string[];
  /** Domínio por tópico quando a lista abriu — o "antes" do delta que a tela
   *  de resultado mostra. Tirado no servidor, ver questao/page.tsx. */
  maestriaInicio: Record<string, number>;
  /** ofensiva atual — o convite de lembrete só aparece pra quem tem uma
   *  sequência pra proteger */
  streakAtual: number;
  /** chave VAPID pública; null = push não configurado no servidor */
  chavePushPublica: string | null;
  favoritosIniciaisIds: string[];
  /** Questões DESTA lista que já estão no Caderno de Erros. */
  cadernoIniciaisIds: string[];
  notasIniciais: Record<string, string>;
  ehPro: boolean;
  /** Questões que ainda cabem hoje no plano grátis. null = Pro (sem teto). */
  restanteHoje: number | null;
  /** Pra onde o "X" devolve o aluno (ver lib/questao/navegacao.ts). */
  voltarHref: string;
  disciplinaNome: string | null;
  ehAdmin: boolean;
}) {
  const router = useRouter();
  const [perguntasState, setPerguntasState] = useState(perguntas);
  const [estados, setEstados] = useState<EstadoPergunta[]>(() =>
    perguntas.map(estadoInicial),
  );
  const [indiceAtual, setIndiceAtual] = useState(0);
  const [acertos, setAcertos] = useState(0);
  const [erros, setErros] = useState(0);
  const [xpGanho, setXpGanho] = useState(0);
  const [view, setView] = useState<"questao" | "resultado">("questao");
  const [finalizando, setFinalizando] = useState(false);
  const [resultadoExtra, setResultadoExtra] =
    useState<FinalizarMissaoResultado | null>(null);
  const [tempoGastoMinMissao, setTempoGastoMinMissao] = useState(0);
  const [flash, setFlash] = useState<{
    tipo: "ok" | "bad";
    key: number;
  } | null>(null);
  const [xpFloat, setXpFloat] = useState<{
    xp: number;
    key: number;
    tipo: "ok" | "bad";
  } | null>(null);
  // Combo = acertos seguidos na sessão. Fica em state (e não só em ref)
  // porque a barra do topo mostra ele ao vivo.
  const [combo, setCombo] = useState(0);
  const [melhorCombo, setMelhorCombo] = useState(0);
  const [marco, setMarco] = useState<{
    marco: MarcoDiario;
    key: number;
  } | null>(null);
  const [desafioAceitando, setDesafioAceitando] = useState(false);
  const [favoritos, setFavoritos] = useState<Set<string>>(
    new Set(favoritosIniciaisIds),
  );
  const [caderno, setCaderno] = useState<Set<string>>(
    new Set(cadernoIniciaisIds),
  );
  // Quanto sobrou do teto diário do plano grátis. Desce a cada resposta e é
  // RECONCILIADO com o número do servidor depois de cada registro — outra aba
  // aberta na mesma conta gasta do mesmo teto, e o cliente não teria como
  // saber disso sozinho.
  const [restante, setRestante] = useState<number | null>(restanteHoje);
  // Aviso curto de "não deu" pras ações da biblioteca (favorito/anotação).
  // Ganhou razão de existir com os tetos do plano grátis: bater no limite de
  // favoritos deixou de ser um erro raro de banco e virou caminho COMUM — e
  // até aqui a estrela só voltava sozinha, sem explicar nada, que é
  // exatamente a sensação de "o app quebrou".
  const [avisoBiblioteca, setAvisoBiblioteca] = useState<string | null>(null);
  const [notas, setNotas] = useState<Record<string, string>>(notasIniciais);

  const jaAcertadasAntes = useRef(new Set(jaAcertadasAntesIds));
  const jaTentadasAntes = useRef(new Set(jaTentadasAntesIds));
  const comboRef = useRef(0);
  const topicosMestreInicio = useRef(new Set(topicosMestreInicioIds));
  // Ref pelo mesmo motivo do conjunto acima: o ponto de partida não pode
  // mudar no meio da lista, nem provocar redesenho.
  const dominioInicio = useRef(maestriaInicio);
  const tempoInicioMissaoMs = useRef(0);
  const tempoInicioPergunta = useRef(new Map<number, number>());
  const correctBtnRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    tempoInicioMissaoMs.current = Date.now();
  }, []);

  useEffect(() => {
    if (!tempoInicioPergunta.current.has(indiceAtual)) {
      tempoInicioPergunta.current.set(indiceAtual, Date.now());
    }
  }, [indiceAtual]);

  // Puxa as figuras das duas próximas questões enquanto o aluno responde esta —
  // é o que faz a imagem já estar pronta quando ele avança (ver figura-questao).
  usePrefetchFiguras(
    perguntasState
      .slice(indiceAtual, indiceAtual + 3)
      .flatMap((p) => figurasDaPergunta(p)),
  );

  const pergunta = perguntasState[indiceAtual];
  const estado = estados[indiceAtual];

  function atualizarEstado(indice: number, patch: Partial<EstadoPergunta>) {
    setEstados((prev) =>
      prev.map((e, i) => (i === indice ? { ...e, ...patch } : e)),
    );
  }

  function selecionarAlternativa(letra: string) {
    if (estado.respondida) return;
    atualizarEstado(indiceAtual, { selecionada: letra });
  }

  function toggleRiscar(letra: string) {
    if (estado.respondida) return;
    const riscadas = new Set(estado.riscadas);
    if (riscadas.has(letra)) riscadas.delete(letra);
    else riscadas.add(letra);
    atualizarEstado(indiceAtual, { riscadas });
  }

  async function confirmarResposta() {
    if (estado.respondida || !estado.selecionada) return;
    // Teto do dia estourado: nem tenta. A parede já está na tela (ver
    // `bateuOTeto` no render), isto só impede o atalho de teclado.
    if (restante !== null && restante <= 0) return;

    const correta = estado.selecionada === pergunta.gabarito;
    const inicio = tempoInicioPergunta.current.get(indiceAtual) ?? Date.now();
    const tempoSeg = Math.round((Date.now() - inicio) / 1000);

    // Combo: acerto avança a sequência, erro zera na hora.
    const acertosSeguidos = correta ? comboRef.current + 1 : 0;
    comboRef.current = acertosSeguidos;
    setCombo(acertosSeguidos);
    setMelhorCombo((m) => Math.max(m, acertosSeguidos));

    // Mesma função que o servidor usa pra recomputar o placar autoritativo
    // (lib/questao/actions.ts) — o número que sobe na tela é o que entra no
    // XP total. Errar também paga (consolação), desde que seja a primeira
    // vez que o aluno encara essa questão.
    const xpPergunta = questlyXpDaResposta({
      dificuldade: pergunta.dificuldade,
      correta,
      jaAcertouAntes: jaAcertadasAntes.current.has(pergunta.id),
      jaTentouAntes: jaTentadasAntes.current.has(pergunta.id),
      topicoMestre:
        !!pergunta.topic_id &&
        topicosMestreInicio.current.has(pergunta.topic_id),
      acertosSeguidos,
      // Mesma trava do servidor (QUESTLY_SEG_MIN_ESFORCO): o número que anima
      // na tela tem que ser o que entra no ranking. O servidor ainda vai
      // clampar isto contra o relógio dele — aqui é só pra não prometer XP
      // que não vem.
      segundosGastos: tempoSeg,
    });

    if (correta) setAcertos((a) => a + 1);
    else setErros((e) => e + 1);
    setXpGanho((x) => x + xpPergunta);
    jaTentadasAntes.current.add(pergunta.id);

    atualizarEstado(indiceAtual, {
      respondida: true,
      correta,
      xpConcedido: xpPergunta,
      combo: acertosSeguidos,
    });

    setFlash({ tipo: correta ? "ok" : "bad", key: Date.now() });
    if (xpPergunta > 0) {
      setXpFloat({
        xp: xpPergunta,
        key: Date.now(),
        tipo: correta ? "ok" : "bad",
      });
    }

    const resultado = await registrarRespostaAction({
      questionId: pergunta.id,
      topicId: pergunta.topic_id,
      missaoId: missao.id,
      correta,
      tempoSeg,
      respostaMarcada: estado.selecionada,
      tempoMedioAnterior: pergunta.tempo_medio_seg,
    });

    // O servidor recusou: o teto estourou entre o carregamento da lista e
    // agora (outra aba, ou a página ficou aberta desde ontem). Desfaz o que
    // foi pintado otimisticamente e levanta a parede — gravar nada e mostrar
    // "acertou!" seria a pior combinação possível.
    if (resultado.bloqueado) {
      atualizarEstado(indiceAtual, {
        respondida: false,
        correta: false,
        xpConcedido: 0,
        selecionada: estado.selecionada,
      });
      if (correta) setAcertos((a) => Math.max(0, a - 1));
      else setErros((e) => Math.max(0, e - 1));
      setXpGanho((x) => Math.max(0, x - xpPergunta));
      setRestante(0);
      return;
    }

    if (restanteHoje !== null) {
      setRestante(
        Math.max(0, QUESTOES_DIA_FREE - (resultado.questoesHoje ?? 0)),
      );
    }

    atualizarEstado(indiceAtual, {
      attemptId: resultado.attemptId,
      redencaoDias: resultado.redencaoDias,
    });

    // Marco do dia (10/15/25/...): a contagem vem do servidor, então conta
    // questão respondida em QUALQUER missão de hoje, não só nesta sessão.
    const marcoAgora = questlyMarcoAtingido(resultado.questoesHoje ?? 0);
    if (marcoAgora) setMarco({ marco: marcoAgora, key: Date.now() });

    if (resultado.novoTempoMedio != null) {
      setPerguntasState((prev) =>
        prev.map((p, i) =>
          i === indiceAtual
            ? { ...p, tempo_medio_seg: resultado.novoTempoMedio! }
            : p,
        ),
      );
    }
  }

  async function classificarMotivo(motivo: string) {
    atualizarEstado(indiceAtual, { motivoErro: motivo });
    if (estado.attemptId) {
      await classificarMotivoErroAction(estado.attemptId, motivo);
    }
  }

  async function toggleFavorito() {
    const id = pergunta.id;
    const eraFavorito = favoritos.has(id);
    setFavoritos((prev) => {
      const next = new Set(prev);
      if (eraFavorito) next.delete(id);
      else next.add(id);
      return next;
    });
    const resultado = await alternarFavoritoAction(id);
    if ("error" in resultado) {
      setFavoritos((prev) => {
        const next = new Set(prev);
        if (eraFavorito) next.add(id);
        else next.delete(id);
        return next;
      });
      setAvisoBiblioteca(resultado.error);
    }
  }

  /**
   * Guardar/tirar do Caderno de Erros. Otimista como o favorito: o cartão
   * pinta na hora e só volta atrás se o servidor recusar (teto do plano) —
   * a captura tem que custar UM toque, e esperar o round-trip pra confirmar
   * é justamente a fricção que faz o aluno não usar o recurso.
   */
  async function toggleCaderno(indice = indiceAtual) {
    const alvo = perguntasState[indice];
    if (!alvo) return;
    const id = alvo.id;
    const jaTinha = caderno.has(id);

    setCaderno((prev) => {
      const next = new Set(prev);
      if (jaTinha) next.delete(id);
      else next.add(id);
      return next;
    });

    const resultado = jaTinha
      ? await removerDoCadernoAction(id)
      : await guardarNoCadernoAction(id, estados[indice]?.attemptId ?? null);

    if ("error" in resultado) {
      setCaderno((prev) => {
        const next = new Set(prev);
        if (jaTinha) next.add(id);
        else next.delete(id);
        return next;
      });
      setAvisoBiblioteca(resultado.error);
    }
  }

  async function salvarNota(texto: string) {
    const id = pergunta.id;
    const anterior = notas[id] ?? "";
    setNotas((prev) => ({ ...prev, [id]: texto }));
    const resultado = await salvarNotaAction(id, texto);
    // Sem isto, uma anotação recusada pelo teto do plano continuava na tela
    // como se tivesse sido salva — e sumia no próximo carregamento. Mentir
    // sobre ter guardado é pior que recusar.
    if ("error" in resultado) {
      setNotas((prev) => ({ ...prev, [id]: anterior }));
      setAvisoBiblioteca(resultado.error);
    }
  }

  function navegarPara(indice: number) {
    if (indice < 0 || indice >= perguntasState.length) return;
    setIndiceAtual(indice);
  }

  async function handleProximo() {
    if (indiceAtual >= perguntasState.length - 1) {
      await finalizarMissao();
    } else {
      navegarPara(indiceAtual + 1);
    }
  }

  async function finalizarMissao() {
    setFinalizando(true);
    const tempoMin = Math.max(
      1,
      Math.round((Date.now() - tempoInicioMissaoMs.current) / 60000),
    );
    setTempoGastoMinMissao(tempoMin);

    const resultado = await finalizarMissaoAction({
      missaoId: missao.id,
      tempoGastoMinMissao: tempoMin,
      topicosMestreInicioIds: Array.from(topicosMestreInicio.current),
      maestriaInicio: dominioInicio.current,
    });

    // O servidor é a autoridade: XP/acertos/erros são recomputados lá a partir
    // das tentativas reais. A tela de resultado mostra o que foi de fato
    // concedido (o placar local era só otimista/imediato).
    setAcertos(resultado.placar.acertos);
    setErros(resultado.placar.erros);
    setXpGanho(resultado.placar.xpGanho);
    setResultadoExtra(resultado);
    setFinalizando(false);
    setView("resultado");
  }

  async function aceitarDesafio() {
    if (!resultadoExtra?.desafio) return;
    setDesafioAceitando(true);
    const { missaoId } = await aceitarDesafioAction({
      subjectId: resultadoExtra.desafio.subjectId,
      topicoId: resultadoExtra.desafio.topicoId,
      questaoId: resultadoExtra.desafio.questaoId,
      tempoMedioSeg: resultadoExtra.desafio.tempoMedioSeg,
      dificuldade: resultadoExtra.desafio.dificuldade,
    });
    if (missaoId) {
      // O desafio herda a origem: encadear missões não pode ir apagando o
      // caminho de volta que o aluno trouxe.
      router.push(hrefQuestao(missaoId, voltarHref));
    } else {
      setDesafioAceitando(false);
    }
  }

  if (view === "resultado") {
    return (
      <ResultView
        streakAtual={streakAtual}
        chavePushPublica={chavePushPublica}
        missaoId={missao.id}
        acertos={acertos}
        erros={erros}
        xpGanho={xpGanho}
        melhorCombo={melhorCombo}
        tempoGastoMinMissao={tempoGastoMinMissao}
        tempoPrevistoMin={missao.tempo_previsto_min}
        resultadoExtra={resultadoExtra}
        desafioAceitando={desafioAceitando}
        onAceitarDesafio={aceitarDesafio}
        voltarHref={voltarHref}
      />
    );
  }

  // A parede do teto diário. Vem ANTES do render da questão porque a questão
  // seguinte não pode nem aparecer: mostrar o enunciado e recusar a resposta
  // seria gastar o conteúdo sem entregar o estudo.
  //
  // O aluno nunca fica preso: ele sempre pode ENCERRAR a lista e ficar com o
  // XP do que já respondeu. Um limite que sequestra o progresso do dia não
  // converte — irrita.
  const bateuOTeto = restante !== null && restante <= 0 && !estado.respondida;
  if (bateuOTeto) {
    return (
      <LimiteDiarioView
        respondidasNestaLista={estados.filter((e) => e.respondida).length}
        finalizando={finalizando}
        onEncerrar={finalizarMissao}
        voltarHref={voltarHref}
      />
    );
  }

  const letras = Object.keys(pergunta.alternativas || {}).sort();
  const imagensAlternativas = pergunta.alternativas_imagens || {};
  const progressoPct = ((indiceAtual + 1) / perguntasState.length) * 100;

  const nomeDisc = disciplinaNome ?? missao.subjectNome;
  const cor = corDaDisciplina(nomeDisc);

  return (
    <div className="casca-leitura relative flex min-h-screen flex-col py-4 sm:py-6">
      <FlashOverlay flash={flash} />
      <XpFloatOverlay xpFloat={xpFloat} anchorRef={correctBtnRef} />
      <MarcoOverlay marco={marco} onFechar={() => setMarco(null)} />
      <AvisoToast
        texto={avisoBiblioteca}
        onFechar={() => setAvisoBiblioteca(null)}
      />

      <div className="mb-6 flex items-center gap-3 sm:gap-4">
        <Link
          href={voltarHref}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          title={rotuloOrigem(voltarHref)}
          aria-label={rotuloOrigem(voltarHref)}
        >
          <X size={18} strokeWidth={2} />
        </Link>
        {/* Exportar esta lista em PDF (Pro). Fica AQUI porque é o único lugar
            em que o aluno está olhando exatamente a lista que ele quer no
            papel — e abre em outra aba pra não perder o que já respondeu. Quem
            não é Pro também vê o botão: a página de destino explica o recurso
            e vende (o gate real está no servidor, em /imprimir).
            Desde 2026-09-17 ele tem RÓTULO e aparece também no celular: como
            ícone mudo escondido em `sm:` era invisível justamente pra quem
            estava com a lista aberta querendo imprimi-la. */}
        <a
          href={`/imprimir/${missao.id}`}
          target="_blank"
          rel="noopener noreferrer"
          title="Imprimir ou salvar esta lista em PDF"
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-border px-2.5 text-[12px] font-semibold text-muted-foreground transition-colors hover:border-questly-green/45 hover:text-foreground"
        >
          <Printer size={15} strokeWidth={2} />
          <span className="hidden sm:inline">Imprimir</span>
          <span className="sm:hidden">PDF</span>
        </a>
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
          <motion.div
            className="h-full rounded-full"
            style={{ background: cor.gradiente }}
            animate={{ width: `${progressoPct}%` }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          />
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <AnimatePresence>
            {combo >= 3 && (
              <motion.span
                key={combo}
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{ type: "spring", stiffness: 420, damping: 20 }}
                title={`${combo} acertos seguidos — XP em ${questlyMultiplicadorCombo(combo).toFixed(2).replace(".", ",")}x`}
                className="tnum inline-flex items-center gap-1 rounded-full bg-questly-orange-light px-2 py-0.5 text-[11px] font-bold text-questly-orange-dark sm:text-xs"
              >
                <Flame size={12} strokeWidth={2.4} />
                {combo} seguidos ·{" "}
                {questlyMultiplicadorCombo(combo).toString().replace(".", ",")}x
              </motion.span>
            )}
          </AnimatePresence>
          {/* Aviso do teto do plano grátis. Só aparece na reta final
              (AVISO_RESTANTE) — um contador presente o tempo todo
              transformaria cada questão numa cobrança. */}
          {restante !== null && restante <= AVISO_RESTANTE && (
            <Link
              href="/pro"
              title={`Plano grátis: ${QUESTOES_DIA_FREE} questões por dia`}
              className="tnum inline-flex items-center gap-1 rounded-full border border-questly-gold/35 bg-questly-gold/10 px-2 py-0.5 text-[11px] font-semibold text-questly-gold sm:text-xs"
            >
              {restante} {restante === 1 ? "restante hoje" : "restantes hoje"}
            </Link>
          )}
          <div className="tnum flex items-center gap-1 text-xs font-semibold text-questly-gold-dark sm:text-[13px]">
            <Zap size={13} strokeWidth={2} />+{xpGanho} XP
          </div>
        </div>
      </div>

      <div className="surface relative overflow-hidden rounded-2xl p-5 pt-0 sm:p-10 sm:pt-0">
        <div
          className="relative -mx-5 mb-6 flex items-center gap-3 overflow-hidden px-5 py-4 sm:-mx-10 sm:px-10 sm:py-5"
          style={{ background: cor.gradiente }}
        >
          <div
            className="pointer-events-none absolute -right-6 -top-10 h-40 w-40 rounded-full opacity-20"
            style={{
              background:
                "radial-gradient(circle, rgba(255,255,255,0.9), transparent 70%)",
            }}
          />
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm ring-1 ring-inset ring-white/25">
            <IconeDisciplina nome={nomeDisc} className="text-white" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-white/70">
              Disciplina
            </div>
            <div className="truncate text-[15px] font-bold leading-tight text-white sm:text-base">
              {nomeDisc || "Prática livre"}
            </div>
          </div>
          {/* A sala é fechada, e o aluno precisa saber disso ANTES de
              responder — ver components/questao/selo-privado.tsx. */}
          <SeloPrivado variante="sobreCor" />
        </div>

        <div className="tnum kicker mb-2">
          Pergunta {indiceAtual + 1} de {perguntasState.length}
        </div>
        <div className="mb-4 flex flex-wrap gap-1.5">
          {/* Selo de APROFUNDAMENTO (questions.desafio, ver
              supabase_questao_desafio.sql) — vem primeiro porque muda a
              leitura de todo o resto: é conteúdo além do nível da prova, e o
              aluno precisa saber disso ANTES de tentar. Não confundir com o
              "desafio de recuperação" oferecido no fim da missão. */}
          {pergunta.desafio && (
            <span className="rounded-full bg-questly-purple/12 px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-wide text-questly-purple">
              Desafio · aprofundamento
            </span>
          )}
          {pergunta.dificuldade && (
            <span className="rounded-full bg-muted px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-wide text-muted-foreground">
              {pergunta.dificuldade}
            </span>
          )}
          {pergunta.instituicao && (
            <span className="rounded-full bg-muted px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-wide text-muted-foreground">
              {pergunta.instituicao}
              {pergunta.ano ? ` ${pergunta.ano}` : ""}
            </span>
          )}
          {pergunta.subtopico && (
            <span className="rounded-full bg-questly-blue-light px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-wide text-questly-blue-dark">
              {pergunta.subtopico}
            </span>
          )}
        </div>

        {pergunta.desafio && (
          <p className="mb-4 rounded-xl border border-questly-purple/20 bg-questly-purple/[0.06] px-3.5 py-2.5 text-[12.5px] leading-relaxed text-muted-foreground">
            Essa é uma questão de aprofundamento: ela vai além do que a prova
            costuma cobrar. Serve pra esticar o conteúdo — errar aqui não quer
            dizer que você não está pronto.
          </p>
        )}

        <QuestaoAcoes
          questionId={pergunta.id}
          resolucao={pergunta.resolucao}
          favoritado={favoritos.has(pergunta.id)}
          noCaderno={caderno.has(pergunta.id)}
          notaInicial={notas[pergunta.id] ?? null}
          onToggleFavorito={toggleFavorito}
          onToggleCaderno={() => toggleCaderno()}
          onSalvarNota={salvarNota}
        />

        {/* Com figura, ela vai AO LADO do enunciado a partir de xl: é o uso
            natural da largura que a casca abriu, e enunciado e figura passam
            a caber na mesma olhada (antes era rolar pra ver a imagem e rolar
            de volta pra reler o texto). Sem figura, uma coluna só, como
            sempre — e no celular também. */}
        <div
          className={
            pergunta.imagem_url
              ? "mb-7 grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,440px)]"
              : "mb-7"
          }
        >
          <div className="text-[18px] font-medium leading-relaxed tracking-tight sm:text-[19px]">
            <MathText text={pergunta.enunciado} />
          </div>

          {pergunta.imagem_url && (
            <FiguraQuestao
              src={pergunta.imagem_url}
              alt="Imagem da questão"
              className="h-[280px] rounded-xl border border-border p-3 sm:h-[380px]"
            />
          )}
        </div>

        <div className="mb-7 flex flex-col gap-3">
          {letras.map((letra, i) => {
            const texto = pergunta.alternativas?.[letra] ?? "";
            const imgAlt = imagensAlternativas[letra];
            const riscada = estado.riscadas.has(letra);
            const selecionada =
              estado.selecionada === letra && !estado.respondida;
            const isCorreta = estado.respondida && letra === pergunta.gabarito;
            const isErrada =
              estado.respondida &&
              letra === estado.selecionada &&
              letra !== pergunta.gabarito;

            return (
              <motion.div
                key={letra}
                ref={isCorreta ? correctBtnRef : undefined}
                initial={{ opacity: 0, y: 8 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  x: isErrada ? [0, -8, 7, -5, 3, 0] : 0,
                }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
                onClick={() =>
                  !estado.respondida && selecionarAlternativa(letra)
                }
                className={`relative flex min-h-[68px] cursor-pointer items-center gap-3.5 rounded-xl border px-4 py-4 pr-13 transition-colors ${
                  estado.respondida
                    ? "cursor-default"
                    : "hover:border-questly-green/50"
                } ${
                  isCorreta
                    ? "border-questly-green/60 bg-questly-green-light"
                    : isErrada
                      ? "border-questly-red/60 bg-questly-red-light"
                      : selecionada
                        ? "border-questly-green/60 bg-questly-green-light/50"
                        : "border-border bg-card"
                }`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border text-[14px] font-semibold transition-colors ${
                    isCorreta
                      ? "border-transparent bg-questly-green text-white dark:text-[#0c1512]"
                      : isErrada
                        ? "border-transparent bg-questly-red text-white dark:text-[#2b0a0a]"
                        : selecionada
                          ? "border-transparent bg-questly-green text-white dark:text-[#0c1512]"
                          : "border-border bg-muted text-muted-foreground"
                  }`}
                >
                  {letra.toUpperCase()}
                </span>
                <span className="min-w-0 flex-1 text-[15.5px] font-normal leading-relaxed sm:text-[16px]">
                  {imgAlt && (
                    <FiguraQuestao
                      src={imgAlt}
                      alt={`Imagem da alternativa ${letra.toUpperCase()}`}
                      className="mb-2 h-[150px] w-full rounded-lg border border-border p-2"
                    />
                  )}
                  <MathText text={texto} />
                </span>
                {riscada && (
                  <motion.span
                    className="pointer-events-none absolute left-4 right-13 top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-questly-red"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    style={{ transformOrigin: "left center" }}
                    transition={{
                      duration: 0.28,
                      ease: [0.16, 0.9, 0.3, 1.05],
                    }}
                  />
                )}
                {!estado.respondida && (
                  <button
                    type="button"
                    title="Riscar alternativa"
                    aria-label={`Riscar alternativa ${letra.toUpperCase()}`}
                    onClick={(ev) => {
                      ev.stopPropagation();
                      toggleRiscar(letra);
                    }}
                    className={`absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg transition-colors ${
                      riscada
                        ? "bg-questly-red-light text-questly-red-dark"
                        : "text-muted-foreground/50 hover:bg-questly-red-light hover:text-questly-red-dark"
                    }`}
                  >
                    <X size={15} strokeWidth={2.25} />
                  </button>
                )}
              </motion.div>
            );
          })}
        </div>

        <TutorIa
          key={pergunta.id}
          tipo="objetiva"
          questaoId={pergunta.id}
          ehPro={ehPro}
          respondida={estado.respondida}
          className="mb-6"
        />

        {!estado.respondida ? (
          /* Antes era uma barra de largura INTEIRA com `py-3.5`: o botão mais
             alto e mais largo da tela, do tamanho de um banner, ao lado de um
             "Anterior" de 110px. Agora é o mesmo BotaoNav da barra de baixo, na
             mesma altura dela — a ênfase vem da cor, não do tamanho. No celular
             ele ocupa a linha (aí "ocupar tudo" é a leitura certa); no desktop
             para em ~260px. */
          <BotaoNav
            variante="primario"
            tamanho="lg"
            largura="auto"
            disabled={!estado.selecionada}
            onClick={confirmarResposta}
            iconeFim={<Check size={16} strokeWidth={2.4} />}
            className="w-full sm:w-auto sm:min-w-[260px]"
          >
            Confirmar resposta
          </BotaoNav>
        ) : (
          <FeedbackArea
            key={pergunta.id}
            pergunta={pergunta}
            estado={estado}
            onClassificarMotivo={classificarMotivo}
            noCaderno={caderno.has(pergunta.id)}
            onGuardarNoCaderno={() => toggleCaderno()}
            ehPro={ehPro}
            ehAdmin={ehAdmin}
          />
        )}
      </div>

      {/* Barra de navegação. Os dois botões vêm do mesmo componente da
          plataforma (components/ui/botao-nav.tsx), então têm a MESMA altura e
          larguras na mesma ordem de grandeza — antes "Próxima" era `flex-1`
          com `shadow-lg` e "Anterior" cabia em 110px, o que fazia voltar
          parecer uma opção de segunda classe. O contador no meio dá a
          referência de onde ele está sem precisar rolar até o topo. */}
      <BarraNav className="mt-4">
        <BotaoNav
          variante="secundario"
          disabled={indiceAtual === 0}
          onClick={() => navegarPara(indiceAtual - 1)}
          iconeInicio={<ArrowLeft size={16} strokeWidth={2.2} />}
        >
          Anterior
        </BotaoNav>

        <span className="tnum hidden shrink-0 text-[12.5px] font-semibold text-muted-foreground sm:block">
          {indiceAtual + 1} / {perguntasState.length}
        </span>

        <BotaoNav
          variante="primario"
          disabled={finalizando}
          onClick={handleProximo}
          iconeFim={!finalizando ? <ArrowRight size={16} strokeWidth={2.4} /> : undefined}
        >
          {finalizando
            ? "Finalizando..."
            : indiceAtual < perguntasState.length - 1
              ? "Próxima"
              : "Finalizar missão"}
        </BotaoNav>
      </BarraNav>
    </div>
  );
}

function FeedbackArea({
  pergunta,
  estado,
  onClassificarMotivo,
  noCaderno,
  onGuardarNoCaderno,
  ehPro,
  ehAdmin,
}: {
  pergunta: Pergunta;
  estado: EstadoPergunta;
  onClassificarMotivo: (motivo: string) => void;
  noCaderno: boolean;
  onGuardarNoCaderno: () => void;
  ehPro: boolean;
  ehAdmin: boolean;
}) {
  const [mostrarResolucao, setMostrarResolucao] = useState(false);
  const estatisticas = useEstatisticasQuestao(pergunta.id);
  const degrauAtingido = estado.correta
    ? questlyDegrauCombo(estado.combo)
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div
        className={`mb-4 flex items-center gap-3 rounded-xl px-4 py-3.5 text-[14.5px] font-medium ${
          estado.correta
            ? "bg-questly-green-light text-questly-green-dark"
            : "bg-questly-red-light text-questly-red-dark"
        }`}
      >
        {estado.correta ? (
          <CheckCircle2 size={20} strokeWidth={2} className="shrink-0" />
        ) : (
          <XCircle size={20} strokeWidth={2} className="shrink-0" />
        )}
        <span className="min-w-0 flex-1">
          {estado.correta
            ? "Isso aí! Resposta certa."
            : `Não foi dessa vez — a certa era a ${pergunta.gabarito.toUpperCase()}.`}
        </span>
        {estado.xpConcedido > 0 && (
          <span
            className={`tnum inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[12.5px] font-bold ${
              estado.correta
                ? "bg-questly-gold-light text-questly-gold-dark"
                : "bg-background/70 text-muted-foreground"
            }`}
          >
            <Zap size={12} strokeWidth={2.4} />+{estado.xpConcedido} XP
          </span>
        )}
      </div>

      {/* Redenção: errou esta mesma questão antes e agora acertou. */}
      {estado.correta && estado.redencaoDias != null && (
        <p className="mb-4 flex items-center gap-2 rounded-xl border border-questly-gold/40 bg-questly-gold-light px-4 py-2.5 text-[13px] font-medium text-questly-gold-dark">
          <Sparkles size={15} strokeWidth={2.2} className="shrink-0" />
          <span>
            {estado.redencaoDias === 0
              ? "Você errou esta mais cedo hoje — e agora acertou."
              : estado.redencaoDias === 1
                ? "Você errou esta ontem — e hoje acertou."
                : `Você errou esta há ${estado.redencaoDias} dias — e hoje acertou.`}{" "}
            Isso é aprendizado de verdade.
          </span>
        </p>
      )}

      {/* A linha abaixo do banner é o feedback do ESFORÇO: no acerto, o
          estado do combo; no erro, o porquê de ainda ter vindo XP. */}
      {estado.correta && estado.combo >= 2 && (
        <p className="mb-4 -mt-1 flex items-center gap-1.5 px-1 text-[12.5px] text-muted-foreground">
          <Flame
            size={13}
            strokeWidth={2.2}
            className="shrink-0 text-questly-orange"
          />
          {degrauAtingido ? (
            <span>
              <b className="font-semibold text-foreground">
                {degrauAtingido.rotulo}
              </b>{" "}
              — {estado.combo} acertos seguidos. XP em{" "}
              {questlyMultiplicadorCombo(estado.combo)
                .toString()
                .replace(".", ",")}
              x enquanto a sequência durar.
            </span>
          ) : (
            <span>
              {estado.combo} acertos seguidos
              {questlyMultiplicadorCombo(estado.combo) > 1
                ? ` · XP em ${questlyMultiplicadorCombo(estado.combo).toString().replace(".", ",")}x`
                : " — mais um e o combo começa a pagar."}
            </span>
          )}
        </p>
      )}

      {!estado.correta && estado.xpConcedido > 0 && (
        <p className="mb-4 -mt-1 px-1 text-[12.5px] text-muted-foreground">
          Você levou{" "}
          <b className="font-semibold text-foreground">
            {estado.xpConcedido} XP
          </b>{" "}
          por ter encarado a questão — e é XP igual ao de qualquer um no
          ranking, que conta esforço, não acerto. Acertar ainda paga mais.
        </p>
      )}

      {/* CAPTURA DO CADERNO DE ERROS — o gatilho mais importante do fluxo.
          Só no erro, e como cartão de largura inteira: é o único elemento
          com cor de marca nesta faixa, então o olho vai nele sem esforço. Um
          clique resolve (sem modal, sem campo obrigatório); escrever o porquê
          é um convite secundário, nunca um pedágio.

          Guardado, o cartão NÃO some — vira o estado verde. Sumir tiraria do
          aluno a única confirmação de que a coisa aconteceu. */}
      {!estado.correta && (
        <motion.button
          type="button"
          onClick={onGuardarNoCaderno}
          aria-pressed={noCaderno}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 380, damping: 32 }}
          className={`mb-4 flex w-full cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3.5 text-left transition-colors ${
            noCaderno
              ? "border-questly-green/30 bg-questly-green-light/50"
              : "border-questly-blue/25 bg-questly-blue-light/40 hover:bg-questly-blue-light/70"
          }`}
        >
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-sm ${
              noCaderno ? "bg-questly-green" : "bg-questly-blue"
            }`}
          >
            {noCaderno ? (
              <Check size={18} strokeWidth={2.4} />
            ) : (
              <NotebookPen size={18} strokeWidth={2} />
            )}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[14.5px] font-semibold text-foreground">
              {noCaderno ? "Guardada no Caderno" : "Guardar no Caderno de Erros"}
            </span>
            <span className="block text-[12.5px] leading-snug text-muted-foreground">
              {noCaderno
                ? "Ela te espera em Questões › Caderno de Erros, com a resolução."
                : "Você revê essa questão depois, com a resolução do lado."}
            </span>
          </span>
          {!noCaderno && (
            <ArrowRight
              size={17}
              strokeWidth={2}
              className="shrink-0 text-questly-blue"
            />
          )}
        </motion.button>
      )}

      {/* GRUPO DE AÇÕES DO PÓS-RESPOSTA. Os três botões vêm do mesmo
          componente (components/ui/botao-acao.tsx) e têm a mesma altura, então
          leem como um grupo — antes eram três estilos escritos à mão, todos
          com fundo semitransparente (`/50`) que praticamente desaparecia sobre
          o cartão branco.

          "Ver resolução" leva `destaque`: é a ação mais importante do instante
          seguinte à resposta e era justamente a que passava batida. O destaque
          é anel e sombra, nunca tamanho — crescer quebraria o grupo. */}
      <BarraAcoes className="mb-4">
        {pergunta.resolucao && (
          <BotaoAcao
            tom="gold"
            destaque={!mostrarResolucao}
            ativo={mostrarResolucao}
            onClick={() => setMostrarResolucao((v) => !v)}
            icone={<Lightbulb size={15} strokeWidth={2.2} />}
          >
            {mostrarResolucao ? "Ocultar resolução" : "Ver resolução"}
          </BotaoAcao>
        )}
        <BotaoAcao
          tom="purple"
          ativo={estatisticas.aberto}
          onClick={estatisticas.alternar}
          icone={<BarChart3 size={15} strokeWidth={2.2} />}
        >
          Estatísticas
        </BotaoAcao>
        <QuestaoComentarios questionId={pergunta.id} ehAdmin={ehAdmin} />
      </BarraAcoes>


      <AnimatePresence initial={false}>
        {pergunta.resolucao && mostrarResolucao && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="mb-4 rounded-xl bg-muted/60 px-4 py-3.5 text-sm leading-relaxed text-muted-foreground">
              <b className="mb-1 flex items-center gap-1.5 font-semibold text-foreground">
                <Lightbulb
                  size={14}
                  strokeWidth={2}
                  className="text-questly-gold"
                />
                Resolução
              </b>
              <MathText text={pergunta.resolucao} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* O painel fica DEPOIS da resolução expandida de propósito: "Ver
          resolução" é a ação em destaque, e o que ela abre tem que nascer
          colado nos botões — não depois de um gráfico de 200px. */}
      <PainelEstatisticas estado={estatisticas} />

      {!estado.correta && !ehPro && (
        <Link
          href="/pro"
          className="flex items-center gap-2 rounded-xl border border-questly-gold/30 bg-questly-gold/10 px-3.5 py-2.5 text-xs font-medium text-questly-gold transition-colors hover:bg-questly-gold/20"
        >
          <Lock size={13} strokeWidth={2} />
          <span>
            <b className="font-semibold">Autópsia do erro</b> é do Pro: descubra
            por que errou (conceito, cálculo, interpretação ou chute) e corrija
            o padrão.
          </span>
        </Link>
      )}

      {!estado.correta && ehPro && (
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Brain size={13} strokeWidth={1.75} />
            Por que você errou? Classificar ajuda a calibrar sua chance de
            aprovação.
          </p>
          <div className="flex flex-wrap gap-2">
            {MOTIVOS_ERRO.map((m) => {
              const Icone = m.icone;
              const ativo = estado.motivoErro === m.valor;
              return (
                <button
                  key={m.valor}
                  type="button"
                  onClick={() => onClassificarMotivo(m.valor)}
                  aria-pressed={ativo}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                    ativo
                      ? "border-questly-green/50 bg-questly-green-light text-questly-green-dark"
                      : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <Icone size={12} strokeWidth={1.75} />
                  {m.rotulo}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </motion.div>
  );
}

function FlashOverlay({
  flash,
}: {
  flash: { tipo: "ok" | "bad"; key: number } | null;
}) {
  return (
    <AnimatePresence>
      {flash && (
        <motion.div
          key={flash.key}
          className="pointer-events-none fixed inset-0 z-40"
          style={{
            background:
              flash.tipo === "ok"
                ? "radial-gradient(circle at 50% 30%, rgba(45,212,160,0.15), transparent 60%)"
                : "radial-gradient(circle at 50% 30%, rgba(220,71,71,0.15), transparent 60%)",
          }}
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
        />
      )}
    </AnimatePresence>
  );
}

// Marco do dia: cartão que desce do topo quando o aluno cruza 10/15/25...
// questões respondidas HOJE. Some sozinho em 5s (ou no clique) e nunca
// bloqueia a tela — a sessão continua rolando atrás dele.
function MarcoOverlay({
  marco,
  onFechar,
}: {
  marco: { marco: MarcoDiario; key: number } | null;
  onFechar: () => void;
}) {
  useEffect(() => {
    if (!marco) return;
    const t = setTimeout(onFechar, 5200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [marco?.key]);

  return (
    <AnimatePresence>
      {marco && (
        <motion.div
          key={marco.key}
          className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-4"
          initial={{ opacity: 0, y: -28, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.96 }}
          transition={{ type: "spring", stiffness: 300, damping: 24 }}
        >
          <button
            type="button"
            onClick={onFechar}
            className="pointer-events-auto flex w-full max-w-[440px] cursor-pointer items-center gap-3.5 rounded-2xl border border-border bg-card/95 px-4 py-3.5 text-left shadow-2xl shadow-black/15 backdrop-blur-md"
          >
            <motion.span
              className="shrink-0"
              initial={{ rotate: -14, scale: 0.6 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{
                type: "spring",
                stiffness: 320,
                damping: 14,
                delay: 0.08,
              }}
            >
              <Insignia
                nome={marco.marco.insignia}
                tom={marco.marco.tom}
                size={44}
              />
            </motion.span>
            <span className="min-w-0">
              <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                Marco do dia
              </span>
              <span className="block font-heading text-[15.5px] font-semibold leading-tight tracking-tight">
                {marco.marco.titulo}
              </span>
              <span className="mt-0.5 block text-[12.5px] leading-snug text-muted-foreground">
                {marco.marco.mensagem}
              </span>
            </span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function XpFloatOverlay({
  xpFloat,
  anchorRef,
}: {
  xpFloat: { xp: number; key: number; tipo: "ok" | "bad" } | null;
  anchorRef: RefObject<HTMLDivElement | null>;
}) {
  const [pos, setPos] = useState({ left: 0, top: 0 });

  useEffect(() => {
    if (!xpFloat) return;
    const rect = anchorRef.current?.getBoundingClientRect();
    setPos(
      rect ? { left: rect.right - 60, top: rect.top } : { left: 0, top: 0 },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [xpFloat]);

  if (!xpFloat) return null;

  return (
    <AnimatePresence>
      <motion.div
        key={xpFloat.key}
        className={`tnum pointer-events-none fixed z-50 font-heading font-semibold ${
          xpFloat.tipo === "ok"
            ? "text-lg text-questly-gold"
            : "text-[15px] text-muted-foreground"
        }`}
        style={{
          left: pos.left,
          top: pos.top,
          textShadow:
            xpFloat.tipo === "ok" ? "0 2px 10px rgba(201,147,10,0.35)" : "none",
        }}
        initial={{ opacity: 0, y: 0, scale: 0.6 }}
        animate={{
          opacity: [0, 1, 1, 0],
          y: xpFloat.tipo === "ok" ? -70 : -46,
          scale: 1,
        }}
        transition={{ duration: 1.1, ease: "easeOut" }}
      >
        +{xpFloat.xp} XP
      </motion.div>
    </AnimatePresence>
  );
}

function ResultView({
  missaoId,
  acertos,
  erros,
  xpGanho,
  melhorCombo,
  tempoGastoMinMissao,
  tempoPrevistoMin,
  resultadoExtra,
  desafioAceitando,
  onAceitarDesafio,
  voltarHref,
  streakAtual,
  chavePushPublica,
}: {
  missaoId: string;
  acertos: number;
  erros: number;
  xpGanho: number;
  melhorCombo: number;
  tempoGastoMinMissao: number;
  tempoPrevistoMin: number | null;
  resultadoExtra: FinalizarMissaoResultado | null;
  desafioAceitando: boolean;
  onAceitarDesafio: () => void;
  voltarHref: string;
  streakAtual: number;
  chavePushPublica: string | null;
}) {
  const total = acertos + erros;
  const taxa = total > 0 ? acertos / total : 0;
  const recap = resultadoExtra?.recapResultado;
  const cont = resultadoExtra?.continuacoes;
  const temContinuacao = Boolean(
    cont && (cont.mais || cont.erros > 0 || cont.proximoTopico),
  );

  let Icone = PartyPopper;
  let corIcone = "text-questly-green";
  let bgIcone = "bg-questly-green-light";
  let titulo = "Missão cumprida!";
  let subtitulo = "Bom progresso. Alguns pontos pra revisar.";

  if (recap) {
    Icone = recap.dominou ? CheckCircle2 : BookOpen;
    corIcone = recap.dominou ? "text-questly-green" : "text-questly-orange";
    bgIcone = recap.dominou
      ? "bg-questly-green-light"
      : "bg-questly-orange-light";
    titulo = recap.dominou ? "Recap aprovado!" : "Ainda vale revisar";
    subtitulo = recap.dominou
      ? "Você provou que domina esse tópico — ele saiu das suas missões. Pode focar no que falta."
      : "Faltou pouco pra fechar o recap — esse tópico continua na sua trilha pra você reforçar.";
  } else if (taxa >= 0.8) {
    Icone = Trophy;
    corIcone = "text-questly-gold";
    bgIcone = "bg-questly-gold-light";
    titulo = "Missão dominada!";
    subtitulo = "Mandou muito bem — continue assim.";
  } else if (taxa < 0.5) {
    Icone = Dumbbell;
    corIcone = "text-questly-orange";
    bgIcone = "bg-questly-orange-light";
    titulo = "Missão concluída";
    subtitulo = "Foi difícil dessa vez — esses tópicos vão voltar em revisão.";
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-[560px] flex-col items-center justify-center px-4 py-10 sm:px-6">
      {/* A semana Pro de lançamento. Fica na tela de RESULTADO e não na home
          por escolha: aqui o aluno acabou de responder questões, então o aviso
          chega como recompensa do que ele fez, e não como anúncio antes de
          ele fazer qualquer coisa. Aparece uma vez (ver o componente). */}
      <AvisoProLancamento lancamento={resultadoExtra?.lancamento ?? null} />
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="surface w-full p-5 text-center sm:p-9"
      >
        <span
          className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full ${bgIcone}`}
        >
          <Icone size={26} strokeWidth={1.75} className={corIcone} />
        </span>
        <h2 className="mb-1 font-heading text-xl font-semibold tracking-tight">
          {titulo}
        </h2>
        <p className="mb-6 text-sm leading-relaxed text-muted-foreground">
          {subtitulo}
        </p>

        <div className="mb-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <StatBox
            valor={acertos}
            label="acertos"
            cor="text-questly-green-dark"
          />
          <StatBox valor={erros} label="erros" cor="text-questly-red-dark" />
          <StatBox
            valor={xpGanho}
            label="XP ganho"
            cor="text-questly-gold-dark"
          />
          <StatBox
            valor={`${tempoGastoMinMissao} min`}
            label="tempo gasto"
            cor="text-questly-blue-dark"
          />
        </div>
        {tempoPrevistoMin != null && (
          <p className="tnum mb-1 mt-1 text-xs text-muted-foreground">
            previsto: ~{tempoPrevistoMin} min
          </p>
        )}

        {/* O placar acima é o único lugar onde acerto e erro aparecem juntos —
            então é exatamente aqui que vale dizer quem mais vê isso: ninguém. */}
        <div className="mb-1 mt-3">
          <SeloPrivado
            variante="linha"
            texto="Acertos e erros desta lista são só seus. No ranking entra o XP — que você ganha encarando questão, não acertando todas."
          />
        </div>

        {melhorCombo >= 3 && (
          <p className="tnum mb-5 mt-2 inline-flex items-center gap-1.5 rounded-full bg-questly-orange-light px-3 py-1 text-[12.5px] font-semibold text-questly-orange-dark">
            <Flame size={13} strokeWidth={2.4} />
            Melhor sequência: {melhorCombo} acertos seguidos
          </p>
        )}
        {melhorCombo < 3 && <div className="mb-5" />}

        {resultadoExtra && resultadoExtra.novosMestresNomes.length > 0 && (
          <div className="surface-gold mb-4 rounded-xl p-4 text-left">
            <div className="mb-1.5 flex items-center gap-2 text-[14.5px] font-semibold text-questly-gold-dark">
              <Crown size={16} strokeWidth={2} />
              Novo distintivo de Mestre!
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Você atingiu 90%+ de acerto em{" "}
              <b className="font-medium text-foreground">
                {resultadoExtra.novosMestresNomes.join(", ")}
              </b>
              . A partir de agora, questões desse tópico pagam{" "}
              <b className="font-medium text-foreground">XP em 1.5×</b> pra
              manter a coroa.
            </p>
          </div>
        )}

        {resultadoExtra && resultadoExtra.evolucaoDominio.length > 0 && (
          <DominioCard evolucao={resultadoExtra.evolucaoDominio} />
        )}

        {resultadoExtra?.desafio && (
          <div className="mb-4 rounded-xl border border-questly-purple/30 bg-questly-purple/5 p-4 text-left">
            <div className="mb-1.5 flex items-center gap-2 text-[14.5px] font-semibold text-questly-purple">
              <Brain size={16} strokeWidth={2} />
              Desafio de Recuperação
            </div>
            <p className="mb-3.5 text-sm leading-relaxed text-muted-foreground">
              Você não toca em{" "}
              <b className="font-medium text-foreground">
                {resultadoExtra.desafio.topicoNome}
              </b>{" "}
              há {resultadoExtra.desafio.diasSemTocar} dias. Resgatar da memória
              agora é o que fixa de verdade. Topa 1 questão?
            </p>
            <button
              type="button"
              disabled={desafioAceitando}
              onClick={onAceitarDesafio}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-questly-purple px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:brightness-105 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
            >
              <Zap size={14} strokeWidth={2} />
              {desafioAceitando ? "Preparando..." : "Aceitar desafio"}
            </button>
          </div>
        )}

        {erros > 0 && <GuardarErrosCard missaoId={missaoId} erros={erros} />}

        {/* O convite pra ligar o lembrete de ofensiva. Aqui, e em nenhum
            outro lugar: permissão de notificação negada não se pede de novo,
            então ela só é gasta depois de o aluno ter acabado de estudar. */}
        <ConviteLembrete chavePublica={chavePushPublica} streakAtual={streakAtual} />

        {resultadoExtra?.continuacoes && (
          <ContinuarCard
            missaoId={missaoId}
            continuacoes={resultadoExtra.continuacoes}
            voltarHref={voltarHref}
          />
        )}

        {/* O caminho de volta NUNCA some — só deixa de ser o único destaque
            quando há continuação oferecida acima. Dois botões cheios da mesma
            cor na mesma dobra disputariam o olho, e o que o aluno mais quer
            neste segundo é seguir, não sair. */}
        <Link
          href={voltarHref}
          className={
            temContinuacao
              ? "mt-2 inline-flex w-full items-center justify-center rounded-xl border border-border bg-card px-6 py-3 text-sm font-medium text-muted-foreground transition-all hover:bg-muted active:scale-[0.98]"
              : "mt-2 inline-flex w-full items-center justify-center rounded-xl bg-questly-green px-6 py-3 text-sm font-medium text-white shadow-sm transition-all hover:brightness-105 active:scale-[0.98] dark:text-[#0c1512]"
          }
        >
          {rotuloOrigem(voltarHref)}
        </Link>
      </motion.div>
    </div>
  );
}

/**
 * "Derivadas: 34% → 61% de domínio" — o número que o motor calculava e
 * ninguém via.
 *
 * `aluno_topico_progresso.maestria` é uma probabilidade bayesiana de domínio
 * (BKT), atualizada a cada resposta desde supabase_motor_maestria.sql. O que
 * a tela mostrava até aqui era COBERTURA ("5 de 5 questões"): quanto o aluno
 * fez, não quanto ele sabe — barra de presença, não de habilidade.
 *
 * A barra anima de `de` pra `para` porque o movimento É a informação; um
 * número parado não diz que houve progresso. Com prefers-reduced-motion ela
 * simplesmente aparece no valor final.
 *
 * Domínio é PRIVADO, mesma família da acertabilidade (ver SeloPrivado e
 * supabase_ranking_privado.sql): aparece aqui e na trilha, pro dono, e em
 * nenhuma superfície pública.
 */
function DominioCard({ evolucao }: { evolucao: EvolucaoDominio[] }) {
  const semMovimento = useReducedMotion();
  return (
    <div className="mb-4 rounded-xl border border-questly-blue/30 bg-questly-blue/5 p-4 text-left">
      <div className="mb-2.5 flex items-center gap-2 text-[14.5px] font-semibold text-questly-blue-dark">
        <BrainCircuit size={16} strokeWidth={2} />
        Seu domínio subiu
      </div>
      <ul className="flex flex-col gap-2.5">
        {evolucao.map((e) => {
          const de = Math.round(e.de * 100);
          const para = Math.round(e.para * 100);
          const caiu = para < de;
          return (
            <li key={e.topicoNome}>
              <div className="mb-1 flex items-baseline justify-between gap-2">
                <span className="min-w-0 flex-1 truncate text-[13px] font-medium">
                  {e.topicoNome}
                </span>
                <span className="tnum shrink-0 text-[12.5px] font-semibold">
                  <span className="text-muted-foreground">{de}%</span>
                  <span className="mx-1 text-muted-foreground">→</span>
                  <span
                    className={
                      caiu ? "text-questly-orange-dark" : "text-questly-blue-dark"
                    }
                  >
                    {para}%
                  </span>
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-questly-blue/12">
                <motion.div
                  className={`h-full rounded-full ${
                    caiu ? "bg-questly-orange-dark" : "bg-questly-blue"
                  }`}
                  initial={{ width: `${semMovimento ? para : de}%` }}
                  animate={{ width: `${para}%` }}
                  transition={
                    semMovimento ? { duration: 0 } : { duration: 0.9, ease: "easeOut" }
                  }
                />
              </div>
            </li>
          );
        })}
      </ul>
      {/* Uma lista pode DERRUBAR o domínio — errar é evidência tanto quanto
          acertar, e esconder a queda transformaria o número num troféu que só
          sobe, ou seja, em nada. */}
      {evolucao.some((e) => e.para < e.de) && (
        <p className="mt-2.5 text-[12px] leading-relaxed text-muted-foreground">
          Caiu em algum assunto? É o modelo aprendendo com o que acabou de
          acontecer — e é exatamente por isso que ele serve pra estudar.
        </p>
      )}
    </div>
  );
}

/**
 * O fim de uma lista vira um começo.
 *
 * Antes, esta tela tinha um CTA primário só — voltar. O aluno terminava 10
 * questões no melhor estado possível (placar na tela, combo fresco, assunto
 * recém-mexido) e a única porta era a saída. Aqui ficam as três continuações,
 * já calculadas no servidor junto do placar (lib/questao/continuar.ts): elas
 * não planejam o dia de ninguém, são portas — quem não quiser nenhuma continua
 * tendo o botão de voltar logo abaixo, com o nome da origem de sempre.
 *
 * A ordem é a do que a lista que acabou revelou: seguir no mesmo assunto,
 * corrigir o que errou, ou virar o capítulo.
 */
function ContinuarCard({
  missaoId,
  continuacoes,
  voltarHref,
}: {
  missaoId: string;
  continuacoes: NonNullable<FinalizarMissaoResultado["continuacoes"]>;
  voltarHref: string;
}) {
  const router = useRouter();
  const [indo, setIndo] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const { mais, erros, proximoTopico, marco, marcoBloqueado } = continuacoes;
  const temAlgo = Boolean(mais || erros > 0 || proximoTopico);
  if (!temAlgo && !marcoBloqueado) return null;

  // A lista nova herda a MESMA origem: encadear continuações não pode ir
  // apagando o caminho de volta (mesma regra de aceitarDesafioAction).
  async function ir(qual: string, acao: () => Promise<{ missaoId: string | null; error?: string }>) {
    if (indo) return;
    setIndo(qual);
    setErro(null);
    const r = await acao();
    if (!r.missaoId) {
      setIndo(null);
      setErro(r.error || "Não deu pra montar a lista agora.");
      return;
    }
    router.push(hrefQuestao(r.missaoId, voltarHref));
  }

  return (
    <div className="mb-4 rounded-xl border border-questly-green/30 bg-questly-green-light/60 p-4 text-left dark:bg-questly-green/10">
      <div className="mb-1.5 flex items-center gap-2 text-[14.5px] font-semibold text-questly-green-dark">
        <ArrowRight size={16} strokeWidth={2} />
        Continuar agora
      </div>

      {/* O empurrão do marco: um alvo de cinco minutos no instante exato em
          que a aba ia fechar. O marco em si não paga XP nem entra em ranking
          (ver lib/questly/marcos.ts) — é reconhecimento, não economia. */}
      {marco && marco.faltam > 0 && (
        <p className="mb-3 text-sm leading-relaxed text-muted-foreground">
          Faltam{" "}
          <b className="font-medium text-foreground">
            {marco.faltam} {marco.faltam === 1 ? "questão" : "questões"}
          </b>{" "}
          pro marco de hoje: {marco.titulo}.
        </p>
      )}

      {mais && (
        <button
          type="button"
          disabled={Boolean(indo)}
          onClick={() => ir("mais", () => continuarPraticandoAction(missaoId))}
          className="mb-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-questly-green px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:brightness-105 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 dark:text-[#0c1512]"
        >
          <Zap size={14} strokeWidth={2} />
          {indo === "mais"
            ? "Montando..."
            : `Mais ${mais.quantidade}${mais.disciplina ? ` de ${mais.disciplina}` : " do mesmo assunto"}`}
        </button>
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        {erros > 0 && (
          <button
            type="button"
            disabled={Boolean(indo)}
            onClick={() => ir("erros", () => refazerErrosDaListaAction(missaoId))}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-questly-green/40 bg-card px-4 py-2.5 text-sm font-medium text-questly-green-dark transition-all hover:bg-questly-green-light active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
          >
            <NotebookPen size={14} strokeWidth={2} />
            {indo === "erros"
              ? "Montando..."
              : `Refazer ${erros === 1 ? "o erro" : `os ${erros} erros`}`}
          </button>
        )}
        {proximoTopico && (
          <button
            type="button"
            disabled={Boolean(indo)}
            onClick={() =>
              ir("topico", () =>
                praticarProximoTopicoAction({
                  subjectId: proximoTopico.subjectId,
                  topicoId: proximoTopico.topicoId,
                }),
              )
            }
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-questly-green/40 bg-card px-4 py-2.5 text-sm font-medium text-questly-green-dark transition-all hover:bg-questly-green-light active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
          >
            <ArrowRight size={14} strokeWidth={2} />
            {indo === "topico" ? "Montando..." : `Seguir: ${proximoTopico.nome}`}
          </button>
        )}
      </div>

      {/* Gancho de Pro: só aparece quando o aluno JÁ passou do último marco que
          cabe no teto dele — antes disso seria propaganda no meio do caminho de
          quem mal começou. Ver questlyMarcoBloqueadoPeloPlano. */}
      {marcoBloqueado && (
        <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
          <Lock size={12} strokeWidth={2.2} className="mr-1 inline align-[-1px]" />
          O marco de {marcoBloqueado.questoes} questões num dia existe —{" "}
          <Link href="/pro" className="font-medium text-questly-gold-dark underline underline-offset-2">
            no Pro, sem teto diário
          </Link>
          .
        </p>
      )}

      {erro && <p className="mt-2 text-[13px] text-questly-red-dark">{erro}</p>}
    </div>
  );
}

/**
 * "Guardar os N erros desta lista no Caderno" — o ponto de maior conversão do
 * fluxo inteiro: é o único momento em que o aluno pensa na lista COMO UM
 * TODO, e o único em que guardar tudo cabe num toque.
 *
 * Os ids não são mandados daqui: a Server Action lê as tentativas erradas da
 * própria missão. O cliente só diz QUAL lista.
 */
function GuardarErrosCard({
  missaoId,
  erros,
}: {
  missaoId: string;
  erros: number;
}) {
  const [salvando, setSalvando] = useState(false);
  const [resultado, setResultado] = useState<{
    salvos: number;
    barrados: number;
  } | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  async function guardar() {
    setSalvando(true);
    setErro(null);
    const r = await guardarErrosDaListaAction(missaoId);
    setSalvando(false);
    if ("error" in r) {
      setErro(r.error);
      return;
    }
    setResultado(r);
  }

  return (
    <div className="mb-4 rounded-xl border border-questly-purple/30 bg-questly-purple/5 p-4 text-left">
      <div className="mb-1.5 flex items-center gap-2 text-[14.5px] font-semibold text-questly-purple">
        <NotebookPen size={16} strokeWidth={2} />
        {resultado
          ? "Guardadas no Caderno de Erros"
          : `Você errou ${erros} ${erros === 1 ? "questão" : "questões"} nesta lista`}
      </div>

      {resultado ? (
        <>
          <p className="mb-3.5 text-sm leading-relaxed text-muted-foreground">
            {resultado.salvos > 0
              ? `${resultado.salvos} ${resultado.salvos === 1 ? "questão guardada" : "questões guardadas"} com a resolução do lado, esperando você transformar em acerto.`
              : "Essas questões já estavam no seu Caderno."}
            {/* Guardar 3 de 5 em silêncio seria pior que recusar. */}
            {resultado.barrados > 0 &&
              ` ${resultado.barrados} ${resultado.barrados === 1 ? "ficou" : "ficaram"} de fora: seu plano grátis chegou ao limite de questões guardadas.`}
          </p>
          <Link
            href="/questoes/caderno"
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-questly-purple/35 px-5 py-2.5 text-sm font-semibold text-questly-purple transition-colors hover:bg-questly-purple/10"
          >
            Abrir o Caderno
            <ArrowRight size={14} strokeWidth={2.2} />
          </Link>
        </>
      ) : (
        <>
          <p className="mb-3.5 text-sm leading-relaxed text-muted-foreground">
            Guarde todas no Caderno de Erros e refaça quando quiser — é errando
            a mesma questão duas vezes que ela deixa de cair na prova.
          </p>
          {erro && (
            <p className="mb-2.5 text-[12.5px] font-medium text-questly-red-dark">
              {erro}
            </p>
          )}
          <button
            type="button"
            disabled={salvando}
            onClick={guardar}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-questly-purple px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:brightness-105 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
          >
            <NotebookPen size={14} strokeWidth={2} />
            {salvando
              ? "Guardando..."
              : `Guardar ${erros === 1 ? "no Caderno" : `as ${erros} no Caderno`}`}
          </button>
        </>
      )}
    </div>
  );
}

function StatBox({
  valor,
  label,
  cor,
}: {
  valor: string | number;
  label: string;
  cor: string;
}) {
  return (
    <div className="rounded-xl bg-muted/60 px-2 py-3.5">
      <div
        className={`tnum font-heading text-lg font-semibold tracking-tight ${cor}`}
      >
        {valor}
      </div>
      <div className="mt-0.5 text-[10.5px] font-medium text-muted-foreground">
        {label}
      </div>
    </div>
  );
}

/**
 * A parede do teto diário do plano grátis.
 *
 * Três decisões que esta tela toma de propósito:
 *
 *  1. o aluno pode ENCERRAR a lista e levar o XP do que já respondeu. Um
 *     limite que engole o progresso do dia não vende assinatura — cria
 *     ressentimento, e a lista fica pendurada em "em andamento" pra sempre;
 *  2. o número de questões que ele fez hoje aparece em destaque. O teto tem
 *     que soar como "você estudou bastante", não como "você foi cortado";
 *  3. não há botão de "continuar mesmo assim". O servidor recusaria (ver
 *     registrarRespostaAction), e um botão que não funciona é pior que a
 *     ausência dele.
 */
function LimiteDiarioView({
  respondidasNestaLista,
  finalizando,
  onEncerrar,
  voltarHref,
}: {
  respondidasNestaLista: number;
  finalizando: boolean;
  onEncerrar: () => void;
  voltarHref: string;
}) {
  const marcoAlemDoTeto = questlyMarcoBloqueadoPeloPlano(
    QUESTOES_DIA_FREE,
    QUESTOES_DIA_FREE,
  );
  return (
    <div className="casca-leitura flex min-h-screen flex-col items-center justify-center py-10">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="surface-gold w-full max-w-md rounded-2xl p-7 text-center"
      >
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-questly-gold/15 text-questly-gold ring-1 ring-questly-gold/25">
          <ProMark size={26} strokeWidth={2.2} />
        </span>

        <h2 className="mt-4 font-heading text-[20px] font-semibold tracking-tight">
          Você fechou as {QUESTOES_DIA_FREE} questões de hoje
        </h2>
        <p className="mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-muted-foreground">
          Esse é o limite diário do plano grátis. Amanhã ele zera — ou você
          libera o banco inteiro agora, sem teto, com o Expectrum Pro.
        </p>

        {respondidasNestaLista > 0 && (
          <p className="tnum mt-3 text-[12.5px] font-medium text-questly-green-dark">
            {respondidasNestaLista}{" "}
            {respondidasNestaLista === 1
              ? "questão respondida"
              : "questões respondidas"}{" "}
            nesta lista — o XP é seu.
          </p>
        )}

        {/* O marco que o teto esconde, dito pelo nome. Os marcos do dia vão
            até 100 questões (lib/questly/marcos.ts) e o grátis para em 30:
            antes disso a tela prometia alvos que não dava pra alcançar. */}
        {marcoAlemDoTeto && (
          <p className="tnum mt-2 text-[12.5px] text-muted-foreground">
            Depois daqui ainda existe o marco de {marcoAlemDoTeto.questoes}{" "}
            questões num dia.
          </p>
        )}

        <div className="mt-6 flex flex-col gap-2">
          <Link
            href="/pro"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-[#e8c257] to-[#b98712] text-[14px] font-semibold text-[#2a1d02] shadow-[var(--elev-sm)] transition-[filter,transform] hover:brightness-110 active:scale-[0.98]"
          >
            Estudar sem limite
            <ArrowRight size={15} strokeWidth={2.2} />
          </Link>

          <button
            type="button"
            onClick={onEncerrar}
            disabled={finalizando}
            className="inline-flex h-11 items-center justify-center rounded-xl border border-border bg-card text-[13.5px] font-semibold transition-colors hover:bg-foreground/[0.05] disabled:opacity-60"
          >
            {finalizando ? "Encerrando..." : "Encerrar e ver meu resultado"}
          </button>

          <Link
            href={voltarHref}
            className="mt-1 text-[12.5px] font-medium text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
          >
            {rotuloOrigem(voltarHref)}
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

/**
 * Aviso curto e passageiro — hoje usado só pelos tetos do plano grátis
 * (favoritos/anotações). Fica no topo da tela e some sozinho em 5s, com um X
 * pra quem quiser fechar antes.
 *
 * Não é um `alert()` (trava a página e parece erro de sistema) nem um texto
 * inline embaixo do botão (o aluno está olhando pro enunciado, não pra barra
 * de ações). O link pro Pro faz parte da mensagem: a recusa é justamente um
 * lugar onde o upgrade é a resposta, e não um castigo sem saída.
 */
function AvisoToast({
  texto,
  onFechar,
}: {
  texto: string | null;
  onFechar: () => void;
}) {
  useEffect(() => {
    if (!texto) return;
    const t = setTimeout(onFechar, 5000);
    return () => clearTimeout(t);
  }, [texto, onFechar]);

  return (
    <AnimatePresence>
      {texto && (
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          className="fixed inset-x-0 top-4 z-50 mx-auto w-[min(92vw,420px)]"
        >
          <div className="surface-gold flex items-start gap-2.5 rounded-xl px-4 py-3 shadow-[var(--elev-md)]">
            <span className="mt-[1px] shrink-0 text-questly-gold">
              <Lock size={14} strokeWidth={2.1} />
            </span>
            <p className="min-w-0 flex-1 text-[12.5px] leading-relaxed">
              {texto}{" "}
              <Link
                href="/pro"
                className="font-semibold text-questly-gold underline-offset-2 hover:underline"
              >
                Ver o Pro
              </Link>
            </p>
            <button
              type="button"
              onClick={onFechar}
              aria-label="Fechar aviso"
              className="shrink-0 text-muted-foreground transition-colors hover:text-foreground"
            >
              <X size={14} strokeWidth={2} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
