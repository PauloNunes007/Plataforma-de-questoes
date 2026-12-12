"use client";

// Tutor IA dentro da questão (objetiva ou discursiva). Exclusivo do Pro:
// quem não é Pro vê o mesmo botão e, ao abrir, uma explicação + caminho pra
// assinatura — o recurso existe e é descobrível, só não é usável.
//
// Antes de o aluno responder, o servidor só deixa dar DICA (não manda
// gabarito pro modelo). Depois, explica tudo. Os atalhos mudam junto, mas
// quem decide a fase é o servidor, não a prop `respondida`.

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Bot, Lock, SendHorizontal, Sparkles, X } from "lucide-react";
import { MathText } from "@/components/questao/math-text";
import { ProBadge } from "@/components/plano/pro-ui";
import { perguntarTutorAction } from "@/lib/tutor/actions";
import {
  ATALHOS_ANTES,
  ATALHOS_DEPOIS,
  MAX_CHARS_MENSAGEM,
  type MensagemTutor,
  type TipoQuestaoTutor,
} from "@/lib/tutor/tipos";

export function TutorIa({
  tipo,
  questaoId,
  ehPro,
  respondida,
  className = "",
}: {
  tipo: TipoQuestaoTutor;
  questaoId: string;
  ehPro: boolean;
  respondida: boolean;
  className?: string;
}) {
  const reduzir = useReducedMotion();
  const [aberto, setAberto] = useState(false);
  const [mensagens, setMensagens] = useState<MensagemTutor[]>([]);
  const [texto, setTexto] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [restantes, setRestantes] = useState<number | null>(null);
  const [pensando, iniciar] = useTransition();
  const fimRef = useRef<HTMLDivElement>(null);

  function rolarProFim() {
    requestAnimationFrame(() => fimRef.current?.scrollIntoView({ block: "nearest", behavior: reduzir ? "auto" : "smooth" }));
  }

  function enviar(pergunta: string) {
    const limpa = pergunta.trim().slice(0, MAX_CHARS_MENSAGEM);
    if (!limpa || pensando) return;
    const historico: MensagemTutor[] = [...mensagens, { papel: "aluno", texto: limpa }];
    setMensagens(historico);
    setTexto("");
    setErro(null);
    rolarProFim();
    iniciar(async () => {
      try {
        const r = await perguntarTutorAction({ tipo, questaoId, historico });
        if (r.ok) {
          setMensagens((m) => [...m, { papel: "tutor", texto: r.texto }]);
          setRestantes(r.restantes);
        } else {
          setErro(r.erro);
          // devolve a pergunta pro campo pra ele não perder o que escreveu
          setMensagens((m) => m.slice(0, -1));
          setTexto(limpa);
        }
      } catch {
        setErro("O tutor não respondeu agora. Tente de novo.");
        setMensagens((m) => m.slice(0, -1));
        setTexto(limpa);
      }
      rolarProFim();
    });
  }

  const atalhos = respondida ? ATALHOS_DEPOIS : ATALHOS_ANTES;

  return (
    <div className={className}>
      {!aberto ? (
        <button
          type="button"
          onClick={() => setAberto(true)}
          className="group flex w-full items-center gap-3 rounded-xl border border-questly-purple/25 bg-questly-purple/[0.06] px-4 py-3 text-left transition-colors hover:border-questly-purple/45 hover:bg-questly-purple/[0.1]"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-questly-purple-deep text-white">
            <Bot size={18} strokeWidth={2} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-2 text-[14px] font-semibold">
              Tutor IA <ProBadge size="sm" />
            </span>
            <span className="block text-[12.5px] text-muted-foreground">
              {respondida
                ? "Entenda o seu erro e o raciocínio da questão."
                : "Travou? Peça uma dica sem estragar a questão."}
            </span>
          </span>
          <Sparkles size={16} className="shrink-0 text-questly-purple transition-transform group-hover:scale-110" />
        </button>
      ) : (
        <motion.div
          initial={reduzir ? undefined : { opacity: 0, y: 6 }}
          animate={reduzir ? undefined : { opacity: 1, y: 0 }}
          className="overflow-hidden rounded-2xl border border-questly-purple/30 bg-card"
        >
          <div
            className="flex items-center gap-3 px-4 py-3 text-white"
            style={{ background: "linear-gradient(135deg, #1f1546 0%, #3b2477 60%, #5b3fc4 100%)" }}
          >
            <Bot size={18} strokeWidth={2} />
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-semibold">Tutor IA</p>
              <p className="text-[11.5px] text-white/70">
                {respondida ? "Modo explicação" : "Modo dica — a resposta fica guardada até você responder"}
              </p>
            </div>
            {restantes !== null && ehPro && (
              <span className="tnum rounded-full bg-white/15 px-2 py-0.5 text-[11px]">{restantes} hoje</span>
            )}
            <button
              type="button"
              aria-label="Fechar tutor"
              onClick={() => setAberto(false)}
              className="flex size-8 items-center justify-center rounded-lg hover:bg-white/15"
            >
              <X size={16} />
            </button>
          </div>

          {!ehPro ? (
            <div className="flex flex-col items-start gap-3 p-4">
              <p className="flex items-center gap-2 text-[14px] font-semibold">
                <Lock size={15} /> Exclusivo do plano Pro
              </p>
              <p className="text-[13px] leading-relaxed text-muted-foreground">
                O Tutor IA dá dicas enquanto você resolve e explica o seu erro depois, passo a passo, como um professor
                particular. Todos os recursos de IA do Expectrum fazem parte do Pro.
              </p>
              <Link
                href="/pro"
                className="inline-flex h-10 items-center rounded-xl bg-questly-purple-deep px-4 text-[13px] font-semibold text-white hover:brightness-110"
              >
                Conhecer o Pro
              </Link>
            </div>
          ) : (
            <div className="flex flex-col">
              <div className="flex max-h-[420px] flex-col gap-3 overflow-y-auto p-4">
                {mensagens.length === 0 && (
                  <p className="text-[13px] text-muted-foreground">
                    {respondida
                      ? "Pergunte o que quiser sobre esta questão."
                      : "Peça uma dica. Eu não vou entregar a alternativa — a graça é você chegar lá."}
                  </p>
                )}
                <AnimatePresence initial={false}>
                  {mensagens.map((m, i) => (
                    <motion.div
                      key={i}
                      initial={reduzir ? undefined : { opacity: 0, y: 4 }}
                      animate={reduzir ? undefined : { opacity: 1, y: 0 }}
                      className={
                        m.papel === "aluno"
                          ? "ml-8 self-end rounded-2xl rounded-br-md bg-questly-purple-deep px-3.5 py-2.5 text-[13.5px] text-white"
                          : "mr-4 self-start rounded-2xl rounded-bl-md border border-border bg-muted/50 px-3.5 py-2.5 text-[13.5px] leading-relaxed"
                      }
                    >
                      {m.papel === "tutor" ? <MathText text={m.texto} /> : m.texto}
                    </motion.div>
                  ))}
                </AnimatePresence>
                {pensando && (
                  <div className="mr-4 flex items-center gap-1.5 self-start rounded-2xl border border-border bg-muted/50 px-3.5 py-3">
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        className="size-1.5 rounded-full bg-questly-purple"
                        animate={reduzir ? undefined : { opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 1, repeat: Infinity, delay: i * 0.18 }}
                      />
                    ))}
                  </div>
                )}
                <div ref={fimRef} />
              </div>

              <div className="flex flex-wrap gap-1.5 px-4 pb-2">
                {atalhos.map((a) => (
                  <button
                    key={a}
                    type="button"
                    disabled={pensando}
                    onClick={() => enviar(a)}
                    className="rounded-full border border-border bg-background px-3 py-1.5 text-[12px] font-medium transition-colors hover:border-questly-purple/40 hover:text-questly-purple-dark disabled:opacity-50 dark:hover:text-questly-purple"
                  >
                    {a}
                  </button>
                ))}
              </div>

              {erro && (
                <p className="mx-4 mb-2 rounded-lg border border-questly-red/30 bg-questly-red-light/60 px-3 py-2 text-[12.5px] text-questly-red-dark">
                  {erro}
                </p>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  enviar(texto);
                }}
                className="flex items-end gap-2 border-t border-border p-3"
              >
                <textarea
                  value={texto}
                  onChange={(e) => setTexto(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      enviar(texto);
                    }
                  }}
                  rows={1}
                  maxLength={MAX_CHARS_MENSAGEM}
                  placeholder="Escreva sua dúvida…"
                  aria-label="Pergunta para o tutor"
                  className="max-h-32 min-h-10 flex-1 resize-y rounded-xl border border-border bg-background px-3 py-2 text-[14px] outline-none focus:border-questly-purple/50"
                />
                <button
                  type="submit"
                  disabled={pensando || !texto.trim()}
                  aria-label="Enviar pergunta"
                  className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-questly-purple-deep text-white disabled:opacity-40"
                >
                  <SendHorizontal size={17} />
                </button>
              </form>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
