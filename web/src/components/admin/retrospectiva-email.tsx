"use client";

import { useState } from "react";
import Link from "next/link";
import { BarChart3, Eye, Loader2, RefreshCw, Send, Sparkles, TriangleAlert, X } from "lucide-react";
import {
  enviarLoteRetrospectivaAction,
  enviarTesteRetrospectivaAction,
  previaRetrospectivaAction,
  resumoRetrospectivaAction,
} from "@/lib/admin/actions-retrospectiva";
import { limparFalhasCampanhaAction } from "@/lib/admin/actions-campanha";
import type { ResumoCampanha } from "@/lib/email/campanha";
import { AdminTabs } from "@/components/admin/admin-tabs";
import { EmailsSubTabs } from "@/components/admin/emails-subtabs";

// Disparo da Retrospectiva. Diferente da campanha livre, aqui NÃO há texto
// pra editar: cada aluno recebe um e-mail calculado do próprio histórico. O
// que o admin confere é a prévia — da conta dele, e da versão curta de quem
// quase não estudou — antes de soltar pra base.

type Variante = "auto" | "curta";

function Numero({ rotulo, valor }: { rotulo: string; valor: string | number }) {
  return (
    <div className="rounded-xl border border-border bg-card px-3 py-2.5">
      <div className="tnum font-heading text-[19px] font-semibold leading-none">{valor}</div>
      <div className="mt-1 text-[11.5px] text-muted-foreground">{rotulo}</div>
    </div>
  );
}

const botaoSecundario =
  "inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-[12.5px] font-semibold transition-all hover:bg-muted active:scale-[0.98] disabled:opacity-60";

export function RetrospectivaEmail({
  periodos,
  previaInicial,
  assuntoInicial,
  erroBase,
  emailAdmin,
}: {
  periodos: { valor: string; rotulo: string }[];
  previaInicial: string;
  assuntoInicial: string;
  erroBase: string | null;
  emailAdmin: string;
}) {
  const [periodo, setPeriodo] = useState(periodos[0]?.valor ?? "");
  const [variante, setVariante] = useState<Variante>("auto");
  const [previa, setPrevia] = useState(previaInicial);
  const [assunto, setAssunto] = useState(assuntoInicial);
  const [emailTeste, setEmailTeste] = useState(emailAdmin);
  const [incluirNaoConfirmados, setIncluirNaoConfirmados] = useState(false);
  const [resumo, setResumo] = useState<ResumoCampanha | null>(null);
  const [campanha, setCampanha] = useState<string | null>(null);

  const [ocupado, setOcupado] = useState<string | null>(null);
  const [aviso, setAviso] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);
  const [progresso, setProgresso] = useState<{ enviados: number; falhas: number } | null>(null);

  const rotuloPeriodo = periodos.find((p) => p.valor === periodo)?.rotulo ?? periodo;

  /** Mesmo guarda-chuva de campanha-email.tsx: action que rejeita não pode deixar o botão girando. */
  async function chamar<T>(fn: () => Promise<T | { error: string }>): Promise<T | null> {
    try {
      const res = await fn();
      if (res && typeof res === "object" && "error" in res) {
        setAviso({ tipo: "erro", texto: (res as { error: string }).error });
        return null;
      }
      return res as T;
    } catch (e) {
      setAviso({
        tipo: "erro",
        texto: `A chamada ao servidor falhou (${e instanceof Error ? e.message : String(e)}). Se foi durante o envio, clique em "Conferir a base" pra ver onde parou.`,
      });
      return null;
    }
  }

  async function carregarPrevia(p: string, v: Variante) {
    setOcupado("previa");
    const res = await chamar(() => previaRetrospectivaAction(p, v));
    setOcupado(null);
    if (res) {
      setPrevia(res.html);
      setAssunto(res.assunto);
    }
  }

  function trocarPeriodo(p: string) {
    setPeriodo(p);
    setResumo(null);
    setProgresso(null);
    void carregarPrevia(p, variante);
  }

  function trocarVariante(v: Variante) {
    setVariante(v);
    void carregarPrevia(periodo, v);
  }

  async function buscarResumo(): Promise<ResumoCampanha | null> {
    const res = await chamar(() => resumoRetrospectivaAction(periodo, incluirNaoConfirmados));
    if (!res) return null;
    setResumo(res.resumo);
    setCampanha(res.campanha);
    return res.resumo;
  }

  async function conferir() {
    setOcupado("resumo");
    const r = await buscarResumo();
    setOcupado(null);
    if (r) setAviso(null);
  }

  async function enviarTeste() {
    setOcupado("teste");
    const res = await chamar(() => enviarTesteRetrospectivaAction(emailTeste, periodo, variante));
    setOcupado(null);
    if (res) {
      setAviso({
        tipo: "ok",
        texto: `Teste enviado para ${emailTeste}. Procure também em Promoções e Spam. O teste não entra na contagem de quem abriu.`,
      });
    }
  }

  async function dispararTudo() {
    setOcupado("disparo");
    setAviso(null);
    const atual = resumo ?? (await buscarResumo());
    if (!atual) {
      setOcupado(null);
      return;
    }
    if (atual.restantes === 0) {
      setOcupado(null);
      setAviso({
        tipo: "erro",
        texto:
          atual.falhas > 0
            ? `Todos já receberam a retrospectiva ${rotuloPeriodo}. Restam ${atual.falhas} falha(s) — use "Tentar as falhas de novo".`
            : `Todos os alunos elegíveis já receberam a retrospectiva ${rotuloPeriodo} (${atual.enviados}).`,
      });
      return;
    }
    if (
      !confirm(
        `Enviar a Retrospectiva ${rotuloPeriodo} para ${atual.restantes} aluno(s)?\n\nCada um recebe a própria. Isso não tem desfazer — mande um teste pra você antes.`,
      )
    ) {
      setOcupado(null);
      return;
    }

    setProgresso({ enviados: 0, falhas: 0 });
    for (let volta = 0; volta < 60; volta++) {
      const res = await chamar(() => enviarLoteRetrospectivaAction({ periodo, incluirNaoConfirmados, limite: 25 }));
      if (!res) break;
      const r = res.resultado;
      setProgresso((prev) => ({ enviados: (prev?.enviados ?? 0) + r.enviados, falhas: (prev?.falhas ?? 0) + r.falhas }));
      if (r.erros.length > 0) setAviso({ tipo: "erro", texto: `Falhas neste lote — ${r.erros.join(" · ")}` });
      if (r.bloqueio === "saldo") {
        setAviso({
          tipo: "erro",
          texto: `Parei: o saldo da Brevo hoje (${r.creditos ?? "?"}) chegou na reserva de 60 guardada pra confirmação de cadastro. Continue amanhã — quem já recebeu não recebe de novo.`,
        });
        break;
      }
      if (r.bloqueio === "fila-vazia" || r.restantes <= 0) break;
    }
    await buscarResumo();
    setOcupado(null);
  }

  async function limparFalhas() {
    if (!campanha) return;
    setOcupado("falhas");
    const res = await chamar(() => limparFalhasCampanhaAction(campanha));
    setOcupado(null);
    if (!res) return;
    setAviso({ tipo: "ok", texto: `${res.removidas} falha(s) devolvida(s) para a fila.` });
    await buscarResumo();
  }

  return (
    <div className="casca py-7 lg:py-9">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-questly-purple/12 text-questly-purple">
            <Sparkles size={20} strokeWidth={1.9} />
          </span>
          <div>
            <h1 className="font-heading text-[22px] font-semibold tracking-tight">Retrospectiva por e-mail</h1>
            <p className="text-[13px] text-muted-foreground">
              Cada aluno recebe o próprio “Wrapped” do semestre, calculado do histórico dele.
            </p>
          </div>
        </div>
        <AdminTabs />
      </div>

      <EmailsSubTabs />

      {erroBase && (
        <div className="mb-5 flex items-start gap-2 rounded-xl border border-questly-red/30 bg-questly-red/8 px-4 py-3 text-[13px] text-questly-red-dark">
          <TriangleAlert size={16} strokeWidth={2} className="mt-0.5 shrink-0" />
          <span>{erroBase}</span>
        </div>
      )}

      {aviso && (
        <div
          className={`mb-5 flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-[13px] ${
            aviso.tipo === "ok"
              ? "border-questly-green/30 bg-questly-green-light text-questly-green-dark"
              : "border-questly-red/30 bg-questly-red/8 text-questly-red-dark"
          }`}
        >
          <span className="leading-relaxed">{aviso.texto}</span>
          <button type="button" onClick={() => setAviso(null)} aria-label="Fechar aviso">
            <X size={15} strokeWidth={2.2} />
          </button>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)]">
        <div className="flex flex-col gap-5">
          <section className="surface flex flex-col gap-3.5 p-4">
            <h2 className="font-heading text-[15px] font-semibold">O que sai</h2>

            <div>
              <span className="mb-1 block text-[12px] font-semibold text-muted-foreground">Semestre</span>
              <div className="flex flex-wrap gap-1.5">
                {periodos.map((p) => (
                  <button
                    key={p.valor}
                    type="button"
                    onClick={() => trocarPeriodo(p.valor)}
                    disabled={ocupado !== null}
                    className={`rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors disabled:opacity-60 ${
                      periodo === p.valor
                        ? "border-questly-purple/40 bg-questly-purple/12 text-questly-purple"
                        : "border-border bg-card text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    {p.rotulo}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="mb-1 block text-[12px] font-semibold text-muted-foreground">Prévia</span>
              <div className="inline-flex rounded-lg border border-border bg-muted/50 p-0.5">
                {(
                  [
                    ["auto", "A minha retrospectiva"],
                    ["curta", "Quem quase não estudou"],
                  ] as const
                ).map(([v, rotulo]) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => trocarVariante(v)}
                    disabled={ocupado !== null}
                    className={`rounded-md px-3 py-1.5 text-[12.5px] font-semibold transition-colors disabled:opacity-60 ${
                      variante === v ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
                    }`}
                  >
                    {rotulo}
                  </button>
                ))}
              </div>
            </div>

            <p className="rounded-lg border border-border bg-muted/40 px-3 py-2.5 text-[12.5px] leading-relaxed">
              <span className="font-semibold">Assunto:</span> {assunto || "—"}
            </p>

            <ul className="flex list-disc flex-col gap-1 pl-5 text-[12.5px] leading-relaxed text-muted-foreground">
              <li>Quem resolveu 10+ questões no semestre recebe a versão completa (questões, tempo, dias, matérias, horário e perfil).</li>
              <li>Quem resolveu menos recebe a versão curta, sem número inventado, convidando pro próximo semestre.</li>
              <li>Acerto não vai no e-mail — fica dentro do app, que é privado. É também o motivo pra clicar.</li>
              <li>Quem pediu pra não receber e-mails fica de fora. Cada aluno recebe uma vez por semestre.</li>
            </ul>
          </section>

          <section className="surface flex flex-col gap-3.5 p-4">
            <h2 className="font-heading text-[15px] font-semibold">Disparo</h2>

            <label className="flex items-start gap-2 rounded-lg border border-border bg-card px-3 py-2.5">
              <input
                type="checkbox"
                checked={incluirNaoConfirmados}
                onChange={(e) => {
                  setIncluirNaoConfirmados(e.target.checked);
                  setResumo(null);
                }}
                className="mt-0.5 h-4 w-4 accent-questly-purple"
              />
              <span className="text-[12.5px] leading-snug">
                Incluir contas não confirmadas
                <span className="mt-0.5 block text-[11.5px] text-muted-foreground">
                  Elas não conseguem entrar sem confirmar o e-mail — o botão não resolve nada pra elas.
                </span>
              </span>
            </label>

            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={conferir} disabled={ocupado !== null} className={botaoSecundario}>
                {ocupado === "resumo" ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} strokeWidth={2.2} />}
                Conferir a base
              </button>
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <input
                  type="email"
                  value={emailTeste}
                  onChange={(e) => setEmailTeste(e.target.value)}
                  placeholder="seu@email.com"
                  className="min-w-0 flex-1 rounded-lg border border-border bg-card px-3 py-2 text-[12.5px] outline-none focus:border-questly-purple/60"
                />
                <button type="button" onClick={enviarTeste} disabled={ocupado !== null} className={`${botaoSecundario} shrink-0`}>
                  {ocupado === "teste" ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} strokeWidth={2.2} />}
                  Enviar teste
                </button>
              </div>
            </div>

            {resumo && (
              <>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <Numero rotulo="contas" valor={resumo.contas} />
                  <Numero rotulo="já receberam" valor={resumo.enviados} />
                  <Numero rotulo="faltam" valor={resumo.restantes} />
                  <Numero rotulo="saldo Brevo hoje" valor={resumo.creditos ?? "—"} />
                </div>
                <p className="text-[11.5px] leading-relaxed text-muted-foreground">
                  {resumo.naoConfirmadas} conta(s) sem confirmar · {resumo.optOut} pediram pra não receber · {resumo.falhas} falha(s) ·{" "}
                  {resumo.emCurso} em curso. O envio para sozinho quando o saldo do dia chega em 60 — o resto sai no dia seguinte, sem repetir ninguém.
                </p>
              </>
            )}

            {progresso && (
              <div className="rounded-lg border border-border bg-muted/40 px-3 py-2.5 text-[12.5px]">
                <span className="tnum font-semibold">{progresso.enviados}</span> enviado(s)
                {progresso.falhas > 0 && (
                  <>
                    {" · "}
                    <span className="tnum font-semibold text-questly-red-dark">{progresso.falhas}</span> falha(s)
                  </>
                )}
                {ocupado === "disparo" && " · enviando…"}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={dispararTudo}
                disabled={ocupado !== null}
                className="inline-flex items-center gap-1.5 rounded-lg bg-questly-purple px-3.5 py-2 text-[12.5px] font-semibold text-white shadow-sm transition-all hover:brightness-105 active:scale-[0.98] disabled:opacity-50"
              >
                {ocupado === "disparo" ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} strokeWidth={2.2} />}
                Enviar a retrospectiva {rotuloPeriodo} pra quem falta
              </button>
              {(resumo?.falhas ?? 0) > 0 && (
                <button type="button" onClick={limparFalhas} disabled={ocupado !== null} className={botaoSecundario}>
                  {ocupado === "falhas" ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} strokeWidth={2.2} />}
                  Tentar as falhas de novo
                </button>
              )}
              <Link href="/admin/emails/acompanhamento" className={botaoSecundario}>
                <BarChart3 size={14} strokeWidth={2.2} />
                Ver quem abriu
              </Link>
            </div>
          </section>
        </div>

        <section className="surface flex flex-col gap-3 p-4 lg:sticky lg:top-6 lg:self-start">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-[15px] font-semibold">Prévia</h2>
            <span className="inline-flex items-center gap-1 text-[11.5px] text-muted-foreground">
              {ocupado === "previa" ? <Loader2 size={12} className="animate-spin" /> : <Eye size={12} />}
              HTML idêntico ao que sai
            </span>
          </div>
          <iframe
            title="Prévia do e-mail da retrospectiva"
            srcDoc={previa}
            sandbox=""
            className="h-[720px] w-full rounded-xl border border-border bg-[#0f0f14]"
          />
        </section>
      </div>
    </div>
  );
}
