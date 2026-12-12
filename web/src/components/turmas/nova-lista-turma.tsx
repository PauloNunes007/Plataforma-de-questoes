"use client";

// Montador de lista da turma (monitor). Duas formas, que terminam no MESMO
// formulário: escolher à mão (disciplina → assuntos → dificuldade →
// quantidade) ou, no Pro, descrever a lista numa frase e deixar a IA
// preencher o formulário — o monitor sempre revisa antes de publicar.

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, Sparkles, X } from "lucide-react";
import { Select } from "@/components/ui/select";
import { ProBadge } from "@/components/plano/pro-ui";
import { buscarTopicosPraticaAction } from "@/lib/disciplinas/actions";
import type { TopicoPratica } from "@/lib/disciplinas/disciplinas-data";
import { criarListaTurmaAction, sugerirListaIaAction } from "@/lib/turmas/actions";
import { MAX_QUESTOES_LISTA, QTDS_LISTA } from "@/lib/turmas/tipos";

const NIVEIS = [
  { id: "facil", rotulo: "Fácil" },
  { id: "medio", rotulo: "Médio" },
  { id: "dificil", rotulo: "Difícil" },
] as const;

export function NovaListaTurma({
  turmaId,
  materiaInicial,
  materias,
  ehPro,
  iaDisponivel,
  onFechar,
}: {
  turmaId: string;
  materiaInicial: string | null;
  materias: { id: string; nome: string }[];
  ehPro: boolean;
  iaDisponivel: boolean;
  onFechar: () => void;
}) {
  const router = useRouter();
  const [materiaId, setMateriaId] = useState(materiaInicial ?? "");
  const [topicos, setTopicos] = useState<TopicoPratica[] | null>(null);
  const [carregandoTopicos, setCarregandoTopicos] = useState(false);
  const [selecionados, setSelecionados] = useState<Set<string>>(new Set());
  const [niveis, setNiveis] = useState<Set<string>>(new Set());
  const [qtd, setQtd] = useState(10);
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [prazo, setPrazo] = useState("");
  const [pedido, setPedido] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [erroIa, setErroIa] = useState<string | null>(null);
  const [salvando, iniciarSalvar] = useTransition();
  const [pensando, iniciarIa] = useTransition();

  async function escolherMateria(id: string, marcar?: string[]) {
    setMateriaId(id);
    setSelecionados(new Set(marcar ?? []));
    setTopicos(null);
    if (!id) return;
    setCarregandoTopicos(true);
    try {
      const ts = await buscarTopicosPraticaAction(id);
      setTopicos(ts);
    } finally {
      setCarregandoTopicos(false);
    }
  }

  // Turma com disciplina: os assuntos dela já vêm carregados ao abrir.
  useEffect(() => {
    if (!materiaInicial) return;
    let vivo = true;
    buscarTopicosPraticaAction(materiaInicial).then((ts) => {
      if (vivo) setTopicos(ts);
    });
    return () => {
      vivo = false;
    };
  }, [materiaInicial]);

  function alternar(set: Set<string>, id: string, setter: (s: Set<string>) => void) {
    const n = new Set(set);
    if (n.has(id)) n.delete(id);
    else n.add(id);
    setter(n);
  }

  function pedirIa() {
    setErroIa(null);
    const mat = materiaId || materiaInicial || "";
    if (!mat) {
      setErroIa("Escolha a disciplina antes.");
      return;
    }
    iniciarIa(async () => {
      const r = await sugerirListaIaAction({ turmaId, materiaId: mat, pedido });
      if (!r.ok) {
        setErroIa(r.erro);
        return;
      }
      const p = r.proposta;
      await escolherMateria(mat, p.topicIds);
      setNiveis(new Set(p.dificuldades));
      setQtd(p.quantidade);
      setTitulo(p.titulo);
      setDescricao(p.descricao);
    });
  }

  function publicar() {
    setErro(null);
    iniciarSalvar(async () => {
      const r = await criarListaTurmaAction({
        turmaId,
        titulo,
        descricao,
        prazo: prazo || null,
        topicIds: [...selecionados],
        dificuldades: [...niveis],
        quantidade: qtd,
      });
      if (r.ok) {
        onFechar();
        router.refresh();
      } else setErro(r.erro);
    });
  }

  const disponiveis = (topicos ?? []).filter((t) => selecionados.has(t.id)).reduce((s, t) => s + t.totalQuestoes, 0);

  return (
    <div className="surface flex flex-col gap-5 rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <p className="text-[15px] font-semibold">Nova lista</p>
        <button type="button" onClick={onFechar} aria-label="Fechar" className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted">
          <X size={16} />
        </button>
      </div>

      {/* IA — Pro */}
      <div className="rounded-xl border border-questly-purple/25 bg-questly-purple/[0.05] p-4">
        <p className="flex flex-wrap items-center gap-2 text-[13.5px] font-semibold">
          <Sparkles size={15} className="text-questly-purple" /> Montar com IA <ProBadge size="sm" />
        </p>
        {!ehPro ? (
          <p className="mt-1.5 text-[12.5px] text-muted-foreground">
            Descreva a lista numa frase (“10 questões médias de regra da cadeia e implícita pra P1”) e a IA escolhe os assuntos e
            o nível.{" "}
            <Link href="/pro" className="inline-flex items-center gap-1 font-semibold text-questly-purple-dark dark:text-questly-purple">
              <Lock size={12} /> Exclusivo do Pro
            </Link>
          </p>
        ) : !iaDisponivel ? (
          <p className="mt-1.5 text-[12.5px] text-muted-foreground">A IA ainda não foi ativada nesta plataforma.</p>
        ) : (
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <input
              value={pedido}
              onChange={(e) => setPedido(e.target.value)}
              maxLength={800}
              placeholder="Ex.: 12 questões de limites e continuidade, mais fáceis, pra revisar antes da P1"
              className="h-10 min-w-0 flex-1 rounded-xl border border-border bg-background px-3 text-[13.5px] outline-none focus:border-questly-purple/50"
            />
            <button
              type="button"
              onClick={pedirIa}
              disabled={pensando || pedido.trim().length < 5}
              className="h-10 shrink-0 rounded-xl bg-questly-purple-deep px-4 text-[13px] font-semibold text-white disabled:opacity-50"
            >
              {pensando ? "Montando…" : "Montar"}
            </button>
          </div>
        )}
        {erroIa && <p className="mt-2 text-[12.5px] text-questly-red-dark">{erroIa}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Disciplina</span>
          <Select
            value={materiaId}
            onValueChange={(v) => void escolherMateria(v)}
            placeholder="Escolha a disciplina"
            opcoes={materias.map((m) => ({ value: m.id, label: m.nome }))}
            aria-label="Disciplina da lista"
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Prazo (opcional)</span>
          <input
            type="date"
            value={prazo}
            onChange={(e) => setPrazo(e.target.value)}
            className="h-[38px] rounded-xl border border-border bg-background px-3 text-[13px]"
          />
        </label>
      </div>

      {materiaId && (
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Assuntos</span>
            {topicos && topicos.length > 0 && (
              <span className="flex gap-3 text-[12px] font-semibold">
                <button type="button" onClick={() => setSelecionados(new Set(topicos.map((t) => t.id)))} className="text-questly-green-dark">
                  Todos
                </button>
                <button type="button" onClick={() => setSelecionados(new Set())} className="text-muted-foreground">
                  Limpar
                </button>
              </span>
            )}
          </div>
          {carregandoTopicos ? (
            <p className="text-[13px] text-muted-foreground">Carregando assuntos…</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {(topicos ?? []).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => alternar(selecionados, t.id, setSelecionados)}
                  className={`rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                    selecionados.has(t.id)
                      ? "border-questly-green bg-questly-green-light text-questly-green-dark"
                      : "border-border bg-background hover:border-questly-green/40"
                  }`}
                >
                  {t.nome} <span className="text-muted-foreground">· {t.totalQuestoes}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <span className="mb-2 block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Dificuldade</span>
          <div className="flex gap-1.5">
            {NIVEIS.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => alternar(niveis, n.id, setNiveis)}
                className={`h-9 flex-1 rounded-lg border text-[12.5px] font-semibold ${
                  niveis.has(n.id) ? "border-questly-green bg-questly-green-light text-questly-green-dark" : "border-border"
                }`}
              >
                {n.rotulo}
              </button>
            ))}
          </div>
          <p className="mt-1 text-[11.5px] text-muted-foreground">Nenhuma marcada = todas.</p>
        </div>
        <div>
          <span className="mb-2 block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Questões</span>
          <div className="flex gap-1.5">
            {QTDS_LISTA.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setQtd(q)}
                className={`tnum h-9 flex-1 rounded-lg border text-[12.5px] font-semibold ${
                  qtd === q ? "border-questly-green bg-questly-green-light text-questly-green-dark" : "border-border"
                }`}
              >
                {q}
              </button>
            ))}
            <input
              type="number"
              min={1}
              max={MAX_QUESTOES_LISTA}
              value={qtd}
              onChange={(e) => setQtd(Math.max(1, Math.min(MAX_QUESTOES_LISTA, Number(e.target.value) || 1)))}
              aria-label="Quantidade de questões"
              className="tnum h-9 w-16 rounded-lg border border-border bg-background px-2 text-center text-[12.5px]"
            />
          </div>
          {selecionados.size > 0 && (
            <p className="mt-1 text-[11.5px] text-muted-foreground">{disponiveis} questões nesses assuntos (todas as dificuldades).</p>
          )}
        </div>
      </div>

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

      {erro && <p className="text-[13px] text-questly-red-dark">{erro}</p>}
      <button
        type="button"
        onClick={publicar}
        disabled={salvando || selecionados.size === 0 || titulo.trim().length < 2}
        className="h-11 rounded-xl bg-questly-green text-[14px] font-semibold text-white disabled:opacity-50"
      >
        {salvando ? "Publicando…" : "Publicar lista na turma"}
      </button>
    </div>
  );
}
