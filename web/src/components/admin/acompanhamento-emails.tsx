"use client";

import { useState, type ReactNode } from "react";
import { BarChart3, Info, Loader2, MailOpen, MousePointerClick, RefreshCw, Send, Sparkles, TriangleAlert } from "lucide-react";
import { estatisticasCampanhaAction } from "@/lib/admin/actions-retrospectiva";
import type { EstatisticasCampanha } from "@/lib/email/campanha";
import { AdminTabs } from "@/components/admin/admin-tabs";
import { EmailsSubTabs } from "@/components/admin/emails-subtabs";

// "Eles estão recebendo? Estão ligando?" — a tela que responde isso por
// campanha. Três sinais, do mais fraco pro mais forte, e a tela diz qual é
// qual: abertura por pixel mente nos dois sentidos (Apple Mail abre sozinho,
// Gmail/Outlook podem bloquear imagem), então o número que vale é clique e,
// melhor ainda, ter chegado logado na página.

function pct(parte: number, total: number): string {
  if (!total) return "—";
  return `${Math.round((parte / total) * 100)}%`;
}

function quando(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}

function Kpi({
  icone,
  rotulo,
  valor,
  taxa,
  nota,
  destaque,
}: {
  icone: ReactNode;
  rotulo: string;
  valor: number;
  taxa?: string;
  nota: string;
  destaque?: boolean;
}) {
  return (
    <div className={`rounded-2xl border p-4 ${destaque ? "border-questly-purple/40 bg-questly-purple/8" : "border-border bg-card"}`}>
      <div className="flex items-center gap-2 text-[12px] font-semibold text-muted-foreground">
        {icone}
        {rotulo}
      </div>
      <div className="mt-2 flex items-baseline gap-2">
        <span className="tnum font-heading text-[30px] font-semibold leading-none">{valor}</span>
        {taxa && <span className="tnum text-[14px] font-semibold text-questly-purple">{taxa}</span>}
      </div>
      <p className="mt-1.5 text-[11.5px] leading-snug text-muted-foreground">{nota}</p>
    </div>
  );
}

function Funil({ e }: { e: EstatisticasCampanha }) {
  const etapas = [
    { rotulo: "Receberam", n: e.enviados },
    { rotulo: "Abriram", n: e.abertos },
    { rotulo: "Clicaram", n: e.clicados },
    { rotulo: "Viram a página", n: e.vistos },
  ];
  const max = Math.max(1, e.enviados);
  return (
    <div className="flex flex-col gap-2">
      {etapas.map((et) => (
        <div key={et.rotulo} className="grid grid-cols-[110px_minmax(0,1fr)_64px] items-center gap-3 text-[12.5px]">
          <span className="font-semibold text-muted-foreground">{et.rotulo}</span>
          <div className="h-3 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-questly-purple" style={{ width: `${(et.n / max) * 100}%` }} />
          </div>
          <span className="tnum text-right font-semibold">
            {et.n} <span className="font-normal text-muted-foreground">{pct(et.n, e.enviados)}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

export function AcompanhamentoEmails({
  campanhas,
  inicial,
}: {
  campanhas: { campanha: string; envios: number; ultimo: string }[];
  inicial: EstatisticasCampanha | null;
}) {
  const [est, setEst] = useState<EstatisticasCampanha | null>(inicial);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function abrir(campanha: string) {
    setCarregando(true);
    setErro(null);
    try {
      const res = await estatisticasCampanhaAction(campanha);
      if ("error" in res) setErro(res.error);
      else setEst(res.estatisticas);
    } catch (e) {
      setErro(e instanceof Error ? e.message : String(e));
    } finally {
      setCarregando(false);
    }
  }

  const ehRetro = est?.campanha.startsWith("retrospectiva-") ?? false;

  return (
    <div className="casca py-7 lg:py-9">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-questly-purple/12 text-questly-purple">
            <BarChart3 size={20} strokeWidth={1.9} />
          </span>
          <div>
            <h1 className="font-heading text-[22px] font-semibold tracking-tight">Quem abriu</h1>
            <p className="text-[13px] text-muted-foreground">Recebeu, abriu, clicou e chegou no app — por campanha.</p>
          </div>
        </div>
        <AdminTabs />
      </div>

      <EmailsSubTabs />

      {campanhas.length === 0 ? (
        <div className="surface p-6 text-[13.5px] text-muted-foreground">Nenhuma campanha disparada ainda.</div>
      ) : (
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-1.5">
            {campanhas.map((c) => (
              <button
                key={c.campanha}
                type="button"
                onClick={() => abrir(c.campanha)}
                disabled={carregando}
                className={`rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors disabled:opacity-60 ${
                  est?.campanha === c.campanha
                    ? "border-questly-purple/40 bg-questly-purple/12 text-questly-purple"
                    : "border-border bg-card text-muted-foreground hover:bg-muted"
                }`}
              >
                {c.campanha} <span className="tnum font-normal opacity-70">· {c.envios}</span>
              </button>
            ))}
            {est && (
              <button
                type="button"
                onClick={() => abrir(est.campanha)}
                disabled={carregando}
                className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-[12.5px] font-semibold hover:bg-muted disabled:opacity-60"
              >
                {carregando ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} strokeWidth={2.2} />}
                Atualizar
              </button>
            )}
          </div>

          {erro && (
            <div className="flex items-start gap-2 rounded-xl border border-questly-red/30 bg-questly-red/8 px-4 py-3 text-[13px] text-questly-red-dark">
              <TriangleAlert size={16} className="mt-0.5 shrink-0" />
              {erro}
            </div>
          )}

          {est && !est.rastreio && (
            <div className="flex items-start gap-2 rounded-xl border border-questly-orange/40 bg-questly-orange/10 px-4 py-3 text-[13px]">
              <TriangleAlert size={16} className="mt-0.5 shrink-0 text-questly-orange-dark" />
              <span>
                O rastreio ainda não está ligado no banco. Rode <code className="font-mono text-[12px]">supabase_email_rastreio.sql</code> no SQL
                Editor do Supabase — sem ele dá pra ver quem recebeu, mas não quem abriu. E-mails enviados antes disso não têm como ser
                rastreados.
              </span>
            </div>
          )}

          {est && (
            <>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <Kpi
                  icone={<Send size={14} />}
                  rotulo="Receberam"
                  valor={est.enviados}
                  nota={est.falhas ? `${est.falhas} falha(s) de envio` : "Entregues ao provedor sem erro"}
                />
                <Kpi
                  icone={<MailOpen size={14} />}
                  rotulo="Abriram"
                  valor={est.abertos}
                  taxa={pct(est.abertos, est.enviados)}
                  nota="Estimativa: o iPhone conta abertura sozinho e alguns apps bloqueiam a imagem"
                />
                <Kpi
                  icone={<MousePointerClick size={14} />}
                  rotulo="Clicaram"
                  valor={est.clicados}
                  taxa={pct(est.clicados, est.enviados)}
                  nota="Sinal confiável: foi gente, não robô"
                />
                <Kpi
                  icone={<Sparkles size={14} />}
                  rotulo={ehRetro ? "Viram a retrospectiva" : "Chegaram no app"}
                  valor={est.vistos}
                  taxa={pct(est.vistos, est.enviados)}
                  nota={ehRetro ? "Abriram a /retrospectiva logados (pelo e-mail ou não)" : "Só a retrospectiva grava este sinal hoje"}
                  destaque
                />
              </div>

              <section className="surface p-4">
                <h2 className="mb-3 font-heading text-[15px] font-semibold">Funil</h2>
                <Funil e={est} />
                <p className="mt-3 flex items-start gap-1.5 text-[11.5px] leading-relaxed text-muted-foreground">
                  <Info size={13} className="mt-0.5 shrink-0" />
                  Numa campanha para estudante, 20–40% de abertura e 2–8% de clique já é um resultado bom. Se “Receberam” está alto e
                  “Abriram” perto de zero, o e-mail provavelmente está caindo em Promoções ou Spam.
                </p>
              </section>

              <section className="surface overflow-hidden">
                <div className="flex items-center justify-between border-b border-border px-4 py-3">
                  <h2 className="font-heading text-[15px] font-semibold">Quem interagiu</h2>
                  <span className="text-[12px] text-muted-foreground">{est.semSinal} ainda sem sinal nenhum</span>
                </div>
                {est.linhas.length === 0 ? (
                  <p className="px-4 py-6 text-[13px] text-muted-foreground">Ninguém abriu ainda — e-mail costuma levar algumas horas pra render.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[12.5px]">
                      <thead className="bg-muted/50 text-[11.5px] text-muted-foreground">
                        <tr>
                          <th className="px-4 py-2 font-semibold">Aluno</th>
                          <th className="px-3 py-2 font-semibold">Abriu</th>
                          <th className="px-3 py-2 font-semibold">Clicou</th>
                          <th className="px-3 py-2 font-semibold">{ehRetro ? "Viu a retrospectiva" : "Chegou no app"}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {est.linhas.map((l) => (
                          <tr key={l.email} className="border-t border-border">
                            <td className="max-w-[260px] truncate px-4 py-2 font-medium">{l.email}</td>
                            <td className="tnum whitespace-nowrap px-3 py-2">
                              {quando(l.abertoEm)}
                              {l.aberturas > 1 && <span className="text-muted-foreground"> · {l.aberturas}×</span>}
                            </td>
                            <td className="tnum whitespace-nowrap px-3 py-2">
                              {quando(l.clicadoEm)}
                              {l.cliques > 1 && <span className="text-muted-foreground"> · {l.cliques}×</span>}
                            </td>
                            <td className="tnum whitespace-nowrap px-3 py-2">
                              {l.vistoEm ? <span className="font-semibold text-questly-green-dark">{quando(l.vistoEm)}</span> : "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      )}
    </div>
  );
}
