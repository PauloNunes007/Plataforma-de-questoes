"use client";

// A tela do Caderno de Erros. O cartão colapsado responde a pergunta que o
// aluno traz ("o que eu errei mesmo?") e o expandido responde a seguinte
// ("por quê?"), sem trocar de página — ele passa o polegar por 12 cartões e
// abre só os que interessam.
//
// Os itens chegam TODOS do servidor e os filtros são locais: o caderno de um
// aluno é curto por natureza (o grátis para em 40 em aberto) e trocar de aba
// não pode parecer lento — regra do web/CLAUDE.md, "Trocar de aba não pode
// parecer lento".

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Flame,
  ImageIcon,
  Lock,
  NotebookPen,
  RotateCcw,
  Sparkles,
  StickyNote,
  Trash2,
  Undo2,
  X,
} from "lucide-react";
import { corDaDisciplina } from "@/lib/questao/disciplina-cor";
import { PreviewCard } from "@/components/importar/preview-card";
import { QuestaoAcoes } from "@/components/questao/questao-acoes";
import { MathText } from "@/components/questao/math-text";
import { questaoParaItemImportado } from "@/lib/anotacoes/mapear";
import { salvarNotaAction, alternarFavoritoAction } from "@/lib/anotacoes/actions";
import {
  alternarResolvidoAction,
  refazerDoCadernoAction,
  removerDoCadernoAction,
} from "@/lib/caderno/actions";
import type { FiltroCaderno, ItemCaderno } from "@/lib/caderno/types";
import { hrefQuestao } from "@/lib/questao/navegacao";

const CHIP_DIFICULDADE: Record<string, string> = {
  facil: "bg-questly-green-light text-questly-green-dark",
  medio: "bg-questly-orange-light text-questly-orange-dark",
  dificil: "bg-questly-red-light text-questly-red-dark",
};

const ROTULO_MOTIVO: Record<string, string> = {
  conceito: "Não sabia o conceito",
  calculo: "Errei a conta",
  interpretacao: "Interpretei errado",
  chute: "Chutei",
};

/** Teto de questões por revisão — o mesmo REFAZER_MAX da Server Action, que
 *  é quem manda de verdade. Aqui só serve pra tela não prometer mais. */
const REFAZER_MAX = 20;

function diasAtras(iso: string | null): string | null {
  if (!iso) return null;
  const dias = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (dias <= 0) return "hoje";
  if (dias === 1) return "ontem";
  if (dias < 30) return `há ${dias} dias`;
  const meses = Math.floor(dias / 30);
  return meses === 1 ? "há 1 mês" : `há ${meses} meses`;
}

export function CadernoView({ itens }: { itens: ItemCaderno[] }) {
  const router = useRouter();
  const semMovimento = useReducedMotion();

  const [lista, setLista] = useState(itens);
  const [filtro, setFiltro] = useState<FiltroCaderno>("abertos");
  const [disciplina, setDisciplina] = useState<string>("todas");
  const [abertos, setAbertos] = useState<Set<string>>(new Set());
  const [selecionados, setSelecionados] = useState<Set<string>>(new Set());
  const [aviso, setAviso] = useState<string | null>(null);
  const [montando, setMontando] = useState(false);
  // Último "Resolvi" — a janela de desfazer. Item sumindo debaixo do dedo é a
  // forma mais fácil de o aluno achar que apagou algo por engano.
  const [desfazer, setDesfazer] = useState<{ id: string; nome: string } | null>(null);

  const disciplinas = useMemo(() => {
    const nomes = new Set<string>();
    lista.forEach((i) => {
      if (i.questao.materiaNome) nomes.add(i.questao.materiaNome);
    });
    return Array.from(nomes).sort();
  }, [lista]);

  const contagem = useMemo(
    () => ({
      abertos: lista.filter((i) => !i.resolvidoEm).length,
      resolvidos: lista.filter((i) => i.resolvidoEm).length,
    }),
    [lista],
  );

  const visiveis = useMemo(
    () =>
      lista.filter((i) => {
        if (filtro === "abertos" && i.resolvidoEm) return false;
        if (filtro === "resolvidos" && !i.resolvidoEm) return false;
        if (disciplina !== "todas" && i.questao.materiaNome !== disciplina) return false;
        return true;
      }),
    [lista, filtro, disciplina],
  );

  function toggleAberto(id: string) {
    setAbertos((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleSelecionado(id: string) {
    setSelecionados((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else if (next.size < REFAZER_MAX) next.add(id);
      return next;
    });
  }

  async function marcarResolvido(item: ItemCaderno, resolvido: boolean) {
    const id = item.questao.id;
    const anterior = item.resolvidoEm;
    setLista((prev) =>
      prev.map((i) =>
        i.questao.id === id
          ? { ...i, resolvidoEm: resolvido ? new Date().toISOString() : null }
          : i,
      ),
    );
    if (resolvido) {
      setDesfazer({ id, nome: item.questao.topicoNome || "questão" });
      setTimeout(() => setDesfazer((d) => (d?.id === id ? null : d)), 6000);
    }

    const r = await alternarResolvidoAction(id, resolvido);
    if ("error" in r) {
      setAviso(r.error);
      setLista((prev) =>
        prev.map((i) => (i.questao.id === id ? { ...i, resolvidoEm: anterior } : i)),
      );
    }
  }

  async function remover(id: string) {
    const guardado = lista.find((i) => i.questao.id === id);
    setLista((prev) => prev.filter((i) => i.questao.id !== id));
    const r = await removerDoCadernoAction(id);
    if ("error" in r && guardado) {
      setAviso(r.error);
      setLista((prev) => [guardado, ...prev]);
    }
  }

  async function refazer(ids: string[]) {
    if (ids.length === 0) return;
    setMontando(true);
    setAviso(null);
    const r = await refazerDoCadernoAction(ids);
    if (!r.missaoId) {
      setMontando(false);
      setAviso(r.error ?? "Não deu pra montar a lista agora.");
      return;
    }
    // O voltarHref traz o aluno de volta AQUI quando a lista fechar — é o que
    // fecha o ciclo "errei → guardei → refiz" sem ele se perder no caminho.
    router.push(hrefQuestao(r.missaoId, "/questoes/caderno"));
  }

  async function onToggleFavorito(id: string) {
    const r = await alternarFavoritoAction(id);
    if ("error" in r) {
      setAviso(r.error);
      return;
    }
    setLista((prev) =>
      prev.map((i) => (i.questao.id === id ? { ...i, favoritado: r.favoritado } : i)),
    );
  }

  async function onSalvarNota(id: string, texto: string) {
    const r = await salvarNotaAction(id, texto);
    if ("error" in r) {
      setAviso(r.error);
      return;
    }
    setLista((prev) =>
      prev.map((i) => (i.questao.id === id ? { ...i, notaTexto: texto.trim() || null } : i)),
    );
  }

  if (lista.length === 0) return <CadernoVazio />;

  const pctResolvido = lista.length ? Math.round((contagem.resolvidos / lista.length) * 100) : 0;
  const porDisciplina = disciplinas
    .map((d) => ({ nome: d, n: lista.filter((i) => !i.resolvidoEm && i.questao.materiaNome === d).length }))
    .sort((a, b) => b.n - a.n);
  const campea = porDisciplina[0]?.n ? porDisciplina[0] : null;
  const reincidentes = lista.filter((i) => !i.resolvidoEm && i.vezesErrada > 1).length;
  const alvoRefazer = (selecionados.size > 0 ? visiveis.filter((i) => selecionados.has(i.questao.id)) : visiveis).slice(0, REFAZER_MAX);

  return (
    <>
      {aviso && (
        <div className="flex items-start gap-2.5 rounded-xl border border-questly-gold/35 bg-questly-gold/[0.08] px-4 py-3">
          <Lock size={14} strokeWidth={2.1} className="mt-[1px] shrink-0 text-questly-gold" />
          <p className="min-w-0 flex-1 text-[12.5px] leading-relaxed">
            {aviso}{" "}
            <Link href="/pro" className="font-semibold text-questly-gold underline-offset-2 hover:underline">
              Ver o Pro
            </Link>
          </p>
        </div>
      )}

      {/* Placar do caderno: o erro como pendência que encolhe, não como lista que cresce */}
      <section
        className="relative overflow-hidden rounded-3xl p-5 text-white shadow-lg sm:p-6"
        style={{ background: "linear-gradient(125deg,#1d1442 0%,#3b2477 50%,#6b3fb3 100%)" }}
      >
        <NotebookPen className="pointer-events-none absolute -right-6 -top-6 size-40 text-white/[0.06]" strokeWidth={1.2} aria-hidden />
        <div className="relative flex flex-col gap-5 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <div className="relative size-[84px] shrink-0">
              <svg viewBox="0 0 36 36" className="size-full -rotate-90">
                <circle cx="18" cy="18" r="15.5" fill="none" strokeWidth="3.2" className="stroke-white/15" />
                <circle
                  cx="18"
                  cy="18"
                  r="15.5"
                  fill="none"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  stroke="#7ef0bf"
                  strokeDasharray={`${(pctResolvido / 100) * 97.4} 97.4`}
                />
              </svg>
              <span className="tnum absolute inset-0 flex flex-col items-center justify-center leading-none">
                <span className="text-[19px] font-bold">{pctResolvido}%</span>
                <span className="mt-0.5 text-[9.5px] font-semibold uppercase tracking-wide text-white/60">virou acerto</span>
              </span>
            </div>
            <div>
              <p className="font-heading text-[22px] font-semibold leading-tight">
                {contagem.abertos} {contagem.abertos === 1 ? "erro pra virar acerto" : "erros pra virar acerto"}
              </p>
              <p className="mt-1 text-[12.5px] text-white/70">
                {contagem.resolvidos} já resolvidos
                {reincidentes > 0 ? ` · ${reincidentes} você errou mais de uma vez` : ""}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 md:ml-auto">
            {campea && (
              <span className="rounded-2xl bg-white/10 px-3.5 py-2 text-[12px]">
                <span className="block text-[10px] font-semibold uppercase tracking-wide text-white/60">Mais pendências</span>
                <span className="font-semibold">
                  {campea.nome} · {campea.n}
                </span>
              </span>
            )}
            {visiveis.length > 0 && filtro !== "resolvidos" && (
              <button
                type="button"
                disabled={montando}
                onClick={() => refazer(alvoRefazer.map((i) => i.questao.id))}
                className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-2xl bg-white px-5 text-[13.5px] font-semibold text-[#2b1d5c] shadow-md transition-all hover:-translate-y-0.5 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60"
              >
                <RotateCcw size={16} strokeWidth={2.4} />
                {montando
                  ? "Montando..."
                  : selecionados.size > 0
                    ? `Refazer ${selecionados.size} ${selecionados.size === 1 ? "selecionada" : "selecionadas"}`
                    : `Refazer ${alvoRefazer.length} agora`}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Filtros: estado (segmentado) + disciplina (chips com a cor da matéria) */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div role="tablist" className="flex gap-1 rounded-xl bg-muted p-1">
            {(
              [
                { id: "abertos" as const, rotulo: "Em aberto", n: contagem.abertos },
                { id: "resolvidos" as const, rotulo: "Resolvidas", n: contagem.resolvidos },
                { id: "todos" as const, rotulo: "Todas", n: lista.length },
              ]
            ).map((aba) => {
              const ativo = filtro === aba.id;
              return (
                <button
                  key={aba.id}
                  type="button"
                  role="tab"
                  aria-selected={ativo}
                  onClick={() => setFiltro(aba.id)}
                  className={`relative flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-3.5 text-[12.5px] font-semibold transition-colors ${
                    ativo ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {ativo && (
                    <motion.span
                      layoutId={semMovimento ? undefined : "caderno-aba"}
                      aria-hidden
                      className="absolute inset-0 rounded-lg bg-card shadow-sm"
                      transition={{ type: "spring", stiffness: 460, damping: 38 }}
                    />
                  )}
                  <span className="relative">{aba.rotulo}</span>
                  <span className="tnum relative rounded-full bg-foreground/[0.07] px-1.5 text-[11px]">{aba.n}</span>
                </button>
              );
            })}
          </div>
          {selecionados.size > 0 && (
            <button
              type="button"
              onClick={() => setSelecionados(new Set())}
              className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-[12.5px] font-semibold text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X size={14} /> Limpar seleção ({selecionados.size})
            </button>
          )}
        </div>
        {disciplinas.length > 1 && (
          <div className="flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]">
            {[{ nome: "todas", rotulo: "Todas as disciplinas" }, ...disciplinas.map((d) => ({ nome: d, rotulo: d }))].map((d) => {
              const ativo = disciplina === d.nome;
              const cor = d.nome === "todas" ? null : corDaDisciplina(d.nome);
              const n = d.nome === "todas" ? null : lista.filter((i) => i.questao.materiaNome === d.nome && !i.resolvidoEm).length;
              return (
                <button
                  key={d.nome}
                  type="button"
                  onClick={() => setDisciplina(d.nome)}
                  aria-pressed={ativo}
                  className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-3.5 text-[12.5px] font-semibold transition-all ${
                    ativo ? "border-transparent bg-foreground text-background shadow-sm" : "border-border bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {cor && <i aria-hidden className="size-2 rounded-full" style={{ background: cor.de }} />}
                  {d.rotulo}
                  {n != null && n > 0 && <span className="tnum text-[11px] opacity-70">{n}</span>}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {visiveis.length === 0 ? (
        <div className="surface flex flex-col items-center gap-2 rounded-2xl px-6 py-14 text-center">
          <span className="flex size-11 items-center justify-center rounded-full bg-questly-green-light text-questly-green-dark">
            <Check size={20} strokeWidth={2.6} />
          </span>
          <p className="text-[14px] font-semibold">
            {filtro === "resolvidos" ? "Nenhuma resolvida ainda" : "Nada em aberto aqui"}
          </p>
          <p className="text-[12.5px] text-muted-foreground">
            {filtro === "resolvidos" ? "Refaça uma questão e marque “Resolvi” quando ela fizer sentido." : "Bom sinal — esse recorte está limpo."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
          {visiveis.map((item) => {
            const q = item.questao;
            const aberto = abertos.has(q.id);
            const chipDif = CHIP_DIFICULDADE[q.dificuldade || ""] || "bg-muted text-muted-foreground";
            const resolvido = !!item.resolvidoEm;
            const selecionado = selecionados.has(q.id);
            const cor = corDaDisciplina(q.materiaNome);
            return (
              <motion.article
                key={q.id}
                layout={!semMovimento}
                className={`surface relative flex flex-col overflow-hidden rounded-2xl transition-shadow ${aberto ? "xl:col-span-2" : ""} ${
                  selecionado ? "ring-2 ring-questly-purple/70" : ""
                }`}
              >
                <span aria-hidden className="absolute inset-x-0 top-0 h-1" style={{ background: resolvido ? "var(--color-questly-green)" : cor.gradiente }} />
                <div className="flex flex-col gap-3 p-4 pt-5 sm:p-5 sm:pt-6">
                  <div className="flex items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-1.5 truncate text-[11px] font-bold uppercase tracking-[0.07em]" style={{ color: cor.profundo }}>
                        <i aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: cor.de }} />
                        <span className="truncate">
                          {q.materiaNome || "Sem matéria"}
                          {q.topicoNome ? <span className="font-semibold text-muted-foreground"> · {q.topicoNome}</span> : null}
                        </span>
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                        {item.vezesErrada > 1 && (
                          <span className="tnum inline-flex items-center gap-1 rounded-full bg-questly-red-light px-2 py-0.5 font-bold text-questly-red-dark">
                            <Flame size={11} /> errei {item.vezesErrada}×
                          </span>
                        )}
                        {item.erradoEm && <span>{diasAtras(item.erradoEm)}</span>}
                        {q.dificuldade && (
                          <span className={`rounded-full px-2 py-0.5 font-semibold capitalize ${chipDif}`}>{q.dificuldade}</span>
                        )}
                        {q.imagem_url && (
                          <span className="inline-flex items-center gap-1">
                            <ImageIcon size={11} /> figura
                          </span>
                        )}
                      </div>
                    </div>
                    {!resolvido && (
                      <button
                        type="button"
                        onClick={() => toggleSelecionado(q.id)}
                        aria-pressed={selecionado}
                        aria-label={selecionado ? "Tirar da seleção" : "Selecionar pra refazer"}
                        className={`flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 transition-all ${
                          selecionado
                            ? "scale-105 border-questly-purple bg-questly-purple text-white"
                            : "border-border text-transparent hover:border-questly-purple/60 hover:text-questly-purple/50"
                        }`}
                      >
                        <Check size={15} strokeWidth={3} />
                      </button>
                    )}
                  </div>

                  <button type="button" onClick={() => toggleAberto(q.id)} className="text-left">
                    <div className={`text-[14.5px] leading-relaxed ${aberto ? "" : "line-clamp-3"}`}>
                      <MathText text={q.enunciado || "(sem enunciado)"} />
                    </div>
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    {item.respostaMarcada && (
                      <span className="inline-flex items-center gap-2 rounded-xl bg-questly-red-light/70 px-2.5 py-1.5 text-[12px] font-semibold text-questly-red-dark">
                        <span className="flex size-6 items-center justify-center rounded-lg bg-questly-red text-[12px] font-bold text-white">
                          {item.respostaMarcada.toUpperCase()}
                        </span>
                        sua resposta
                      </span>
                    )}
                    {item.respostaMarcada && <ArrowRight size={14} className="text-muted-foreground" />}
                    <span className="inline-flex items-center gap-2 rounded-xl bg-questly-green-light/70 px-2.5 py-1.5 text-[12px] font-semibold text-questly-green-dark">
                      <span className="flex size-6 items-center justify-center rounded-lg bg-questly-green text-[12px] font-bold text-white dark:text-[#0c1512]">
                        {q.gabarito?.toUpperCase()}
                      </span>
                      gabarito
                    </span>
                    {item.motivoErro && (
                      <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
                        {ROTULO_MOTIVO[item.motivoErro] || item.motivoErro}
                      </span>
                    )}
                  </div>

                  {item.notaTexto && !aberto && (
                    <p className="truncate rounded-lg bg-questly-blue-light/50 px-2.5 py-1.5 text-[12px] text-muted-foreground">
                      <StickyNote size={12} className="mr-1 inline text-questly-blue-dark" />
                      {item.notaTexto.replace(/\$/g, "")}
                    </p>
                  )}

                  {/* Acertar no refazer NÃO marca resolvido sozinho: um acerto
                      pode ser sorte, e considerar aprendido é decisão do aluno. */}
                  {item.acertouDepois && !resolvido && (
                    <p className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-questly-green-dark">
                      <Sparkles size={13} /> Você acertou essa depois de guardar. Já pode marcar como resolvida?
                    </p>
                  )}
                </div>

                <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-border bg-muted/25 px-4 py-2.5 sm:px-5">
                  <button
                    type="button"
                    onClick={() => marcarResolvido(item, !resolvido)}
                    aria-pressed={resolvido}
                    className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 text-[12.5px] font-semibold transition-all active:scale-[0.97] ${
                      resolvido
                        ? "bg-questly-green text-white shadow-sm dark:text-[#0c1512]"
                        : "border border-questly-green/40 text-questly-green-dark hover:bg-questly-green-light"
                    }`}
                  >
                    <CheckCircle2 size={15} strokeWidth={2.4} />
                    {resolvido ? "Resolvida" : "Resolvi"}
                  </button>
                  {!resolvido && (
                    <button
                      type="button"
                      disabled={montando}
                      onClick={() => refazer([q.id])}
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-questly-purple px-3.5 text-[12.5px] font-semibold text-white shadow-sm transition-all hover:brightness-105 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50"
                    >
                      <RotateCcw size={14} strokeWidth={2.4} /> Refazer
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleAberto(q.id)}
                    aria-expanded={aberto}
                    className="ml-auto inline-flex h-9 cursor-pointer items-center gap-1 rounded-xl px-3 text-[12.5px] font-semibold text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    {aberto ? "Fechar" : "Ver resolução"}
                    <ChevronDown size={15} className={`transition-transform ${aberto ? "rotate-180" : ""}`} />
                  </button>
                </div>

                <AnimatePresence initial={false}>
                  {aberto && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ type: "spring", stiffness: 340, damping: 34 }}
                      className="overflow-hidden"
                    >
                      <div className="flex flex-col gap-3 border-t border-border px-4 pb-4 pt-3 sm:px-5">
                        <QuestaoAcoes
                          questionId={q.id}
                          resolucao={q.resolucao}
                          favoritado={item.favoritado}
                          notaInicial={item.notaTexto}
                          onToggleFavorito={() => onToggleFavorito(q.id)}
                          onSalvarNota={(texto) => onSalvarNota(q.id, texto)}
                        />
                        <PreviewCard item={questaoParaItemImportado(q)} motivos={[]} />
                        <button
                          type="button"
                          onClick={() => remover(q.id)}
                          className="inline-flex h-9 w-fit cursor-pointer items-center gap-1.5 rounded-xl px-3 text-[12.5px] font-medium text-muted-foreground transition-colors hover:bg-questly-red-light hover:text-questly-red-dark"
                        >
                          <Trash2 size={13} /> Tirar do caderno
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.article>
            );
          })}
        </div>
      )}

      {/* janela de desfazer do "Resolvi" */}
      <AnimatePresence>
        {desfazer && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed inset-x-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-[380px] items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-xl lg:bottom-6"
          >
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-questly-green text-white dark:text-[#0c1512]">
              <Check size={14} strokeWidth={3} />
            </span>
            <span className="min-w-0 flex-1 truncate text-[12.5px] font-semibold">Mais um erro virou acerto</span>
            <button
              type="button"
              onClick={() => {
                const alvo = lista.find((i) => i.questao.id === desfazer.id);
                if (alvo) marcarResolvido(alvo, false);
                setDesfazer(null);
              }}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-[12.5px] font-semibold text-questly-purple"
            >
              <Undo2 size={13} strokeWidth={2.2} /> Desfazer
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
/** O estado vazio é a primeira tela que TODO aluno vê aqui — e o tom dela é o
 *  da mudança inteira: erro é matéria-prima, não vexame. Nada de ilustração
 *  triste, nada de "você ainda não errou nada". */
function CadernoVazio() {
  return (
    <div className="surface flex flex-col items-center gap-3 px-6 py-16 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-questly-purple/12 text-questly-purple">
        <NotebookPen size={22} strokeWidth={1.75} />
      </span>
      <h2 className="font-heading text-[17px] font-semibold tracking-tight">
        Seu caderno está vazio — e isso é bom.
      </h2>
      <p className="max-w-[340px] text-sm leading-relaxed text-muted-foreground">
        Quando errar uma questão, toque em <b className="font-semibold text-foreground">Guardar
        no Caderno de Erros</b>. Ela vem pra cá com a resolução do lado, e você refaz quando
        quiser.
      </p>
      <Link
        href="/questoes/banco"
        className="mt-1 inline-flex items-center justify-center rounded-xl bg-questly-purple px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:brightness-105 active:scale-[0.98]"
      >
        Praticar agora
      </Link>
    </div>
  );
}
