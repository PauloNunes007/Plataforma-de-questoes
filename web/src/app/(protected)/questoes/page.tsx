"use client";

import Link from "next/link";
import { ArrowRight, Clock, Layers, ListChecks, NotebookPen, PenLine, Sigma, Star, Timer } from "lucide-react";
import { HubTiltCard } from "@/components/questoes/hub-tilt-card";

// Hub sem fetch — cada sub-rota trata seu próprio empty-state (sem
// disciplina cadastrada, sem matéria vinculada). Duas portas de entrada
// pro mesmo pool de questões: montar sua própria prática (Banco) ou
// navegar disciplina → tópico como listas prontas (Listas). Cards com
// tilt 3D (mesma física da carta TCG do ranking) — pedido explícito do
// usuário de algo "dinâmico ao passar o mouse e legal no celular".
export default function QuestoesPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1128px] flex-col gap-6 px-4 py-6 sm:px-6 lg:py-8">
      <header>
        <h1 className="font-heading text-[22px] font-semibold tracking-tight">Questões</h1>
        <p className="mt-0.5 max-w-[620px] text-sm leading-relaxed text-muted-foreground">
          Duas formas de praticar: monte sua própria seleção ou escolha uma lista pronta por tópico.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <HubTiltCard
          href="/questoes/banco"
          Icone={Layers}
          corA="#f5b93d"
          corB="#e0862a"
          titulo="Banco de"
          tituloDestaque="Questões"
          descricao="Monte sua própria prática: disciplina, tópicos, dificuldade e quantidade, do seu jeito."
        />
        <HubTiltCard
          href="/questoes/listas"
          Icone={ListChecks}
          corA="#4f8ff5"
          corB="#2f5fd9"
          titulo="Listas de"
          tituloDestaque="Questões"
          descricao="Escolha uma disciplina e pratique tópico por tópico, com listas já prontas."
        />
      </div>

      {/* Simulados — prova cronometrada montada pelo aluno (a fonte das
          questões é escolha dele desde 2026-09-16, não mais o perfil) */}
      <Link
        href="/simulados"
        className="group surface relative flex items-center gap-4 overflow-hidden p-5 transition-all hover:border-questly-green/30 hover:shadow-md"
      >
        <Timer
          size={120}
          strokeWidth={1}
          className="pointer-events-none absolute -right-4 -top-4 text-questly-green/[0.06] transition-transform group-hover:scale-110"
          aria-hidden
        />
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-questly-green text-white shadow-sm dark:text-[#0c1512]">
          <Clock size={24} strokeWidth={2} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="text-[15px] font-bold">Simulados</p>
            <span className="rounded-full bg-questly-green-light px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-questly-green-dark">
              Cronometrado
            </span>
          </div>
          <p className="mt-0.5 text-[12.5px] leading-snug text-muted-foreground">
            Monte uma prova cronometrada com provas de universidade, questões autorais ou as duas — e veja
            seu resultado.
          </p>
        </div>
        <ArrowRight
          size={18}
          strokeWidth={2}
          className="relative shrink-0 text-muted-foreground/50 transition-all group-hover:translate-x-0.5 group-hover:text-foreground"
        />
      </Link>

      {/* Discursivas — banco próprio, com correção por rubrica/IA (2026-12).
          Capa escura como a do hub de discursivas: é a porta de algo novo. */}
      <Link
        href="/discursivas"
        className="group relative flex items-center gap-4 overflow-hidden rounded-2xl p-5 text-white shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg"
        style={{ background: "linear-gradient(135deg, #2b1d5c 0%, #4a2a8a 55%, #6b3fb3 100%)" }}
      >
        <span
          className="pointer-events-none absolute -right-2 -top-8 font-serif text-[140px] leading-none text-white/[0.07] transition-transform group-hover:scale-110"
          aria-hidden
        >
          ∫
        </span>
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15">
          <PenLine size={23} strokeWidth={2} />
        </span>
        <div className="relative min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="text-[15px] font-bold">Questões discursivas</p>
            <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide">
              Novo
            </span>
          </div>
          <p className="mt-0.5 text-[12.5px] leading-snug text-white/75">
            Resolva no papel como na prova, mande a foto e receba a correção critério por critério — com IA ou com o
            gabarito.
          </p>
        </div>
        <ArrowRight
          size={18}
          strokeWidth={2}
          className="relative shrink-0 text-white/60 transition-all group-hover:translate-x-0.5 group-hover:text-white"
        />
      </Link>

      <div>
        <span className="mb-2.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          Minha coleção
        </span>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[
            {
              href: "/questoes/favoritos",
              icone: <Star size={17} strokeWidth={1.9} />,
              corBg: "bg-questly-gold-light text-questly-gold-dark",
              titulo: "Favoritas",
              desc: "Questões que você marcou pra revisar depois.",
            },
            {
              href: "/questoes/anotacoes",
              icone: <NotebookPen size={17} strokeWidth={1.9} />,
              corBg: "bg-questly-blue-light text-questly-blue-dark",
              titulo: "Minhas anotações",
              desc: "Questões em que você deixou uma anotação.",
            },
            {
              href: "/formulario",
              icone: <Sigma size={17} strokeWidth={1.9} />,
              corBg: "bg-questly-purple-light text-questly-purple-dark",
              titulo: "Formulário de exatas",
              desc: "Derivadas, integrais, trigonometria e Física, com busca.",
            },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group surface flex items-center gap-3.5 p-4 transition-all hover:border-questly-green/30 hover:shadow-md"
            >
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.corBg}`}>
                {item.icone}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold">{item.titulo}</p>
                <p className="text-[12.5px] leading-snug text-muted-foreground">{item.desc}</p>
              </div>
              <ArrowRight
                size={17}
                strokeWidth={2}
                className="shrink-0 text-muted-foreground/50 transition-all group-hover:translate-x-0.5 group-hover:text-foreground"
              />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
