"use client";

// A questão pública é RESOLVÍVEL sem conta: o visitante do Google marca uma
// letra e descobre na hora se acertou. É a "primeira questão em 30 segundos,
// sem cadastro" — e só depois disso vem o convite pra entrar, com um motivo
// concreto (a resolução completa, a próxima questão, o progresso salvo).
//
// O gabarito não está no HTML: sai de conferirRespostaPublicaAction depois do
// clique. Nada é gravado (ver o cabeçalho da action).

import { useState, useTransition } from "react";
import Link from "next/link";
import { ArrowRight, Check, Loader2, Lock, X } from "lucide-react";
import { MathText } from "@/components/questao/math-text";
import { conferirRespostaPublicaAction } from "@/lib/exercicios/actions";

type Alternativa = { letra: string; texto: string; imagem: string | null };

export function ResolverPublico({
  id,
  alternativas,
  proximaHref,
  passosOcultos,
  temResolucao,
}: {
  id: string;
  alternativas: Alternativa[];
  proximaHref: string | null;
  passosOcultos: number;
  temResolucao: boolean;
}) {
  const [marcada, setMarcada] = useState<string | null>(null);
  const [resultado, setResultado] = useState<{ correta: boolean; gabarito: string } | null>(null);
  const [falhou, setFalhou] = useState(false);
  const [conferindo, iniciar] = useTransition();

  function conferir() {
    if (!marcada) return;
    setFalhou(false);
    iniciar(async () => {
      const r = await conferirRespostaPublicaAction(id, marcada);
      if (r.ok) setResultado({ correta: r.correta, gabarito: r.gabarito });
      else setFalhou(true);
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col gap-2.5">
        {alternativas.map((a) => {
          const escolhida = marcada === a.letra;
          const certa = resultado?.gabarito === a.letra;
          const errada = resultado && escolhida && !resultado.correta;
          const estilo = resultado
            ? certa
              ? "border-questly-green bg-questly-green-light/70 ring-1 ring-questly-green"
              : errada
                ? "border-questly-red bg-questly-red-light/70"
                : "border-border opacity-60"
            : escolhida
              ? "border-questly-green bg-questly-green-light/40 ring-1 ring-questly-green"
              : "border-border hover:border-foreground/30 hover:bg-muted/40";
          return (
            <li key={a.letra}>
              <button
                type="button"
                disabled={!!resultado || conferindo}
                onClick={() => setMarcada(a.letra)}
                aria-pressed={escolhida}
                className={`flex w-full items-start gap-3.5 rounded-2xl border bg-card p-4 text-left transition-all ${estilo}`}
              >
                <span
                  className={`flex size-8 shrink-0 items-center justify-center rounded-full font-heading text-[14px] font-bold ${
                    resultado && certa
                      ? "bg-questly-green text-white"
                      : errada
                        ? "bg-questly-red text-white"
                        : escolhida
                          ? "bg-questly-green text-white"
                          : "bg-muted text-muted-foreground"
                  }`}
                >
                  {resultado && certa ? <Check size={16} strokeWidth={3} /> : errada ? <X size={16} strokeWidth={3} /> : a.letra}
                </span>
                <span className="min-w-0 flex-1 pt-1 text-[15px] leading-relaxed">
                  <MathText text={a.texto} />
                  {a.imagem && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={a.imagem} alt={`Figura da alternativa ${a.letra}`} className="mt-2 max-h-48 rounded-lg bg-white" />
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {!resultado ? (
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={conferir}
            disabled={!marcada || conferindo}
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-questly-green px-6 text-[15px] font-bold text-white shadow-sm transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50 dark:text-[#0c1512]"
          >
            {conferindo && <Loader2 size={17} className="animate-spin" />}
            Conferir resposta
          </button>
          <span className="text-[13px] text-muted-foreground">
            {marcada ? `Você marcou ${marcada}.` : "Escolha uma alternativa. Não precisa de conta."}
          </span>
          {falhou && <span className="text-[13px] font-semibold text-questly-red-dark">Não deu pra conferir agora. Tente de novo.</span>}
        </div>
      ) : (
        <div
          className={`overflow-hidden rounded-3xl border ${
            resultado.correta ? "border-questly-green/40 bg-questly-green-light/50" : "border-questly-red/30 bg-questly-red-light/40"
          }`}
        >
          <div className="p-5 sm:p-6">
            <p className={`font-heading text-[22px] font-bold ${resultado.correta ? "text-questly-green-dark" : "text-questly-red-dark"}`}>
              {resultado.correta ? "Acertou! Mandou bem." : `Não foi dessa vez. A resposta é ${resultado.gabarito}.`}
            </p>
            <p className="mt-1.5 max-w-xl text-[14px] leading-relaxed text-foreground/80">
              {temResolucao
                ? `A resolução completa${passosOcultos > 0 ? (passosOcultos === 1 ? ", com o passo que falta," : `, com os ${passosOcultos} passos que faltam,`) : ""} está liberada pra quem tem conta grátis, junto com as outras questões deste assunto e o seu progresso salvo.`
                : "Crie sua conta grátis pra treinar o assunto inteiro, com o seu progresso salvo e os pontos fracos destacados."}
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <Link
                href="/login"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-foreground px-5 text-[14px] font-bold text-background transition hover:opacity-90"
              >
                <Lock size={15} /> Ver resolução completa
              </Link>
              {proximaHref && (
                <Link
                  href={proximaHref}
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-border bg-card px-5 text-[14px] font-bold transition hover:border-foreground/30"
                >
                  Próxima questão <ArrowRight size={15} />
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
