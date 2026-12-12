"use client";

// Editor de lista por blocos — compartilhado entre a lista da TURMA (monitor)
// e a lista sob medida do ALUNO. Cada linha é um pedaço exato da lista
// ("5 · Derivadas · Difícil"); a IA do Pro só preenche estas linhas a partir
// de uma frase, e quem decide no fim é sempre a pessoa.

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { AlertTriangle, Lock, Plus, Sparkles, Trash2, X } from "lucide-react";
import { Select } from "@/components/ui/select";
import { ProBadge } from "@/components/plano/pro-ui";
import { carregarCatalogoBlocosAction, sugerirBlocosIaAction } from "@/lib/listas/actions";
import {
  MAX_BLOCOS,
  MAX_QUESTOES_BLOCOS,
  ROTULO_DIF,
  disponiveisNoBloco,
  type BlocoLista,
  type DificuldadeBloco,
  type TopicoBlocos,
} from "@/lib/listas/blocos";

type Linha = BlocoLista & { chave: number };

export type ConfirmacaoBlocos = { materiaId: string; blocos: BlocoLista[]; titulo: string; descricao: string };

const QUALQUER = "qualquer";

export function EditorBlocos({
  materias,
  materiaInicial,
  ehPro,
  iaDisponivel,
  comTitulo,
  rotuloAcao,
  extras,
  exemploIa,
  onConfirmar,
}: {
  materias: { id: string; nome: string }[];
  materiaInicial: string | null;
  ehPro: boolean;
  iaDisponivel: boolean;
  comTitulo: boolean;
  rotuloAcao: string;
  extras?: React.ReactNode;
  exemploIa?: string;
  onConfirmar: (d: ConfirmacaoBlocos) => Promise<string | null>;
}) {
  const proxChave = useRef(1);
  const novaLinha = (b?: Partial<BlocoLista>): Linha => ({
    chave: proxChave.current++,
    topicoId: b?.topicoId ?? null,
    dificuldade: b?.dificuldade ?? null,
    quantidade: b?.quantidade ?? 5,
    subtopico: b?.subtopico ?? null,
  });

  const [materiaId, setMateriaId] = useState(materiaInicial ?? "");
  const [catalogo, setCatalogo] = useState<TopicoBlocos[] | null>(null);
  const [carregando, setCarregando] = useState(!!materiaInicial);
  const [linhas, setLinhas] = useState<Linha[]>(() => [
    { chave: 0, topicoId: null, dificuldade: null, quantidade: 10, subtopico: null },
  ]);
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [pedido, setPedido] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [erroIa, setErroIa] = useState<string | null>(null);
  const [salvando, iniciarSalvar] = useTransition();
  const [pensando, iniciarIa] = useTransition();

  useEffect(() => {
    if (!materiaInicial) return;
    let vivo = true;
    carregarCatalogoBlocosAction(materiaInicial).then((c) => {
      if (!vivo) return;
      setCatalogo(c);
      setCarregando(false);
    });
    return () => {
      vivo = false;
    };
  }, [materiaInicial]);

  async function trocarMateria(id: string) {
    setMateriaId(id);
    setCatalogo(null);
    setLinhas([novaLinha({ quantidade: 10 })]);
    if (!id) return;
    setCarregando(true);
    try {
      setCatalogo(await carregarCatalogoBlocosAction(id));
    } finally {
      setCarregando(false);
    }
  }

  function mudar(chave: number, patch: Partial<BlocoLista>) {
    setLinhas((ls) => ls.map((l) => (l.chave === chave ? { ...l, ...patch } : l)));
  }

  function pedirIa() {
    setErroIa(null);
    if (!materiaId) {
      setErroIa("Escolha a disciplina antes.");
      return;
    }
    iniciarIa(async () => {
      const r = await sugerirBlocosIaAction({ materiaId, pedido });
      if (!r.ok) {
        setErroIa(r.erro);
        return;
      }
      setLinhas(r.proposta.blocos.map((b) => novaLinha(b)));
      if (comTitulo) {
        if (!titulo.trim()) setTitulo(r.proposta.titulo);
        if (!descricao.trim()) setDescricao(r.proposta.descricao);
      }
    });
  }

  const total = linhas.reduce((s, l) => s + (l.quantidade || 0), 0);
  const topicos = catalogo ?? [];
  const nomeTopico = new Map(topicos.map((t) => [t.id, t.nome]));

  function confirmar() {
    setErro(null);
    if (!materiaId) return setErro("Escolha a disciplina.");
    if (comTitulo && titulo.trim().length < 2) return setErro("Dê um título à lista.");
    iniciarSalvar(async () => {
      const e = await onConfirmar({
        materiaId,
        blocos: linhas.map(({ topicoId, dificuldade, quantidade, subtopico }) => ({ topicoId, dificuldade, quantidade, subtopico })),
        titulo,
        descricao,
      });
      if (e) setErro(e);
    });
  }

  return (
    <div className="flex flex-col gap-5">
      {/* IA — Pro */}
      <div className="rounded-2xl border border-questly-purple/25 bg-questly-purple/[0.05] p-4">
        <p className="flex flex-wrap items-center gap-2 text-[13.5px] font-semibold">
          <Sparkles size={15} className="text-questly-purple" /> Descreva a lista e a IA monta os blocos <ProBadge size="sm" />
        </p>
        {!ehPro ? (
          <p className="mt-1.5 text-[12.5px] text-muted-foreground">
            Escreva do jeito que você falaria (“{exemploIa ?? "5 difíceis de derivadas, 3 fáceis e 2 de otimização"}”) e a IA
            transforma em blocos exatos.{" "}
            <Link href="/pro" className="inline-flex items-center gap-1 font-semibold text-questly-purple-dark dark:text-questly-purple">
              <Lock size={12} /> Exclusivo do Pro
            </Link>
          </p>
        ) : !iaDisponivel ? (
          <p className="mt-1.5 text-[12.5px] text-muted-foreground">A IA ainda não foi ativada nesta plataforma.</p>
        ) : (
          <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
            <input
              value={pedido}
              onChange={(e) => setPedido(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && pedido.trim().length >= 5) {
                  e.preventDefault();
                  pedirIa();
                }
              }}
              maxLength={800}
              placeholder={`Ex.: ${exemploIa ?? "5 difíceis de derivadas, 3 fáceis e 2 de otimização"}`}
              className="h-10 min-w-0 flex-1 rounded-xl border border-border bg-background px-3 text-[13.5px] outline-none focus:border-questly-purple/50"
            />
            <button
              type="button"
              onClick={pedirIa}
              disabled={pensando || pedido.trim().length < 5}
              className="h-10 shrink-0 rounded-xl bg-questly-purple-deep px-4 text-[13px] font-semibold text-white disabled:opacity-50"
            >
              {pensando ? "Montando…" : "Montar blocos"}
            </button>
          </div>
        )}
        {erroIa && <p className="mt-2 text-[12.5px] text-questly-red-dark">{erroIa}</p>}
      </div>

      <label className="flex flex-col gap-1.5 sm:max-w-sm">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Disciplina</span>
        <Select
          value={materiaId}
          onValueChange={(v) => void trocarMateria(v)}
          placeholder="Escolha a disciplina"
          opcoes={materias.map((m) => ({ value: m.id, label: m.nome }))}
          aria-label="Disciplina"
        />
      </label>

      {materiaId && (
        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Blocos da lista</span>
            <span className="text-[12px] tabular-nums text-muted-foreground">
              {total}/{MAX_QUESTOES_BLOCOS} questões
            </span>
          </div>
          {carregando ? (
            <p className="text-[13px] text-muted-foreground">Carregando assuntos…</p>
          ) : (
            <div className="flex flex-col gap-2">
              {linhas.map((l, i) => {
                const disp = disponiveisNoBloco(l, topicos);
                const t = l.topicoId ? topicos.find((x) => x.id === l.topicoId) : null;
                return (
                  <div key={l.chave} className="rounded-xl border border-border bg-background/60 p-2.5">
                    <div className="grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-2 sm:grid-cols-[2.25rem_minmax(0,1fr)_150px_88px_auto]">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted text-[12px] font-bold text-muted-foreground">
                        {i + 1}
                      </span>
                      <Select
                        value={l.topicoId ?? QUALQUER}
                        onValueChange={(v) => mudar(l.chave, { topicoId: v && v !== QUALQUER ? v : null, subtopico: null })}
                        aria-label={`Assunto do bloco ${i + 1}`}
                        opcoes={[
                          { value: QUALQUER, label: "Qualquer assunto", detalhe: `${topicos.reduce((s, x) => s + x.total, 0)} questões` },
                          ...topicos.map((x) => ({ value: x.id, label: x.nome, detalhe: `${x.total} questões` })),
                        ]}
                      />
                      <button
                        type="button"
                        aria-label={`Remover bloco ${i + 1}`}
                        disabled={linhas.length === 1}
                        onClick={() => setLinhas((ls) => ls.filter((x) => x.chave !== l.chave))}
                        className="rounded-lg p-2 text-muted-foreground hover:bg-questly-red-light hover:text-questly-red-dark disabled:opacity-30 sm:order-last"
                      >
                        <Trash2 size={15} />
                      </button>
                      <div className="col-span-3 grid grid-cols-[minmax(0,1fr)_88px] gap-2 sm:col-span-1 sm:contents">
                        <Select
                          value={l.dificuldade ?? QUALQUER}
                          onValueChange={(v) => mudar(l.chave, { dificuldade: v && v !== QUALQUER ? (v as DificuldadeBloco) : null })}
                          aria-label={`Dificuldade do bloco ${i + 1}`}
                          opcoes={[
                            { value: QUALQUER, label: "Qualquer nível" },
                            ...(["facil", "medio", "dificil"] as const).map((d) => ({
                              value: d,
                              label: ROTULO_DIF[d],
                              detalhe: t ? `${t.porDificuldade[d]} no assunto` : undefined,
                            })),
                          ]}
                        />
                        <input
                          type="number"
                          min={1}
                          max={MAX_QUESTOES_BLOCOS}
                          value={l.quantidade}
                          onChange={(e) => mudar(l.chave, { quantidade: Math.max(1, Math.min(MAX_QUESTOES_BLOCOS, Number(e.target.value) || 1)) })}
                          aria-label={`Quantidade do bloco ${i + 1}`}
                          className="tnum h-[38px] rounded-xl border border-border bg-background px-2 text-center text-[13px] font-semibold"
                        />
                      </div>
                    </div>
                    {(l.subtopico || (disp != null && disp < l.quantidade)) && (
                      <div className="mt-2 flex flex-wrap items-center gap-2 pl-11 text-[12px]">
                        {l.subtopico && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-questly-purple-light px-2.5 py-1 font-semibold text-questly-purple-dark">
                            só “{l.subtopico}”
                            <button type="button" aria-label="Tirar recorte" onClick={() => mudar(l.chave, { subtopico: null })}>
                              <X size={12} />
                            </button>
                          </span>
                        )}
                        {disp != null && disp < l.quantidade && (
                          <span className="inline-flex items-center gap-1 text-questly-orange-dark">
                            <AlertTriangle size={12} /> o banco tem só {disp}
                            {l.topicoId ? ` em ${nomeTopico.get(l.topicoId)}` : ""}
                            {l.dificuldade ? ` (${ROTULO_DIF[l.dificuldade].toLowerCase()})` : ""}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
              {linhas.length < MAX_BLOCOS && (
                <button
                  type="button"
                  onClick={() => setLinhas((ls) => [...ls, novaLinha()])}
                  className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-dashed border-border text-[13px] font-semibold text-muted-foreground hover:border-questly-green/50 hover:text-foreground"
                >
                  <Plus size={15} /> Adicionar bloco
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {comTitulo && (
        <>
          <label className="flex flex-col gap-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Título</span>
            <input
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              maxLength={120}
              placeholder="Ex.: Lista 3 — Derivadas"
              className="h-10 rounded-xl border border-border bg-background px-3 text-[14px] outline-none focus:border-questly-green/60"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Recado pros alunos (opcional)</span>
            <textarea
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              maxLength={1000}
              rows={2}
              className="rounded-xl border border-border bg-background px-3 py-2 text-[14px] outline-none focus:border-questly-green/60"
            />
          </label>
        </>
      )}

      {extras}

      {erro && <p className="text-[13px] text-questly-red-dark">{erro}</p>}
      <button
        type="button"
        onClick={confirmar}
        disabled={salvando || !materiaId || total === 0}
        className="h-11 rounded-xl bg-questly-green text-[14px] font-semibold text-white disabled:opacity-50"
      >
        {salvando ? "Montando…" : `${rotuloAcao} · ${total} ${total === 1 ? "questão" : "questões"}`}
      </button>
    </div>
  );
}
