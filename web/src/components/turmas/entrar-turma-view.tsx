"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GraduationCap, Users } from "lucide-react";
import { Logo } from "@/components/logo";
import { entrarTurmaAction } from "@/lib/turmas/actions";
import type { ConviteTurma } from "@/lib/turmas/tipos";
import { COOKIE_TURMA } from "./turma-auto-entrar";

export function EntrarTurmaView({ codigo, convite, logado }: { codigo: string; convite: ConviteTurma; logado: boolean }) {
  const router = useRouter();
  const [erro, setErro] = useState<string | null>(null);
  const [entrando, iniciar] = useTransition();

  function entrar() {
    setErro(null);
    iniciar(async () => {
      const r = await entrarTurmaAction(codigo);
      if (r.ok && r.id) router.push(`/turmas/${r.id}`);
      else if (!r.ok) setErro(r.erro);
    });
  }

  function guardarEIr(destino: string) {
    // 7 dias: tempo de sobra pra criar conta, confirmar e-mail e fazer o onboarding.
    document.cookie = `${COOKIE_TURMA}=${encodeURIComponent(codigo)}; path=/; max-age=${7 * 86400}; samesite=lax`;
    router.push(destino);
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-5 py-12">
      <Logo />
      <div className="surface mt-8 w-full max-w-md overflow-hidden rounded-3xl">
        <div
          className="px-6 py-7 text-white"
          style={{ background: "linear-gradient(135deg,#062e22 0%,#0a855c 60%,#34d399 100%)" }}
        >
          <span className="flex size-12 items-center justify-center rounded-2xl bg-white/15">
            <GraduationCap size={24} />
          </span>
          {convite.estado === "valido" ? (
            <>
              <p className="mt-4 text-[12px] font-semibold uppercase tracking-[0.14em] text-white/75">Convite de turma</p>
              <h1 className="mt-1 text-[26px] font-semibold leading-tight tracking-tight">{convite.nome}</h1>
              <p className="mt-2 text-[14px] text-white/85">
                {convite.monitorNome} te convidou · <Users size={13} className="inline" /> {convite.membros}{" "}
                {convite.membros === 1 ? "aluno" : "alunos"}
              </p>
            </>
          ) : (
            <h1 className="mt-4 text-[22px] font-semibold">
              {convite.estado === "fechado" ? "Esta turma não está aceitando alunos" : "Convite não encontrado"}
            </h1>
          )}
        </div>

        <div className="flex flex-col gap-4 p-6">
          {convite.estado === "valido" ? (
            <>
              {convite.descricao && <p className="text-[14px] leading-relaxed text-muted-foreground">{convite.descricao}</p>}
              <p className="rounded-xl bg-muted/60 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-muted-foreground">
                Na turma, o monitor publica listas de exercícios e avisos. Ele vê o seu progresso nas listas da turma
                (quantas resolveu e acertou) — e nada além disso.
              </p>
              {convite.jaSouMembro ? (
                <button
                  type="button"
                  onClick={entrar}
                  className="h-12 rounded-xl bg-questly-green text-[15px] font-semibold text-white"
                >
                  Você já está na turma — abrir
                </button>
              ) : logado ? (
                <button
                  type="button"
                  onClick={entrar}
                  disabled={entrando}
                  className="h-12 rounded-xl bg-questly-green text-[15px] font-semibold text-white disabled:opacity-60"
                >
                  {entrando ? "Entrando…" : "Entrar na turma"}
                </button>
              ) : (
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => guardarEIr("/login")}
                    className="h-12 rounded-xl bg-questly-green text-[15px] font-semibold text-white"
                  >
                    Criar conta grátis e entrar
                  </button>
                  <button
                    type="button"
                    onClick={() => guardarEIr("/login")}
                    className="h-11 rounded-xl border border-border text-[14px] font-semibold"
                  >
                    Já tenho conta
                  </button>
                </div>
              )}
              {erro && <p className="text-[13px] text-questly-red-dark">{erro}</p>}
            </>
          ) : (
            <>
              <p className="text-[14px] text-muted-foreground">
                Peça ao seu monitor um link novo. Se você já participa, a turma está em “Turmas”.
              </p>
              <Link href="/turmas" className="h-11 rounded-xl border border-border text-center text-[14px] font-semibold leading-[44px]">
                Ir para Turmas
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
