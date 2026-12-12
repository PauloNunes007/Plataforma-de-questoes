"use client";

// Turma (repasse 2026-12-12): o mural virou o centro — posts com tipo
// (aviso / material / dúvida), fixados no topo, conversa embaixo de cada um,
// e o aluno também pergunta. Ao lado, a agenda de monitoria e as listas em
// aberto. O monitor ganhou o relatório da turma (por aluno; por assunto no
// Pro) e a exportação em CSV — o que o Google Classroom não sabe fazer com
// questão de exatas.

import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  Bell,
  BellRing,
  BookOpen,
  CalendarClock,
  CalendarPlus,
  Check,
  ChevronLeft,
  Copy,
  Download,
  ExternalLink,
  FileDown,
  HelpCircle,
  Link2,
  ListChecks,
  Lock,
  MapPin,
  Megaphone,
  MessageCircle,
  MessagesSquare,
  Pin,
  PinOff,
  Play,
  Plus,
  RefreshCw,
  Send,
  Settings,
  ShieldCheck,
  Trash2,
  UserMinus,
  UserPlus,
  Users,
  Video,
} from "lucide-react";
import {
  adicionarAlunoTurmaAction,
  atualizarTurmaAction,
  comentarPostTurmaAction,
  criarEncontroTurmaAction,
  definirPapelMembroAction,
  excluirAvisoTurmaAction,
  excluirComentarioTurmaAction,
  excluirEncontroTurmaAction,
  excluirListaTurmaAction,
  excluirTurmaAction,
  fixarPostTurmaAction,
  marcarTurmaVistaAction,
  novoCodigoTurmaAction,
  publicarPostTurmaAction,
  removerMembroTurmaAction,
  resolverListaTurmaAction,
} from "@/lib/turmas/actions";
import {
  linkConviteTurma,
  type AvisoTurma,
  type EncontroTurma,
  type ListaTurma,
  type MembroTurma,
  type TipoPost,
  type TurmaDetalhe,
} from "@/lib/turmas/tipos";
import { usePush } from "@/components/pwa/push-provider";
import { ProBadge } from "@/components/plano/pro-ui";
import { NovaListaTurma } from "./nova-lista-turma";

type Aba = "mural" | "listas" | "alunos" | "relatorio" | "ajustes";

function dataCurta(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00` : iso);
  return d.toLocaleDateString("pt-BR", { day: "numeric", month: "short" });
}

function quandoRelativo(iso: string): string {
  const diff = (Date.now() - new Date(iso).getTime()) / 60000;
  if (diff < 1) return "agora";
  if (diff < 60) return `há ${Math.floor(diff)} min`;
  if (diff < 60 * 24) return `há ${Math.floor(diff / 60)} h`;
  if (diff < 60 * 24 * 7) return `há ${Math.floor(diff / 1440)} d`;
  return dataCurta(iso);
}

function Avatar({ nome, foto, tamanho = 36 }: { nome: string | null; foto: string | null; tamanho?: number }) {
  if (foto) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={foto} alt="" className="shrink-0 rounded-full object-cover" style={{ width: tamanho, height: tamanho }} />;
  }
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-questly-green to-emerald-700 font-semibold text-white"
      style={{ width: tamanho, height: tamanho, fontSize: tamanho * 0.38 }}
    >
      {(nome ?? "?").replace(/^@/, "").slice(0, 1).toUpperCase()}
    </span>
  );
}

const TIPO_INFO: Record<TipoPost, { rotulo: string; Icone: typeof Megaphone; chip: string; barra: string }> = {
  aviso: { rotulo: "Aviso", Icone: Megaphone, chip: "bg-questly-green-light text-questly-green-dark", barra: "bg-questly-green" },
  material: { rotulo: "Material", Icone: BookOpen, chip: "bg-questly-blue-light text-questly-blue-dark", barra: "bg-questly-blue" },
  duvida: { rotulo: "Dúvida", Icone: HelpCircle, chip: "bg-questly-orange-light text-questly-orange-dark", barra: "bg-questly-orange" },
};

export function TurmaView({
  turma,
  userId,
  materias,
  ehPro,
  iaDisponivel,
  baseUrl,
  chavePush,
}: {
  turma: TurmaDetalhe;
  userId: string;
  materias: { id: string; nome: string }[];
  ehPro: boolean;
  iaDisponivel: boolean;
  baseUrl: string;
  chavePush: string | null;
}) {
  const [aba, setAba] = useState<Aba>("mural");
  const alunos = turma.membros.filter((m) => m.papel === "aluno").length;
  const hoje = new Date().toLocaleDateString("sv-SE");
  const pendentes = turma.listas.filter((l) => !l.meu?.concluida);

  // Abrir a turma zera o "N novidades" do cartão (sem setState: só grava).
  useEffect(() => {
    void marcarTurmaVistaAction(turma.id);
  }, [turma.id]);

  const abas: { id: Aba; rotulo: string; Icone: typeof Megaphone; badge?: number }[] = [
    { id: "mural", rotulo: "Mural", Icone: MessagesSquare, badge: turma.avisos.filter((a) => a.novo).length },
    { id: "listas", rotulo: "Listas", Icone: ListChecks, badge: turma.souMonitor ? undefined : pendentes.length },
    { id: "alunos", rotulo: `Pessoas`, Icone: Users },
    ...(turma.souMonitor ? [{ id: "relatorio" as Aba, rotulo: "Relatório", Icone: BarChart3 }] : []),
    ...(turma.souDono ? [{ id: "ajustes" as Aba, rotulo: "Ajustes", Icone: Settings }] : []),
  ];

  return (
    <div className="casca flex flex-col gap-5 py-6 lg:py-8">
      <Link href="/turmas" className="inline-flex w-fit items-center gap-0.5 text-[13px] font-medium text-muted-foreground hover:text-foreground">
        <ChevronLeft size={16} /> Turmas
      </Link>

      <header
        className="relative overflow-hidden rounded-3xl px-6 py-6 text-white shadow-lg sm:px-8 sm:py-7"
        style={{ background: "linear-gradient(125deg,#04231a 0%,#075e43 45%,#0a855c 75%,#2fbf8a 100%)" }}
      >
        <div className="pointer-events-none absolute -right-16 -top-24 size-72 rounded-full bg-white/[0.06]" aria-hidden />
        <div className="pointer-events-none absolute -bottom-28 right-24 size-56 rounded-full bg-white/[0.05]" aria-hidden />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.16em] text-white/70">
              {turma.materiaNome ?? "Turma"}
              {turma.souMonitor && " · você é monitor"}
            </p>
            <h1 className="mt-1.5 font-heading text-[28px] font-semibold leading-tight tracking-tight sm:text-[32px]">{turma.nome}</h1>
            {turma.descricao && <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-white/80">{turma.descricao}</p>}
            <div className="mt-4 flex flex-wrap gap-2 text-[12.5px] font-semibold">
              <span className="rounded-full bg-white/12 px-3 py-1">{alunos} alunos</span>
              <span className="rounded-full bg-white/12 px-3 py-1">{turma.listas.length} listas</span>
              {turma.encontros[0] && (
                <span className="rounded-full bg-white/12 px-3 py-1">
                  próxima monitoria {dataCurta(turma.encontros[0].inicio)}
                </span>
              )}
            </div>
          </div>
          <div className="flex flex-col items-start gap-3 lg:items-end">
            <BotaoNotificacoes chavePush={chavePush} />
            {turma.souMonitor && turma.codigo && <ConviteBox codigo={turma.codigo} baseUrl={baseUrl} turmaId={turma.id} podeTrocar={turma.souDono} />}
          </div>
        </div>
      </header>

      <nav className="flex gap-1 overflow-x-auto rounded-2xl bg-muted/60 p-1" aria-label="Seções da turma">
        {abas.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => setAba(a.id)}
            aria-current={aba === a.id ? "page" : undefined}
            className={`flex h-10 shrink-0 flex-1 items-center justify-center gap-1.5 rounded-xl px-3 text-[13px] font-semibold transition-colors ${
              aba === a.id ? "bg-card shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <a.Icone size={15} /> {a.rotulo}
            {!!a.badge && (
              <span className="tnum ml-0.5 rounded-full bg-questly-green px-1.5 text-[10.5px] font-bold leading-[18px] text-white">{a.badge}</span>
            )}
          </button>
        ))}
      </nav>

      {aba === "mural" && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_360px] 2xl:grid-cols-[minmax(0,1fr)_400px]">
          <AbaMural turma={turma} userId={userId} />
          <aside className="flex flex-col gap-4 xl:sticky xl:top-20 xl:self-start">
            <Agenda turma={turma} />
            <div className="surface rounded-2xl p-4">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Listas em aberto</p>
                <button type="button" onClick={() => setAba("listas")} className="text-[12px] font-semibold text-questly-green-dark hover:underline">
                  Ver todas
                </button>
              </div>
              {pendentes.length === 0 ? (
                <p className="mt-3 text-[12.5px] text-muted-foreground">{turma.listas.length ? "Tudo em dia por aqui." : "Nenhuma lista publicada ainda."}</p>
              ) : (
                <ul className="mt-2 flex flex-col">
                  {pendentes.slice(0, 4).map((l) => {
                    const atrasada = !!l.prazo && l.prazo < hoje;
                    const p = l.meu ? Math.round((l.meu.respondidas / Math.max(1, l.totalQuestoes)) * 100) : 0;
                    return (
                      <li key={l.id} className="flex items-center gap-3 border-t border-border py-2.5 first:border-0">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-questly-green-light text-questly-green-dark">
                          <ListChecks size={16} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13px] font-semibold">{l.titulo}</p>
                          <p className={`text-[11.5px] ${atrasada ? "text-questly-red-dark" : "text-muted-foreground"}`}>
                            {l.totalQuestoes} questões{l.prazo ? ` · até ${dataCurta(l.prazo)}` : ""}
                            {!turma.souMonitor && l.meu ? ` · ${p}%` : ""}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </aside>
        </div>
      )}
      {aba === "listas" && <AbaListas turma={turma} materias={materias} ehPro={ehPro} iaDisponivel={iaDisponivel} />}
      {aba === "alunos" && <AbaAlunos turma={turma} userId={userId} />}
      {aba === "relatorio" && turma.souMonitor && <AbaRelatorio turma={turma} ehPro={ehPro} />}
      {aba === "ajustes" && turma.souDono && <AbaAjustes turma={turma} />}
    </div>
  );
}

function BotaoNotificacoes({ chavePush }: { chavePush: string | null }) {
  const { estado, ativar } = usePush(chavePush);
  const [ocupado, setOcupado] = useState(false);
  if (estado === "indisponivel") return null;
  if (estado === "ativo") {
    return (
      <span className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-white/12 px-3 text-[12.5px] font-semibold">
        <BellRing size={14} /> Notificações ligadas
      </span>
    );
  }
  if (estado === "negado") {
    return (
      <span className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-white/12 px-3 text-[12px] text-white/80">
        <Bell size={14} /> Notificações bloqueadas no navegador
      </span>
    );
  }
  return (
    <button
      type="button"
      disabled={ocupado}
      onClick={async () => {
        setOcupado(true);
        try {
          await ativar();
        } finally {
          setOcupado(false);
        }
      }}
      className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-white px-3.5 text-[12.5px] font-semibold text-[#063d2b] disabled:opacity-60"
    >
      <Bell size={14} /> Avisar quando o monitor postar
    </button>
  );
}

function ConviteBox({ codigo: inicial, baseUrl, turmaId, podeTrocar }: { codigo: string; baseUrl: string; turmaId: string; podeTrocar: boolean }) {
  const [codigo, setCodigo] = useState(inicial);
  const [copiado, setCopiado] = useState(false);
  const [pendente, iniciar] = useTransition();
  const base = baseUrl || (typeof window !== "undefined" ? window.location.origin : "");
  const link = linkConviteTurma(codigo, base);
  const mensagem = `Entra na nossa turma no Expectrum: ${link}`;

  async function copiar() {
    try {
      await navigator.clipboard.writeText(mensagem);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1800);
    } catch {
      /* sem permissão de área de transferência */
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-black/20 p-1.5 backdrop-blur">
      <span className="tnum px-2.5 text-[15px] font-semibold tracking-[0.18em]">{codigo}</span>
      <button type="button" onClick={copiar} className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-white px-3 text-[12.5px] font-semibold text-[#063d2b]">
        {copiado ? <Check size={14} /> : <Copy size={14} />} {copiado ? "Copiado" : "Copiar convite"}
      </button>
      <a
        href={`https://wa.me/?text=${encodeURIComponent(mensagem)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-9 items-center rounded-xl bg-white/15 px-3 text-[12.5px] font-semibold hover:bg-white/25"
      >
        WhatsApp
      </a>
      {podeTrocar && (
        <button
          type="button"
          disabled={pendente}
          title="Gera um código novo e invalida o antigo"
          aria-label="Gerar novo código"
          onClick={() =>
            iniciar(async () => {
              if (!confirm("Gerar um código novo? O link antigo para de funcionar.")) return;
              const r = await novoCodigoTurmaAction(turmaId);
              if (r.ok) setCodigo(r.codigo);
            })
          }
          className="inline-flex size-9 items-center justify-center rounded-xl text-white/80 hover:bg-white/15"
        >
          <RefreshCw size={14} />
        </button>
      )}
    </div>
  );
}

// ── Mural ──────────────────────────────────────────────────────────────────

function AbaMural({ turma, userId }: { turma: TurmaDetalhe; userId: string }) {
  const [filtro, setFiltro] = useState<"tudo" | TipoPost>("tudo");
  const visiveis = turma.avisos.filter((a) => filtro === "tudo" || a.tipo === filtro);
  const contagem = (t: TipoPost) => turma.avisos.filter((a) => a.tipo === t).length;

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Compositor turma={turma} />

      {turma.muralCompleto && turma.avisos.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {(["tudo", "aviso", "material", "duvida"] as const).map((f) => {
            const n = f === "tudo" ? turma.avisos.length : contagem(f);
            if (f !== "tudo" && n === 0) return null;
            return (
              <button
                key={f}
                type="button"
                onClick={() => setFiltro(f)}
                className={`h-8 rounded-full px-3 text-[12.5px] font-semibold transition-colors ${
                  filtro === f ? "bg-foreground text-background" : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                {f === "tudo" ? "Tudo" : `${TIPO_INFO[f].rotulo}s`} · {n}
              </button>
            );
          })}
        </div>
      )}

      {visiveis.length === 0 ? (
        <div className="surface flex flex-col items-center gap-2 rounded-2xl px-6 py-12 text-center">
          <MessagesSquare size={22} className="text-muted-foreground" />
          <p className="text-[14px] font-semibold">O mural está vazio</p>
          <p className="max-w-sm text-[13px] text-muted-foreground">
            {turma.souMonitor
              ? "Publique o primeiro aviso: horário da monitoria, o que cai na prova, o link da aula gravada."
              : "Quando o monitor postar, aparece aqui. Ficou com dúvida? Pergunte pra turma."}
          </p>
        </div>
      ) : (
        visiveis.map((a) => <PostCard key={a.id} post={a} turma={turma} userId={userId} />)
      )}
    </div>
  );
}

function Compositor({ turma }: { turma: TurmaDetalhe }) {
  const router = useRouter();
  const [tipo, setTipo] = useState<TipoPost>(turma.souMonitor ? "aviso" : "duvida");
  const [texto, setTexto] = useState("");
  const [link, setLink] = useState("");
  const [comLink, setComLink] = useState(false);
  const [fixar, setFixar] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [pendente, iniciar] = useTransition();

  if (!turma.souMonitor && !turma.muralCompleto) return null;
  const tipos: TipoPost[] = turma.souMonitor ? (turma.muralCompleto ? ["aviso", "material", "duvida"] : ["aviso"]) : ["duvida"];
  const placeholder =
    tipo === "aviso"
      ? "Escreva um aviso pra turma: horário da monitoria, o que cai na P1…"
      : tipo === "material"
        ? "Compartilhe um material: resumo, aula gravada, lista resolvida…"
        : "Qual é a sua dúvida? Descreva a questão ou o passo em que travou.";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setErro(null);
        iniciar(async () => {
          const r = await publicarPostTurmaAction({ turmaId: turma.id, texto, tipo, link: comLink ? link : undefined, fixado: fixar });
          if (r.ok) {
            setTexto("");
            setLink("");
            setComLink(false);
            setFixar(false);
            router.refresh();
          } else setErro(r.erro);
        });
      }}
      className="surface flex flex-col gap-3 rounded-2xl p-4"
    >
      {tipos.length > 1 && (
        <div className="flex gap-1.5">
          {tipos.map((t) => {
            const I = TIPO_INFO[t];
            return (
              <button
                key={t}
                type="button"
                onClick={() => setTipo(t)}
                className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-semibold transition-colors ${
                  tipo === t ? I.chip : "text-muted-foreground hover:bg-muted"
                }`}
              >
                <I.Icone size={13} /> {I.rotulo}
              </button>
            );
          })}
        </div>
      )}
      <textarea
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        maxLength={2000}
        rows={3}
        placeholder={placeholder}
        className="resize-y rounded-xl border border-border bg-background px-3.5 py-2.5 text-[14px] leading-relaxed outline-none focus:border-questly-green/60"
      />
      {comLink && (
        <input
          value={link}
          onChange={(e) => setLink(e.target.value)}
          placeholder="https://drive.google.com/…"
          inputMode="url"
          className="h-10 rounded-xl border border-border bg-background px-3 text-[13.5px] outline-none focus:border-questly-green/60"
        />
      )}
      {erro && <p className="text-[12.5px] text-questly-red-dark">{erro}</p>}
      <div className="flex flex-wrap items-center gap-2">
        {turma.muralCompleto && (
          <button
            type="button"
            onClick={() => setComLink((v) => !v)}
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-[12.5px] font-semibold ${
              comLink ? "bg-questly-blue-light text-questly-blue-dark" : "text-muted-foreground hover:bg-muted"
            }`}
          >
            <Link2 size={14} /> Link
          </button>
        )}
        {turma.souMonitor && turma.muralCompleto && (
          <button
            type="button"
            onClick={() => setFixar((v) => !v)}
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-[12.5px] font-semibold ${
              fixar ? "bg-questly-gold-light text-questly-gold-dark" : "text-muted-foreground hover:bg-muted"
            }`}
          >
            <Pin size={14} /> Fixar no topo
          </button>
        )}
        <button
          type="submit"
          disabled={pendente || !texto.trim()}
          className="ml-auto inline-flex h-10 items-center gap-1.5 rounded-xl bg-questly-green px-4 text-[13.5px] font-semibold text-white disabled:opacity-50"
        >
          <Send size={14} /> {pendente ? "Enviando…" : tipo === "duvida" ? "Perguntar" : "Publicar"}
        </button>
      </div>
    </form>
  );
}

function PostCard({ post: a, turma, userId }: { post: AvisoTurma; turma: TurmaDetalhe; userId: string }) {
  const router = useRouter();
  const [pendente, iniciar] = useTransition();
  const [abrir, setAbrir] = useState(a.tipo === "duvida" && a.comentarios.length === 0);
  const [resposta, setResposta] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const info = TIPO_INFO[a.tipo];
  const podeApagar = turma.souMonitor || a.autorId === userId;

  function rodar(fn: () => Promise<{ ok: boolean; erro?: string }>, depois?: () => void) {
    setErro(null);
    iniciar(async () => {
      const r = await fn();
      if (r.ok) {
        depois?.();
        router.refresh();
      } else setErro(r.erro ?? "Não deu certo.");
    });
  }

  return (
    <article
      className={`surface relative overflow-hidden rounded-2xl ${a.fixado ? "ring-1 ring-questly-gold/50" : ""} ${a.novo ? "ring-1 ring-questly-green/40" : ""}`}
    >
      <span className={`absolute inset-y-0 left-0 w-1 ${info.barra}`} aria-hidden />
      <div className="p-4 pl-5 sm:p-5 sm:pl-6">
        <div className="flex items-start gap-3">
          <Avatar nome={a.autorNome} foto={a.autorFoto} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="text-[14px] font-semibold">{a.autorNome ?? "Monitor"}</span>
              {a.autorMonitor && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-questly-green/12 px-1.5 py-0.5 text-[10.5px] font-semibold text-questly-green-dark">
                  <ShieldCheck size={10} /> monitor
                </span>
              )}
              <span className="text-[12px] text-muted-foreground">{quandoRelativo(a.createdAt)}</span>
              {a.novo && <span className="rounded-full bg-questly-green px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">novo</span>}
            </div>
            <div className="mt-1 flex flex-wrap gap-1.5">
              <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${info.chip}`}>
                <info.Icone size={11} /> {info.rotulo}
              </span>
              {a.fixado && (
                <span className="inline-flex items-center gap-1 rounded-full bg-questly-gold-light px-2 py-0.5 text-[11px] font-semibold text-questly-gold-dark">
                  <Pin size={11} /> Fixado
                </span>
              )}
            </div>
          </div>
          <div className="flex shrink-0 gap-0.5">
            {turma.souMonitor && turma.muralCompleto && (
              <button
                type="button"
                aria-label={a.fixado ? "Desafixar" : "Fixar no topo"}
                title={a.fixado ? "Desafixar" : "Fixar no topo"}
                disabled={pendente}
                onClick={() => rodar(() => fixarPostTurmaAction(turma.id, a.id, !a.fixado))}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                {a.fixado ? <PinOff size={15} /> : <Pin size={15} />}
              </button>
            )}
            {podeApagar && (
              <button
                type="button"
                aria-label="Apagar post"
                disabled={pendente}
                onClick={() => {
                  if (!confirm("Apagar este post e os comentários dele?")) return;
                  rodar(() => excluirAvisoTurmaAction(turma.id, a.id));
                }}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-questly-red-light hover:text-questly-red-dark"
              >
                <Trash2 size={15} />
              </button>
            )}
          </div>
        </div>

        <p className="mt-3 whitespace-pre-wrap break-words text-[14.5px] leading-relaxed">{a.texto}</p>
        {a.link && (
          <a
            href={a.link}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex items-center gap-3 rounded-xl border border-border bg-muted/40 px-3 py-2.5 transition-colors hover:border-questly-blue/50"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-questly-blue-light text-questly-blue-dark">
              <ExternalLink size={15} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-semibold">{(() => { try { return new URL(a.link).hostname.replace(/^www\./, ""); } catch { return "Link"; } })()}</span>
              <span className="block truncate text-[11.5px] text-muted-foreground">{a.link}</span>
            </span>
          </a>
        )}

        {turma.muralCompleto && (
          <div className="mt-3 border-t border-border pt-2.5">
            <button
              type="button"
              onClick={() => setAbrir((v) => !v)}
              className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-muted-foreground hover:text-foreground"
            >
              <MessageCircle size={14} />
              {a.comentarios.length === 0 ? (a.tipo === "duvida" ? "Responder" : "Comentar") : `${a.comentarios.length} ${a.comentarios.length === 1 ? "comentário" : "comentários"}`}
            </button>
            {abrir && (
              <div className="mt-3 flex flex-col gap-3">
                {a.comentarios.map((c) => (
                  <div key={c.id} className="flex gap-2.5">
                    <Avatar nome={c.autorNome} foto={c.autorFoto} tamanho={28} />
                    <div className="min-w-0 flex-1 rounded-xl bg-muted/60 px-3 py-2">
                      <div className="flex items-center gap-1.5 text-[12px]">
                        <span className="font-semibold">{c.autorNome}</span>
                        {c.autorMonitor && <ShieldCheck size={11} className="text-questly-green-dark" aria-label="monitor" />}
                        <span className="text-muted-foreground">{quandoRelativo(c.createdAt)}</span>
                        {(turma.souMonitor || c.autorId === userId) && (
                          <button
                            type="button"
                            aria-label="Apagar comentário"
                            onClick={() => rodar(() => excluirComentarioTurmaAction(turma.id, c.id))}
                            className="ml-auto rounded p-0.5 text-muted-foreground hover:text-questly-red-dark"
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                      <p className="mt-0.5 whitespace-pre-wrap break-words text-[13.5px] leading-relaxed">{c.texto}</p>
                    </div>
                  </div>
                ))}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    rodar(() => comentarPostTurmaAction(turma.id, a.id, resposta), () => setResposta(""));
                  }}
                  className="flex gap-2"
                >
                  <input
                    value={resposta}
                    onChange={(e) => setResposta(e.target.value)}
                    maxLength={1500}
                    placeholder={a.tipo === "duvida" ? "Escreva uma resposta…" : "Escreva um comentário…"}
                    className="h-10 min-w-0 flex-1 rounded-xl border border-border bg-background px-3 text-[13.5px] outline-none focus:border-questly-green/60"
                  />
                  <button
                    type="submit"
                    aria-label="Enviar"
                    disabled={pendente || !resposta.trim()}
                    className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-questly-green text-white disabled:opacity-50"
                  >
                    <Send size={15} />
                  </button>
                </form>
              </div>
            )}
          </div>
        )}
        {erro && <p className="mt-2 text-[12.5px] text-questly-red-dark">{erro}</p>}
      </div>
    </article>
  );
}

// ── Agenda de monitoria ────────────────────────────────────────────────────

function Agenda({ turma }: { turma: TurmaDetalhe }) {
  const router = useRouter();
  const [novo, setNovo] = useState(false);
  const [titulo, setTitulo] = useState("Monitoria");
  const [quando, setQuando] = useState("");
  const [duracao, setDuracao] = useState(120);
  const [local, setLocal] = useState("");
  const [link, setLink] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [pendente, iniciar] = useTransition();

  if (!turma.muralCompleto) return null;

  return (
    <div className="surface rounded-2xl p-4">
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          <CalendarClock size={13} /> Próximas monitorias
        </p>
        {turma.souMonitor && !novo && (
          <button type="button" onClick={() => setNovo(true)} className="inline-flex items-center gap-1 text-[12px] font-semibold text-questly-green-dark hover:underline">
            <CalendarPlus size={13} /> Marcar
          </button>
        )}
      </div>

      {novo && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setErro(null);
            if (!quando) return setErro("Escolha dia e hora.");
            iniciar(async () => {
              const r = await criarEncontroTurmaAction({
                turmaId: turma.id,
                titulo,
                inicio: new Date(quando).toISOString(),
                duracaoMin: duracao,
                local,
                link,
              });
              if (r.ok) {
                setNovo(false);
                setQuando("");
                setLocal("");
                setLink("");
                router.refresh();
              } else setErro(r.erro);
            });
          }}
          className="mt-3 flex flex-col gap-2"
        >
          <input value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={120} placeholder="Nome" className="h-9 rounded-lg border border-border bg-background px-2.5 text-[13px]" />
          <div className="grid grid-cols-[minmax(0,1fr)_96px] gap-2">
            <input type="datetime-local" value={quando} onChange={(e) => setQuando(e.target.value)} className="h-9 rounded-lg border border-border bg-background px-2 text-[12.5px]" />
            <select value={duracao} onChange={(e) => setDuracao(Number(e.target.value))} className="h-9 rounded-lg border border-border bg-background px-2 text-[12.5px]" aria-label="Duração">
              {[60, 90, 120, 180].map((m) => (
                <option key={m} value={m}>
                  {m >= 60 ? `${m / 60}h` : `${m}min`}
                </option>
              ))}
            </select>
          </div>
          <input value={local} onChange={(e) => setLocal(e.target.value)} maxLength={160} placeholder="Sala (opcional)" className="h-9 rounded-lg border border-border bg-background px-2.5 text-[13px]" />
          <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="Link do Meet/Zoom (opcional)" className="h-9 rounded-lg border border-border bg-background px-2.5 text-[13px]" />
          {erro && <p className="text-[12px] text-questly-red-dark">{erro}</p>}
          <div className="flex gap-2">
            <button type="submit" disabled={pendente} className="h-9 flex-1 rounded-lg bg-questly-green text-[12.5px] font-semibold text-white disabled:opacity-50">
              Marcar e avisar a turma
            </button>
            <button type="button" onClick={() => setNovo(false)} className="h-9 rounded-lg px-3 text-[12.5px] font-semibold text-muted-foreground hover:bg-muted">
              Cancelar
            </button>
          </div>
        </form>
      )}

      {turma.encontros.length === 0 && !novo ? (
        <p className="mt-3 text-[12.5px] text-muted-foreground">
          {turma.souMonitor ? "Marque o horário da monitoria e a turma recebe o aviso." : "Nenhuma monitoria marcada."}
        </p>
      ) : (
        <ul className="mt-2 flex flex-col">
          {turma.encontros.map((e) => (
            <EncontroLinha key={e.id} e={e} turma={turma} />
          ))}
        </ul>
      )}
    </div>
  );
}

function EncontroLinha({ e, turma }: { e: EncontroTurma; turma: TurmaDetalhe }) {
  const router = useRouter();
  const [pendente, iniciar] = useTransition();
  const d = new Date(e.inicio);
  const fim = new Date(d.getTime() + e.duracaoMin * 60000);
  const [agora] = useState(() => Date.now());
  const aoVivo = agora >= d.getTime() && agora <= fim.getTime();
  return (
    <li className="flex gap-3 border-t border-border py-2.5 first:border-0">
      <span className="flex w-11 shrink-0 flex-col items-center rounded-xl bg-muted py-1">
        <span className="text-[10px] font-semibold uppercase text-muted-foreground">{d.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "")}</span>
        <span className="tnum text-[17px] font-bold leading-tight">{d.getDate()}</span>
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 truncate text-[13px] font-semibold">
          {e.titulo}
          {aoVivo && <span className="rounded-full bg-questly-red px-1.5 text-[9.5px] font-bold uppercase leading-4 text-white">ao vivo</span>}
        </p>
        <p className="text-[11.5px] text-muted-foreground">
          {d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}–{fim.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
          {e.local && (
            <>
              {" · "}
              <MapPin size={10} className="inline" /> {e.local}
            </>
          )}
        </p>
        {e.link && (
          <a href={e.link} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 text-[12px] font-semibold text-questly-blue-dark hover:underline">
            <Video size={12} /> Entrar na chamada
          </a>
        )}
      </div>
      {turma.souMonitor && (
        <button
          type="button"
          aria-label="Desmarcar"
          disabled={pendente}
          onClick={() =>
            iniciar(async () => {
              if (!confirm("Desmarcar esta monitoria?")) return;
              await excluirEncontroTurmaAction(turma.id, e.id);
              router.refresh();
            })
          }
          className="self-start rounded-lg p-1 text-muted-foreground hover:text-questly-red-dark"
        >
          <Trash2 size={13} />
        </button>
      )}
    </li>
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
          {turma.souMonitor ? "Nenhuma lista ainda. Monte a primeira por blocos, com as questões do banco." : "O monitor ainda não publicou listas."}
        </p>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2 2xl:grid-cols-3">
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
  const pctTurma = alunos.length ? Math.round((concluidos / alunos.length) * 100) : 0;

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
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-questly-green-light text-questly-green-dark">
          <ListChecks size={18} />
        </span>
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

      {turma.souMonitor && l.progresso ? (
        <div>
          <div className="flex justify-between text-[12px] text-muted-foreground">
            <span>
              {concluidos}/{alunos.length} concluíram · {l.progresso.length} abriram
            </span>
            <span className="tnum font-semibold">{pctTurma}%</span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-questly-green" style={{ width: `${pctTurma}%` }} />
          </div>
        </div>
      ) : (
        l.meu &&
        l.meu.respondidas > 0 && (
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
        )
      )}

      <div className="mt-auto flex flex-wrap gap-2">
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
            {verProgresso ? "Ocultar alunos" : "Ver alunos"}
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

// ── Relatório (monitor) ────────────────────────────────────────────────────

function AbaRelatorio({ turma, ehPro }: { turma: TurmaDetalhe; ehPro: boolean }) {
  const rel = turma.relatorio;
  const totais = useMemo(() => {
    const r = rel?.alunos ?? [];
    const resp = r.reduce((s, a) => s + a.respondidas, 0);
    const ac = r.reduce((s, a) => s + a.acertos, 0);
    const ativos = r.filter((a) => a.respondidas > 0).length;
    return { resp, ac, ativos, n: r.length };
  }, [rel]);

  if (!rel) return <p className="text-[13px] text-muted-foreground">Sem dados ainda.</p>;

  function exportarCsv() {
    const linhas = [
      ["Aluno", "Listas abertas", "Listas concluídas", "Questões respondidas", "Acertos", "Aproveitamento (%)"],
      ...rel!.alunos.map((a) => [
        a.nome,
        String(a.listasAbertas),
        String(a.listasConcluidas),
        String(a.respondidas),
        String(a.acertos),
        a.respondidas ? String(Math.round((a.acertos / a.respondidas) * 100)) : "",
      ]),
    ];
    const csv = "﻿" + linhas.map((l) => l.map((c) => `"${c.replace(/"/g, '""')}"`).join(";")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${turma.nome.replace(/[^\w\- ]+/g, "").trim() || "turma"} - relatorio.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const kpis = [
    { rotulo: "Alunos ativos", valor: `${totais.ativos}/${totais.n}` },
    { rotulo: "Questões resolvidas", valor: String(totais.resp) },
    { rotulo: "Aproveitamento da turma", valor: totais.resp ? `${Math.round((totais.ac / totais.resp) * 100)}%` : "—" },
    { rotulo: "Listas publicadas", valor: String(turma.listas.length) },
  ];

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_400px]">
      <div className="flex min-w-0 flex-col gap-4">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {kpis.map((k) => (
            <div key={k.rotulo} className="surface rounded-2xl px-4 py-3.5">
              <p className="tnum font-heading text-[24px] font-semibold">{k.valor}</p>
              <p className="text-[12px] text-muted-foreground">{k.rotulo}</p>
            </div>
          ))}
        </div>
        <div className="surface overflow-hidden rounded-2xl">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <p className="text-[14px] font-semibold">Desempenho por aluno</p>
            <button
              type="button"
              onClick={exportarCsv}
              disabled={rel.alunos.length === 0}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border px-3 text-[12.5px] font-semibold hover:border-questly-green/50 disabled:opacity-50"
            >
              <Download size={14} /> Exportar planilha
            </button>
          </div>
          {rel.alunos.length === 0 ? (
            <p className="px-4 py-6 text-[13px] text-muted-foreground">Nenhum aluno na turma ainda.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-[13px]">
                <thead className="bg-muted/50 text-left text-[12px] text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2 font-semibold">Aluno</th>
                    <th className="px-4 py-2 text-right font-semibold">Listas</th>
                    <th className="px-4 py-2 text-right font-semibold">Questões</th>
                    <th className="w-[34%] px-4 py-2 font-semibold">Aproveitamento</th>
                  </tr>
                </thead>
                <tbody>
                  {rel.alunos.map((a) => {
                    const p = a.respondidas ? Math.round((a.acertos / a.respondidas) * 100) : null;
                    const cor = p == null ? "bg-muted" : p >= 70 ? "bg-questly-green" : p >= 50 ? "bg-questly-gold" : "bg-questly-red";
                    return (
                      <tr key={a.userId} className="border-t border-border">
                        <td className="px-4 py-2.5 font-medium">{a.nome}</td>
                        <td className="tnum px-4 py-2.5 text-right text-muted-foreground">
                          {a.listasConcluidas}/{turma.listas.length}
                        </td>
                        <td className="tnum px-4 py-2.5 text-right">{a.respondidas}</td>
                        <td className="px-4 py-2.5">
                          {p == null ? (
                            <span className="text-[12px] text-muted-foreground">sem respostas</span>
                          ) : (
                            <div className="flex items-center gap-2">
                              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                                <div className={`h-full rounded-full ${cor}`} style={{ width: `${p}%` }} />
                              </div>
                              <span className="tnum w-9 text-right text-[12px] font-semibold">{p}%</span>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <aside className="surface flex flex-col gap-3 self-start rounded-2xl p-4">
        <p className="flex items-center gap-2 text-[14px] font-semibold">
          Onde a turma mais erra <ProBadge size="sm" />
        </p>
        {!ehPro || rel.topicos == null ? (
          <div className="rounded-xl bg-muted/50 p-4 text-[13px] leading-relaxed text-muted-foreground">
            <Lock size={15} className="mb-2 text-questly-gold-dark" />
            Veja, assunto por assunto, onde a turma inteira está errando — e monte a próxima monitoria em cima disso.
            <Link href="/pro" className="mt-2 block font-semibold text-questly-green-dark hover:underline">
              Conhecer o Pro →
            </Link>
          </div>
        ) : rel.topicos.length === 0 ? (
          <p className="text-[13px] text-muted-foreground">Aparece assim que a turma responder as listas.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {rel.topicos.slice(0, 10).map((t) => {
              const p = Math.round((t.acertos / t.respondidas) * 100);
              return (
                <li key={t.topicoId}>
                  <div className="flex items-baseline justify-between gap-2 text-[13px]">
                    <span className="truncate font-medium">{t.nome}</span>
                    <span className="tnum shrink-0 text-[12px] text-muted-foreground">
                      {p}% · {t.respondidas} resp.
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                    <div className={`h-full rounded-full ${p >= 70 ? "bg-questly-green" : p >= 50 ? "bg-questly-gold" : "bg-questly-red"}`} style={{ width: `${p}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </aside>
    </div>
  );
}

// ── Pessoas ────────────────────────────────────────────────────────────────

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
    <div className="flex max-w-3xl flex-col gap-4">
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
      <Avatar nome={m.nome} foto={m.fotoUrl} />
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
    <div className="surface flex max-w-3xl flex-col gap-4 rounded-2xl p-5">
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
