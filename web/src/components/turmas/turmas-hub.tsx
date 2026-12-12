"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, GraduationCap, KeyRound, ListChecks, Plus, ShieldCheck, Users } from "lucide-react";
import { Select } from "@/components/ui/select";
import { criarTurmaAction, entrarTurmaAction } from "@/lib/turmas/actions";
import type { TurmaResumo } from "@/lib/turmas/tipos";

export function TurmasHub({ turmas, materias }: { turmas: TurmaResumo[]; materias: { id: string; nome: string }[] }) {
  const router = useRouter();
  const [criando, setCriando] = useState(false);
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [materiaId, setMateriaId] = useState("");
  const [codigo, setCodigo] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [erroCodigo, setErroCodigo] = useState<string | null>(null);
  const [pendente, iniciar] = useTransition();

  const comoMonitor = turmas.filter((t) => t.souMonitor);
  const comoAluno = turmas.filter((t) => !t.souMonitor);

  function criar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    iniciar(async () => {
      const r = await criarTurmaAction({ nome, descricao, materiaId: materiaId || null });
      if (r.ok && r.id) router.push(`/turmas/${r.id}`);
      else if (!r.ok) setErro(r.erro);
    });
  }

  function entrar(e: React.FormEvent) {
    e.preventDefault();
    setErroCodigo(null);
    iniciar(async () => {
      const r = await entrarTurmaAction(codigo);
      if (r.ok && r.id) router.push(`/turmas/${r.id}`);
      else if (!r.ok) setErroCodigo(r.erro);
    });
  }

  return (
    <div className="casca-media flex flex-col gap-6 py-6 lg:py-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-[22px] font-semibold tracking-tight">Turmas</h1>
          <p className="mt-0.5 max-w-[640px] text-sm leading-relaxed text-muted-foreground">
            Monitores montam listas com as questões do Expectrum, publicam avisos e acompanham a turma. Alunos entram pelo
            link ou código do monitor.
          </p>
        </div>
        {!criando && (
          <button
            type="button"
            onClick={() => setCriando(true)}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-questly-green px-4 text-[13.5px] font-semibold text-white shadow-sm hover:brightness-110"
          >
            <Plus size={16} /> Criar turma
          </button>
        )}
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-6">
          {criando && (
            <form onSubmit={criar} className="surface flex flex-col gap-4 rounded-2xl p-5">
              <p className="flex items-center gap-2 text-[15px] font-semibold">
                <ShieldCheck size={17} className="text-questly-green-dark" /> Nova turma — você será o monitor
              </p>
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Nome</span>
                <input
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  maxLength={80}
                  placeholder="Ex.: Monitoria Cálculo I — Turma A"
                  className="h-10 rounded-xl border border-border bg-background px-3 text-[14px] outline-none focus:border-questly-green/60"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Disciplina (opcional)</span>
                <Select
                  value={materiaId}
                  onValueChange={setMateriaId}
                  placeholder="Escolha a disciplina"
                  opcoes={[{ value: "", label: "Várias disciplinas" }, ...materias.map((m) => ({ value: m.id, label: m.nome }))]}
                  aria-label="Disciplina da turma"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Descrição (opcional)</span>
                <textarea
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  maxLength={600}
                  rows={3}
                  placeholder="Horário da monitoria, combinados, o que for útil pros alunos."
                  className="rounded-xl border border-border bg-background px-3 py-2 text-[14px] outline-none focus:border-questly-green/60"
                />
              </label>
              {erro && <p className="text-[13px] text-questly-red-dark">{erro}</p>}
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={pendente || nome.trim().length < 2}
                  className="h-10 rounded-xl bg-questly-green px-5 text-[13.5px] font-semibold text-white disabled:opacity-50"
                >
                  {pendente ? "Criando…" : "Criar turma"}
                </button>
                <button type="button" onClick={() => setCriando(false)} className="h-10 rounded-xl px-4 text-[13.5px] font-semibold text-muted-foreground">
                  Cancelar
                </button>
              </div>
            </form>
          )}

          <Secao titulo="Turmas que você monitora" turmas={comoMonitor} vazio="Você ainda não monitora nenhuma turma." />
          <Secao titulo="Turmas em que você estuda" turmas={comoAluno} vazio="Você ainda não entrou em nenhuma turma." />
        </div>

        <aside className="flex flex-col gap-4">
          <form onSubmit={entrar} className="surface flex flex-col gap-3 rounded-2xl p-5">
            <p className="flex items-center gap-2 text-[15px] font-semibold">
              <KeyRound size={16} /> Entrar com código
            </p>
            <p className="text-[13px] text-muted-foreground">O monitor te passa um código de 7 letras ou um link.</p>
            <input
              value={codigo}
              onChange={(e) => setCodigo(e.target.value.toUpperCase())}
              maxLength={12}
              placeholder="ABC1234"
              aria-label="Código da turma"
              className="tnum h-11 rounded-xl border border-border bg-background px-3 text-center text-[17px] font-semibold tracking-[0.2em] outline-none focus:border-questly-green/60"
            />
            {erroCodigo && <p className="text-[13px] text-questly-red-dark">{erroCodigo}</p>}
            <button
              type="submit"
              disabled={pendente || codigo.trim().length < 6}
              className="h-10 rounded-xl border border-border text-[13.5px] font-semibold hover:border-questly-green/50 disabled:opacity-50"
            >
              Entrar na turma
            </button>
          </form>
          <div className="rounded-2xl border border-dashed border-border p-5 text-[13px] leading-relaxed text-muted-foreground">
            <p className="font-semibold text-foreground">É monitor?</p>
            Crie a turma, mande o link no grupo e publique listas com as questões do banco. Dá pra baixar a lista em PDF,
            acompanhar quem resolveu e, no Pro, pedir pra IA montar a lista a partir de uma frase.
          </div>
        </aside>
      </div>
    </div>
  );
}

function Secao({ titulo, turmas, vazio }: { titulo: string; turmas: TurmaResumo[]; vazio: string }) {
  return (
    <section>
      <h2 className="mb-3 text-[13px] font-semibold uppercase tracking-wide text-muted-foreground">{titulo}</h2>
      {turmas.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border px-5 py-6 text-[13.5px] text-muted-foreground">{vazio}</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {turmas.map((t) => (
            <Link key={t.id} href={`/turmas/${t.id}`} className="surface surface-interativa group flex flex-col gap-3 rounded-2xl p-5">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-questly-green/12 text-questly-green-dark">
                  <GraduationCap size={19} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-semibold">{t.nome}</p>
                  <p className="truncate text-[12.5px] text-muted-foreground">{t.materiaNome ?? "Várias disciplinas"}</p>
                </div>
                {t.novidades > 0 ? (
                  <span className="tnum shrink-0 rounded-full bg-questly-green px-2 py-0.5 text-[11px] font-bold text-white">
                    {t.novidades} {t.novidades === 1 ? "novidade" : "novidades"}
                  </span>
                ) : (
                  <ArrowRight size={16} className="mt-1 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                )}
              </div>
              <div className="flex gap-4 text-[12.5px] text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Users size={13} /> {t.membros} {t.membros === 1 ? "aluno" : "alunos"}
                </span>
                <span className="flex items-center gap-1">
                  <ListChecks size={13} /> {t.listas} {t.listas === 1 ? "lista" : "listas"}
                </span>
                {t.souMonitor && <span className="ml-auto font-semibold text-questly-green-dark">Monitor</span>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
