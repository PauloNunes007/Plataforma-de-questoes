"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarClock,
  Check,
  ChevronLeft,
  Copy,
  FileDown,
  Megaphone,
  Play,
  Plus,
  RefreshCw,
  Settings,
  Trash2,
  UserMinus,
  UserPlus,
  Users,
  ListChecks,
  ShieldCheck,
} from "lucide-react";
import {
  adicionarAlunoTurmaAction,
  atualizarTurmaAction,
  definirPapelMembroAction,
  excluirAvisoTurmaAction,
  excluirListaTurmaAction,
  excluirTurmaAction,
  novoCodigoTurmaAction,
  publicarAvisoTurmaAction,
  removerMembroTurmaAction,
  resolverListaTurmaAction,
} from "@/lib/turmas/actions";
import { linkConviteTurma, type ListaTurma, type MembroTurma, type TurmaDetalhe } from "@/lib/turmas/tipos";
import { NovaListaTurma } from "./nova-lista-turma";

type Aba = "listas" | "mural" | "alunos" | "ajustes";

function dataCurta(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00` : iso);
  return d.toLocaleDateString("pt-BR", { day: "numeric", month: "short" });
}

export function TurmaView({
  turma,
  userId,
  materias,
  ehPro,
  iaDisponivel,
  baseUrl,
}: {
  turma: TurmaDetalhe;
  userId: string;
  materias: { id: string; nome: string }[];
  ehPro: boolean;
  iaDisponivel: boolean;
  baseUrl: string;
}) {
  const [aba, setAba] = useState<Aba>("listas");
  const alunos = turma.membros.filter((m) => m.papel === "aluno").length;

  const abas: { id: Aba; rotulo: string; icone: React.ReactNode }[] = [
    { id: "listas", rotulo: "Listas", icone: <ListChecks size={15} /> },
    { id: "mural", rotulo: "Mural", icone: <Megaphone size={15} /> },
    { id: "alunos", rotulo: `Alunos (${alunos})`, icone: <Users size={15} /> },
    ...(turma.souDono ? [{ id: "ajustes" as Aba, rotulo: "Ajustes", icone: <Settings size={15} /> }] : []),
  ];

  return (
    <div className="casca-media flex flex-col gap-5 py-6 lg:py-8">
      <Link href="/turmas" className="inline-flex w-fit items-center gap-0.5 text-[13px] font-medium text-muted-foreground hover:text-foreground">
        <ChevronLeft size={16} /> Turmas
      </Link>

      <header
        className="relative overflow-hidden rounded-3xl px-6 py-6 text-white"
        style={{ background: "linear-gradient(135deg,#062e22 0%,#0a855c 60%,#34d399 100%)" }}
      >
        <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-white/75">
          {turma.materiaNome ?? "Turma"} {turma.souMonitor && "· você é monitor"}
        </p>
        <h1 className="mt-1 text-[26px] font-semibold leading-tight tracking-tight">{turma.nome}</h1>
        {turma.descricao && <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-white/85">{turma.descricao}</p>}
        {turma.souMonitor && turma.codigo && <ConviteBox codigo={turma.codigo} baseUrl={baseUrl} turmaId={turma.id} podeTrocar={turma.souDono} />}
      </header>

      <div className="flex gap-1 overflow-x-auto rounded-xl bg-muted/60 p-1">
        {abas.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => setAba(a.id)}
            className={`flex h-9 shrink-0 flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-[13px] font-semibold transition-colors ${
              aba === a.id ? "bg-card shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {a.icone} {a.rotulo}
          </button>
        ))}
      </div>

      {aba === "listas" && (
        <AbaListas turma={turma} materias={materias} ehPro={ehPro} iaDisponivel={iaDisponivel} />
      )}
      {aba === "mural" && <AbaMural turma={turma} />}
      {aba === "alunos" && <AbaAlunos turma={turma} userId={userId} />}
      {aba === "ajustes" && turma.souDono && <AbaAjustes turma={turma} />}
    </div>
  );
}

function ConviteBox({ codigo: inicial, baseUrl, turmaId, podeTrocar }: { codigo: string; baseUrl: string; turmaId: string; podeTrocar: boolean }) {
  const [codigo, setCodigo] = useState(inicial);
  const [copiado, setCopiado] = useState(false);
  const [pendente, iniciar] = useTransition();
  const base = baseUrl || (typeof window !== "undefined" ? window.location.origin : "");
  const link = linkConviteTurma(codigo, base);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(`Entra na nossa turma no Expectrum: ${link}`);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1800);
    } catch {
      /* sem permissão de área de transferência */
    }
  }

  return (
    <div className="mt-5 flex flex-wrap items-center gap-2">
      <span className="tnum rounded-xl bg-white/15 px-3 py-2 text-[15px] font-semibold tracking-[0.18em]">{codigo}</span>
      <button type="button" onClick={copiar} className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-white px-3.5 text-[13px] font-semibold text-[#063d2b]">
        {copiado ? <Check size={15} /> : <Copy size={15} />} {copiado ? "Copiado" : "Copiar convite"}
      </button>
      <a
        href={`https://wa.me/?text=${encodeURIComponent(`Entra na nossa turma no Expectrum: ${link}`)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-10 items-center rounded-xl bg-white/15 px-3.5 text-[13px] font-semibold hover:bg-white/25"
      >
        WhatsApp
      </a>
      {podeTrocar && (
        <button
          type="button"
          disabled={pendente}
          title="Gera um código novo e invalida o antigo"
          onClick={() =>
            iniciar(async () => {
              if (!confirm("Gerar um código novo? O link antigo para de funcionar.")) return;
              const r = await novoCodigoTurmaAction(turmaId);
              if (r.ok) setCodigo(r.codigo);
            })
          }
          className="inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-[13px] font-semibold text-white/80 hover:bg-white/15"
        >
          <RefreshCw size={14} /> Novo código
        </button>
      )}
    </div>
  );
}

// ── Listas ─────────────────────────────────────────────────────────────────

function AbaListas({
  turma,
  materias,
  ehPro,
  iaDisponivel,
}: {
  turma: TurmaDetalhe;
  materias: { id: string; nome: string }[];
  ehPro: boolean;
  iaDisponivel: boolean;
}) {
  const [nova, setNova] = useState(false);
  return (
    <div className="flex flex-col gap-4">
      {turma.souMonitor &&
        (nova ? (
          <NovaListaTurma
            turmaId={turma.id}
            materiaInicial={turma.materiaId}
            materias={materias}
            ehPro={ehPro}
            iaDisponivel={iaDisponivel}
            onFechar={() => setNova(false)}
          />
        ) : (
          <button
            type="button"
            onClick={() => setNova(true)}
            className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-questly-green/50 py-4 text-[14px] font-semibold text-questly-green-dark hover:bg-questly-green/5"
          >
            <Plus size={16} /> Nova lista para a turma
          </button>
        ))}

      {turma.listas.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border px-5 py-8 text-center text-[13.5px] text-muted-foreground">
          {turma.souMonitor ? "Nenhuma lista ainda. Crie a primeira com as questões do banco." : "O monitor ainda não publicou listas."}
        </p>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {turma.listas.map((l) => (
            <CartaoLista key={l.id} lista={l} turma={turma} />
          ))}
        </div>
      )}
    </div>
  );
}

function CartaoLista({ lista: l, turma }: { lista: ListaTurma; turma: TurmaDetalhe }) {
  const router = useRouter();
  const [pendente, iniciar] = useTransition();
  const [erro, setErro] = useState<string | null>(null);
  const [verProgresso, setVerProgresso] = useState(false);
  const hoje = new Date().toLocaleDateString("sv-SE");
  const atrasada = l.prazo && l.prazo < hoje && !l.meu?.concluida;
  const nomes = new Map(turma.membros.map((m) => [m.userId, m.nome]));
  const alunos = turma.membros.filter((m) => m.papel === "aluno");
  const concluidos = l.progresso?.filter((p) => p.concluida).length ?? 0;

  function resolver() {
    setErro(null);
    iniciar(async () => {
      const r = await resolverListaTurmaAction(l.id);
      if (r.ok) router.push(`/questao?missao=${r.missaoId}`);
      else setErro(r.erro);
    });
  }

  return (
    <article className="surface flex flex-col gap-3 rounded-2xl p-5">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-[15.5px] font-semibold leading-snug">{l.titulo}</h3>
          {l.descricao && <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{l.descricao}</p>}
        </div>
        {turma.souMonitor && (
          <button
            type="button"
            aria-label="Apagar lista"
            onClick={() =>
              iniciar(async () => {
                if (!confirm(`Apagar a lista "${l.titulo}"? O progresso dos alunos nela deixa de aparecer aqui.`)) return;
                await excluirListaTurmaAction(turma.id, l.id);
                router.refresh();
              })
            }
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-questly-red-light hover:text-questly-red-dark"
          >
            <Trash2 size={15} />
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2 text-[12px]">
        <span className="rounded-full bg-muted px-2.5 py-1 font-semibold">{l.totalQuestoes} questões</span>
        {l.prazo && (
          <span
            className={`flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold ${
              atrasada ? "bg-questly-red-light text-questly-red-dark" : "bg-questly-blue-light text-questly-blue-dark"
            }`}
          >
            <CalendarClock size={12} /> até {dataCurta(l.prazo)}
          </span>
        )}
        <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">publicada {dataCurta(l.createdAt)}</span>
      </div>

      {l.meu && l.meu.respondidas > 0 && (
        <div>
          <div className="flex justify-between text-[12px] text-muted-foreground">
            <span>
              {l.meu.respondidas}/{l.totalQuestoes} respondidas · {l.meu.acertos} acertos
            </span>
            {l.meu.concluida && <span className="font-semibold text-questly-green-dark">Concluída</span>}
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-questly-green" style={{ width: `${Math.min(100, (l.meu.respondidas / Math.max(1, l.totalQuestoes)) * 100)}%` }} />
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={resolver}
          disabled={pendente}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-questly-green px-4 text-[13.5px] font-semibold text-white disabled:opacity-60"
        >
          <Play size={14} /> {l.meu?.concluida ? "Revisar" : l.meu && l.meu.respondidas > 0 ? "Continuar" : "Resolver"}
        </button>
        <Link
          href={`/imprimir/turma/${l.id}`}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border px-3.5 text-[13px] font-semibold hover:border-questly-green/50"
        >
          <FileDown size={15} /> PDF
        </Link>
        {turma.souMonitor && l.progresso && (
          <button
            type="button"
            onClick={() => setVerProgresso((v) => !v)}
            className="ml-auto inline-flex h-10 items-center rounded-xl px-3 text-[13px] font-semibold text-muted-foreground hover:text-foreground"
          >
            {l.progresso.length}/{alunos.length} abriram · {concluidos} concluíram
          </button>
        )}
      </div>
      {erro && <p className="text-[12.5px] text-questly-red-dark">{erro}</p>}

      {verProgresso && l.progresso && (
        <div className="overflow-hidden rounded-xl border border-border">
          {alunos.length === 0 ? (
            <p className="px-3 py-3 text-[12.5px] text-muted-foreground">Ninguém na turma ainda.</p>
          ) : (
            <table className="w-full text-[12.5px]">
              <thead className="bg-muted/60 text-left text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 font-semibold">Aluno</th>
                  <th className="px-3 py-2 text-right font-semibold">Respondidas</th>
                  <th className="px-3 py-2 text-right font-semibold">Acerto</th>
                </tr>
              </thead>
              <tbody>
                {alunos.map((a) => {
                  const p = l.progresso?.find((x) => x.userId === a.userId);
                  return (
                    <tr key={a.userId} className="border-t border-border">
                      <td className="px-3 py-2">{nomes.get(a.userId)}</td>
                      <td className="tnum px-3 py-2 text-right">
                        {p ? `${p.respondidas}/${l.totalQuestoes}` : <span className="text-muted-foreground">não abriu</span>}
                      </td>
                      <td className="tnum px-3 py-2 text-right">
                        {p && p.respondidas > 0 ? `${Math.round((p.acertos / p.respondidas) * 100)}%` : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}
    </article>
  );
}

// ── Mural ──────────────────────────────────────────────────────────────────

function AbaMural({ turma }: { turma: TurmaDetalhe }) {
  const router = useRouter();
  const [texto, setTexto] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [pendente, iniciar] = useTransition();

  return (
    <div className="flex flex-col gap-4">
      {turma.souMonitor && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setErro(null);
            iniciar(async () => {
              const r = await publicarAvisoTurmaAction(turma.id, texto);
              if (r.ok) {
                setTexto("");
                router.refresh();
              } else setErro(r.erro);
            });
          }}
          className="surface flex flex-col gap-3 rounded-2xl p-4"
        >
          <textarea
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            maxLength={2000}
            rows={3}
            placeholder="Escreva um aviso pra turma: horário da monitoria, matéria da prova, link da aula…"
            className="rounded-xl border border-border bg-background px-3 py-2 text-[14px] outline-none focus:border-questly-green/60"
          />
          {erro && <p className="text-[12.5px] text-questly-red-dark">{erro}</p>}
          <button
            type="submit"
            disabled={pendente || !texto.trim()}
            className="h-10 w-fit rounded-xl bg-questly-green px-4 text-[13.5px] font-semibold text-white disabled:opacity-50"
          >
            Publicar aviso
          </button>
        </form>
      )}
      {turma.avisos.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border px-5 py-8 text-center text-[13.5px] text-muted-foreground">Nenhum aviso ainda.</p>
      ) : (
        turma.avisos.map((a) => (
          <article key={a.id} className="surface rounded-2xl p-4">
            <div className="flex items-center gap-2 text-[12px] text-muted-foreground">
              <Megaphone size={13} /> {a.autorNome ?? "Monitor"} · {dataCurta(a.createdAt)}
              {turma.souMonitor && (
                <button
                  type="button"
                  aria-label="Apagar aviso"
                  onClick={() =>
                    iniciar(async () => {
                      await excluirAvisoTurmaAction(turma.id, a.id);
                      router.refresh();
                    })
                  }
                  className="ml-auto rounded-md p-1 hover:bg-muted"
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
            <p className="mt-2 whitespace-pre-wrap text-[14px] leading-relaxed">{a.texto}</p>
          </article>
        ))
      )}
    </div>
  );
}

// ── Alunos ─────────────────────────────────────────────────────────────────

function AbaAlunos({ turma, userId }: { turma: TurmaDetalhe; userId: string }) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; texto: string } | null>(null);
  const [pendente, iniciar] = useTransition();
  const souMembroAluno = !turma.souMonitor;

  function rodar(fn: () => Promise<{ ok: boolean; erro?: string }>, sucesso?: string) {
    setMsg(null);
    iniciar(async () => {
      const r = await fn();
      if (r.ok) {
        if (sucesso) setMsg({ ok: true, texto: sucesso });
        router.refresh();
      } else setMsg({ ok: false, texto: r.erro ?? "Não deu certo." });
    });
  }

  return (
    <div className="flex flex-col gap-4">
      {turma.souMonitor && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            rodar(async () => {
              const r = await adicionarAlunoTurmaAction(turma.id, username);
              if (r.ok) setUsername("");
              return r.ok ? { ok: true } : r;
            }, "Aluno adicionado.");
          }}
          className="surface flex flex-wrap items-center gap-2 rounded-2xl p-4"
        >
          <UserPlus size={17} className="text-muted-foreground" />
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="@usuario do aluno"
            aria-label="@ do aluno"
            className="h-10 min-w-0 flex-1 rounded-xl border border-border bg-background px-3 text-[14px] outline-none focus:border-questly-green/60"
          />
          <button
            type="submit"
            disabled={pendente || username.trim().length < 3}
            className="h-10 rounded-xl bg-questly-green px-4 text-[13.5px] font-semibold text-white disabled:opacity-50"
          >
            Adicionar
          </button>
          <p className="w-full text-[12px] text-muted-foreground">Ou mande o link de convite do topo da página — o aluno entra sozinho.</p>
        </form>
      )}
      {msg && <p className={`text-[13px] ${msg.ok ? "text-questly-green-dark" : "text-questly-red-dark"}`}>{msg.texto}</p>}

      <div className="surface divide-y divide-border overflow-hidden rounded-2xl">
        {turma.membros.map((m) => (
          <LinhaMembro
            key={m.userId}
            m={m}
            podeGerir={turma.souMonitor && m.papel !== "dono" && m.userId !== userId && (turma.souDono || m.papel === "aluno")}
            podePromover={turma.souDono && m.papel !== "dono"}
            onRemover={() => {
              if (!confirm(`Tirar ${m.nome} da turma?`)) return;
              rodar(() => removerMembroTurmaAction(turma.id, m.userId));
            }}
            onPapel={(papel) => rodar(() => definirPapelMembroAction(turma.id, m.userId, papel))}
          />
        ))}
      </div>

      {souMembroAluno && (
        <button
          type="button"
          onClick={() => {
            if (!confirm("Sair desta turma?")) return;
            iniciar(async () => {
              const r = await removerMembroTurmaAction(turma.id, userId);
              if (r.ok) router.push("/turmas");
            });
          }}
          className="w-fit text-[13px] font-semibold text-questly-red-dark hover:underline"
        >
          Sair da turma
        </button>
      )}
    </div>
  );
}

function LinhaMembro({
  m,
  podeGerir,
  podePromover,
  onRemover,
  onPapel,
}: {
  m: MembroTurma;
  podeGerir: boolean;
  podePromover: boolean;
  onRemover: () => void;
  onPapel: (p: "monitor" | "aluno") => void;
}) {
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      {m.fotoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={m.fotoUrl} alt="" className="size-9 rounded-full object-cover" />
      ) : (
        <span className="flex size-9 items-center justify-center rounded-full bg-muted text-[13px] font-semibold">
          {m.nome.slice(0, 1).toUpperCase()}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-[14px] font-semibold">{m.nome}</p>
        {m.username && <p className="truncate text-[12px] text-muted-foreground">@{m.username}</p>}
      </div>
      {m.papel !== "aluno" && (
        <span className="flex items-center gap-1 rounded-full bg-questly-green/12 px-2.5 py-1 text-[11.5px] font-semibold text-questly-green-dark">
          <ShieldCheck size={12} /> {m.papel === "dono" ? "Criador" : "Monitor"}
        </span>
      )}
      {podePromover && (
        <button
          type="button"
          onClick={() => onPapel(m.papel === "monitor" ? "aluno" : "monitor")}
          className="rounded-lg px-2 py-1 text-[12px] font-semibold text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          {m.papel === "monitor" ? "Tornar aluno" : "Tornar monitor"}
        </button>
      )}
      {podeGerir && (
        <button type="button" aria-label={`Remover ${m.nome}`} onClick={onRemover} className="rounded-lg p-1.5 text-muted-foreground hover:bg-questly-red-light hover:text-questly-red-dark">
          <UserMinus size={15} />
        </button>
      )}
    </div>
  );
}

// ── Ajustes (dono) ─────────────────────────────────────────────────────────

function AbaAjustes({ turma }: { turma: TurmaDetalhe }) {
  const router = useRouter();
  const [nome, setNome] = useState(turma.nome);
  const [descricao, setDescricao] = useState(turma.descricao ?? "");
  const [aceitando, setAceitando] = useState(turma.aceitandoEntradas);
  const [msg, setMsg] = useState<string | null>(null);
  const [pendente, iniciar] = useTransition();

  return (
    <div className="surface flex flex-col gap-4 rounded-2xl p-5">
      <label className="flex flex-col gap-1.5">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Nome</span>
        <input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={80} className="h-10 rounded-xl border border-border bg-background px-3 text-[14px]" />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Descrição</span>
        <textarea value={descricao} onChange={(e) => setDescricao(e.target.value)} maxLength={600} rows={3} className="rounded-xl border border-border bg-background px-3 py-2 text-[14px]" />
      </label>
      <label className="flex items-center gap-2 text-[14px]">
        <input type="checkbox" checked={aceitando} onChange={(e) => setAceitando(e.target.checked)} className="size-4 accent-[var(--color-questly-green)]" />
        Aceitar novos alunos pelo link/código
      </label>
      {msg && <p className="text-[13px] text-muted-foreground">{msg}</p>}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={pendente}
          onClick={() =>
            iniciar(async () => {
              const r = await atualizarTurmaAction({ turmaId: turma.id, nome, descricao, aceitandoEntradas: aceitando });
              setMsg(r.ok ? "Salvo." : r.erro);
              if (r.ok) router.refresh();
            })
          }
          className="h-10 rounded-xl bg-questly-green px-4 text-[13.5px] font-semibold text-white disabled:opacity-50"
        >
          Salvar
        </button>
        <button
          type="button"
          disabled={pendente}
          onClick={() =>
            iniciar(async () => {
              if (!confirm(`Apagar a turma "${turma.nome}" de vez? Listas, avisos e membros somem. Isso não pode ser desfeito.`)) return;
              const r = await excluirTurmaAction(turma.id);
              if (r.ok) router.push("/turmas");
              else setMsg(r.erro);
            })
          }
          className="ml-auto h-10 rounded-xl px-4 text-[13.5px] font-semibold text-questly-red-dark hover:bg-questly-red-light"
        >
          Apagar turma
        </button>
      </div>
    </div>
  );
}
