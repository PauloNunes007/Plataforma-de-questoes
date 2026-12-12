"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { AlertTriangle, ArrowRight, Check, FileText, Loader2, Lock } from "lucide-react";
import { NotaAnel } from "@/components/discursivas/nota-anel";
import { montarProvaAction } from "@/lib/discursivas/provas-actions";
import type { DadosMontadorProva } from "@/lib/discursivas/provas-data";
import { PROVA_QTD_MAX, PROVA_QTD_PADRAO, formatarNota } from "@/lib/discursivas/tipos";

const QTDS = [3, 4, 5, 6] as const;

export function MontadorProvaDiscursiva({ dados }: { dados: DadosMontadorProva }) {
  const router = useRouter();
  const [materiaId, setMateriaId] = useState<string | null>(dados.materias[0]?.id ?? null);
  const [topicos, setTopicos] = useState<Set<string>>(new Set());
  const [qtd, setQtd] = useState<number>(PROVA_QTD_PADRAO);
  const [erro, setErro] = useState<string | null>(null);
  const [montando, iniciar] = useTransition();

  const materia = dados.materias.find((m) => m.id === materiaId) ?? null;
  const disponiveis = materia
    ? topicos.size > 0
      ? materia.topicos.filter((t) => topicos.has(t.id)).reduce((s, t) => s + t.total, 0)
      : materia.total
    : 0;
  const qtdEfetiva = Math.min(qtd, disponiveis, PROVA_QTD_MAX);
  const bloqueado = dados.limite.restantesSemana === 0;

  function escolherMateria(id: string) {
    setMateriaId(id);
    setTopicos(new Set());
    setErro(null);
  }

  function alternarTopico(id: string) {
    setTopicos((atual) => {
      const novo = new Set(atual);
      if (novo.has(id)) novo.delete(id);
      else novo.add(id);
      return novo;
    });
  }

  function montar() {
    if (!materia || qtdEfetiva < 1) return;
    setErro(null);
    iniciar(async () => {
      const r = await montarProvaAction({ materiaId: materia.id, topicoIds: Array.from(topicos), quantidade: qtdEfetiva });
      if (!r.ok) {
        setErro(r.erro);
        return;
      }
      router.push(`/discursivas/prova/${r.dados.id}`);
    });
  }

  if (!dados.disponivel) {
    return (
      <div className="surface p-6 text-center text-[13px] text-muted-foreground">
        A prova discursiva está sendo preparada. Volte em breve.
      </div>
    );
  }
  if (dados.materias.length === 0) {
    return (
      <div className="surface p-6 text-center text-[13px] text-muted-foreground">
        Ainda não há questões discursivas no banco.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-w-0 flex-col gap-5">
          {/* 1. Disciplina */}
          <section className="surface p-4 sm:p-5">
            <p className="font-heading text-[15.5px] font-semibold">1. Disciplina</p>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {dados.materias.map((m) => {
                const ativo = m.id === materiaId;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => escolherMateria(m.id)}
                    className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-colors ${
                      ativo
                        ? "border-questly-purple bg-questly-purple-light/60"
                        : "border-border bg-card hover:border-foreground/25"
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                        ativo ? "border-questly-purple-deep bg-questly-purple-deep text-white" : "border-border"
                      }`}
                    >
                      {ativo && <Check size={12} strokeWidth={3} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13.5px] font-semibold">{m.nome}</span>
                      <span className="text-[11.5px] text-muted-foreground">
                        {m.total} {m.total === 1 ? "questão" : "questões"}
                        {m.minha ? " · sua disciplina" : ""}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Assuntos */}
          {materia && (
            <section className="surface p-4 sm:p-5">
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-heading text-[15.5px] font-semibold">2. Assuntos</p>
                <button
                  type="button"
                  onClick={() => setTopicos(new Set())}
                  className="text-[12px] font-semibold text-muted-foreground hover:text-foreground"
                >
                  {topicos.size > 0 ? "Usar todos" : "Todos incluídos"}
                </button>
              </div>
              <p className="mt-0.5 text-[12px] text-muted-foreground">
                Sem marcar nada, a prova cobre a disciplina inteira. Marque para cair só o conteúdo da sua prova.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {materia.topicos.map((t) => {
                  const ativo = topicos.has(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => alternarTopico(t.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                        ativo
                          ? "border-questly-purple-deep bg-questly-purple-deep text-white"
                          : "border-border bg-card hover:border-foreground/25"
                      }`}
                    >
                      {t.nome}
                      <span className={ativo ? "text-white/70" : "text-muted-foreground"}>{t.total}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* 3. Tamanho */}
          <section className="surface p-4 sm:p-5">
            <p className="font-heading text-[15.5px] font-semibold">3. Quantas questões</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {QTDS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setQtd(n)}
                  disabled={n > disponiveis}
                  className={`h-10 min-w-12 rounded-xl border px-4 text-[14px] font-semibold tabular-nums transition-colors disabled:opacity-35 ${
                    qtd === n
                      ? "border-questly-purple-deep bg-questly-purple-deep text-white"
                      : "border-border bg-card hover:border-foreground/25"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
            {disponiveis < qtd && (
              <p className="mt-2 text-[12px] text-muted-foreground">
                Esse recorte tem {disponiveis} {disponiveis === 1 ? "questão" : "questões"} — a prova sai com {qtdEfetiva}.
              </p>
            )}
          </section>
        </div>

        {/* Resumo */}
        <aside className="lg:sticky lg:top-4 lg:self-start">
          <div className="overflow-hidden rounded-3xl text-white shadow-lg" style={{ background: "linear-gradient(160deg, #1f1546 0%, #3b2477 60%, #5b3fc4 100%)" }}>
            <div className="p-5">
              <FileText size={22} className="opacity-80" />
              <p className="mt-3 font-heading text-[19px] font-semibold leading-tight">{materia?.nome ?? "Escolha a disciplina"}</p>
              <p className="mt-1 text-[12.5px] text-white/75">
                {qtdEfetiva} {qtdEfetiva === 1 ? "questão sorteada" : "questões sorteadas"} ·{" "}
                {topicos.size > 0 ? `${topicos.size} assunto(s)` : "disciplina inteira"}
              </p>
              <ul className="mt-4 flex flex-col gap-1.5 text-[12px] text-white/80">
                <li>· Prioriza questões que você ainda não fez</li>
                <li>· Espalha a prova entre os assuntos</li>
                <li>· PDF pronto pra imprimir, com espaço pra resolver</li>
                <li>· Nota final de 0 a 10 (média das questões)</li>
                <li>
                  · {dados.limite.pro ? "Correção por IA a partir das fotos" : "Correção pelo gabarito (IA só no Pro)"}
                </li>
              </ul>
            </div>
            <div className="border-t border-white/15 p-4">
              {erro && (
                <p className="mb-3 flex items-start gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-[12px]">
                  <AlertTriangle size={14} className="mt-0.5 shrink-0" /> {erro}
                </p>
              )}
              {bloqueado ? (
                <Link
                  href="/pro"
                  className="flex h-11 items-center justify-center gap-2 rounded-xl bg-white text-[13.5px] font-semibold text-[#2b1d5c]"
                >
                  <Lock size={15} /> Prova da semana usada — ver o Pro
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={montar}
                  disabled={!materia || qtdEfetiva < 1 || montando}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-white text-[13.5px] font-semibold text-[#2b1d5c] transition-all enabled:hover:brightness-95 disabled:opacity-60"
                >
                  {montando ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={16} />}
                  {montando ? "Sorteando…" : "Montar prova"}
                </button>
              )}
              {!dados.limite.pro && (
                <p className="mt-2 text-center text-[11px] text-white/60">
                  Plano grátis: 1 prova por semana
                  {dados.limite.restantesSemana ? ` · ${dados.limite.restantesSemana} disponível` : ""}
                </p>
              )}
            </div>
          </div>
        </aside>
      </div>

      {dados.historico.length > 0 && (
        <section className="surface p-4 sm:p-5">
          <p className="font-heading text-[15.5px] font-semibold">Suas provas</p>
          <ul className="mt-3 grid gap-2 lg:grid-cols-2">
            {dados.historico.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/discursivas/prova/${p.id}`}
                  className="flex items-center gap-3 rounded-2xl border border-border px-3.5 py-2.5 transition-colors hover:border-foreground/25"
                >
                  {p.status === "corrigida" && p.nota != null ? (
                    <NotaAnel nota={p.nota} max={10} tamanho={38} espessura={4} />
                  ) : (
                    <span className="flex h-[38px] w-[38px] items-center justify-center rounded-full bg-questly-orange-light text-questly-orange-dark">
                      <FileText size={16} />
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-semibold">{p.materiaNome}</span>
                    <span className="text-[11.5px] text-muted-foreground">
                      {p.qtd} questões · {new Date(p.createdAt).toLocaleDateString("pt-BR")} ·{" "}
                      {p.status === "corrigida"
                        ? `nota ${formatarNota(p.nota ?? 0)}${p.modo === "ia" ? " (IA)" : ""}`
                        : "em andamento"}
                    </span>
                  </span>
                  <ArrowRight size={15} className="shrink-0 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
