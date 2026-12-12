"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Library } from "lucide-react";
import type { DashboardData } from "@/lib/questly/dashboard-data";
import type { HeroDados } from "@/lib/dashboard/hero-data";
import type { DesempenhoDados } from "@/lib/dashboard/desempenho-data";
import { carregarDesempenhoAction } from "@/lib/dashboard/actions";
import { Skeleton } from "@/components/ui/skeleton";
import type { AtalhoSimulados } from "@/lib/simulados/simulados-data";
import type { RetomarInfo } from "@/lib/retomar/retomar-data";
import type { ResumoRiscoAcademico } from "@/lib/academico/academico-data";
import type { RevisarHoje } from "@/lib/revisar/revisar-data";
import { ehEstudo } from "@/lib/tarefas/tarefas-data";
import { QUESTLY_LIGA_INFO, QUESTLY_LIGAS, type Liga } from "@/lib/questly/liga";
import { buscarCardUsuarioAction, type CardUsuario } from "@/lib/ranking/actions";
import { StudentCardModal } from "@/components/ranking/student-card-modal";
import { XP_POR_NIVEL } from "@/lib/questly/dashboard-data";
import { PerfilBar } from "./perfil-bar";
import { HomeRail, type VisaoHome } from "./home-rail";
import { AcaoCard } from "./acao-card";
import { PraticarAgoraCard } from "./praticar-agora-card";
import { QuestoesFeitasCard } from "./questoes-feitas-card";
import { TarefasDoDiaCard } from "./tarefas-do-dia-card";
import { MapaProgressoCard } from "./mapa-progresso-card";
import { SimuladosCard } from "./simulados-card";
import { MateriasRiscoCard } from "./materias-risco-card";
import { RevisarHojeCard } from "./revisar-hoje-card";
import { RelampagoCard } from "./relampago-card";
import { DesempenhoView } from "./desempenho-view";
import { ConquistasView } from "./conquistas-view";
import { RetrospectivaBanner } from "./retrospectiva-banner";

// Orquestra a home inteira.
//
// **Repasse de 2026-09-11.** A estrutura anterior empilhava tudo numa coluna
// só e o aluno abria a tela sem saber onde olhar. Agora a home tem uma faixa
// de identidade fixa no topo (PerfilBar: quem sou, nível, ranking, conquistas,
// streak) e um TRILHO lateral que troca a visão do miolo:
//
//   • Global      — o que dá pra fazer agora;
//   • Desempenho  — a análise: KPIs, radar por área, curva de evolução,
//                   tópicos mais errados e a tira da semana;
//   • Conquistas  — a estante de brasões, acesos e apagados.
//
// **Repasse de 2026-09-15.** A Agenda de largura inteira saiu do PÉ da visão
// Global e virou duas coisas: o `MapaProgressoCard` (compacto, só leitura, no
// topo da coluna da direita) e a tela dedicada `/calendario`, onde o mês tem a
// largura inteira pra planejar.
//
// **Repasse de 2026-09-16 — fim do motor de missões.** A home parou de dizer
// ao aluno o que estudar hoje. Saíram o cartão de missões ("Seu plano de
// hoje"), o cerco ao Boss e o cartão do GPS; com eles saiu também o modo de
// estudo (não há mais dois modos — é tudo prática livre). A coluna principal
// ficou com uma ordem só, de cima pra baixo:
//
//   1. a faixa de ação — continuar a lista aberta, começar o bloco de estudo
//      que o aluno marcou pra hoje no calendário, ou o resumo honesto do dia;
//   2. as duas portas de entrada, lado a lado e do mesmo tamanho: montar
//      prática (banco/simulados/trilha) e o atalho de Simulados;
//   3. a faixa "Questões feitas" — histórico, por isso no pé.
//
// O item 3 é de largura inteira DE PROPÓSITO: como cartão de coluna estreita
// ele virava um anel gigante com três números soltos e meia tela de vazio
// (queixa do dono). Numa faixa horizontal o mesmo dado cabe em ~160px de
// altura e o espaço vira mostrador, não margem.
//
// A carta do aluno (o card TCG do ranking) abre POR CIMA da home, a partir do
// botão do trilho ou do bloco de perfil — sem trocar de página.
export function DashboardView({
  dados,
  hero,
  atalhoSimulados,
  retomar,
  riscoAcademico,
  cadernoAbertos,
  revisar,
  userId,
}: {
  dados: DashboardData;
  hero: HeroDados;
  atalhoSimulados: AtalhoSimulados;
  retomar: RetomarInfo;
  riscoAcademico: ResumoRiscoAcademico;
  /** questões esperando no Caderno de Erros (badge do trilho) */
  cadernoAbertos: number;
  /** tópicos saindo da memória hoje; null = nada caindo, e o cartão não sai */
  revisar: RevisarHoje | null;
  userId: string;
}) {
  const [visao, setVisao] = useState<VisaoHome>("global");

  // Desempenho é a única visão cujo dado NÃO vem com a página (ver
  // lib/dashboard/actions.ts: o histórico cru dela segurava a home inteira).
  // Busca uma vez e guarda enquanto a página viver — trocar de aba pra lá e
  // pra cá não repete a consulta. O `pedido` é um ref, não estado: ele existe
  // pra impedir a segunda chamada, e impedir uma chamada não é motivo pra
  // redesenhar nada.
  const [desempenho, setDesempenho] = useState<DesempenhoDados | null>(null);
  const pedido = useRef<Promise<void> | null>(null);

  const buscarDesempenho = useCallback(() => {
    if (pedido.current) return;
    pedido.current = carregarDesempenhoAction()
      .then(setDesempenho)
      .catch(() => {
        // Deixa o ref limpo: a próxima abertura da aba tenta de novo em vez de
        // ficar num esqueleto eterno.
        pedido.current = null;
      });
  }, []);

  // Encostar no botão "Desempenho" do trilho já começa a busca; quando o
  // clique chega, o dado costuma estar aqui. Se não estiver, o esqueleto
  // abaixo cobre a diferença.
  const preCarregar = useCallback(
    (v: VisaoHome) => {
      if (v === "desempenho") buscarDesempenho();
    },
    [buscarDesempenho],
  );

  const trocarVisao = useCallback(
    (v: VisaoHome) => {
      preCarregar(v);
      setVisao(v);
    },
    [preCarregar],
  );
  const [card, setCard] = useState<CardUsuario | null>(null);
  const [carregandoCard, setCarregandoCard] = useState(false);

  const liga: Liga = (dados.profile?.liga as Liga) || QUESTLY_LIGAS[0];
  const ligaNome = (QUESTLY_LIGA_INFO[liga] || QUESTLY_LIGA_INFO.bronze).nome;

  const subjectsResumo = dados.subjects.map((s) => ({ id: s.id, nome: s.nome }));
  const hojeStr = dados.calendar.days.find((d) => d.estado === "hoje")?.data || "";

  // O bloco de estudo de hoje que ainda não foi fechado — o elo entre o que o
  // aluno PLANEJOU no calendário e o que a home oferece pra fazer agora. Os
  // itens já vêm na ordem do relógio (`ordenarDia`), então o primeiro
  // pendente é o próximo da fila. Tarefa solta não entra: ela não vira lista
  // de questões, e oferecer "Começar" nela seria uma promessa falsa.
  const planoHoje = useMemo(
    () => dados.tarefasHoje.find((t) => ehEstudo(t) && !t.concluida) ?? null,
    [dados.tarefasHoje],
  );

  async function abrirCarta() {
    setCarregandoCard(true);
    const resultado = await buscarCardUsuarioAction(userId);
    setCard(resultado);
    setCarregandoCard(false);
  }

  function fecharCarta() {
    setCard(null);
    setCarregandoCard(false);
  }

  return (
    <div className="casca flex flex-col gap-4 py-6 lg:py-8">
      <PerfilBar
        nome={dados.profile?.nome || dados.greeting}
        fotoUrl={dados.profile?.foto_url ?? null}
        curso={dados.profile?.curso ?? null}
        liga={liga}
        ligaNome={ligaNome}
        nivel={dados.profile?.nivel || 1}
        xpTotal={dados.profile?.xp_total || 0}
        xpPorNivel={XP_POR_NIVEL}
        streakAtual={dados.profile?.streak_atual || 0}
        escudos={dados.profile?.escudos || 0}
        escudoUsadoRecente={dados.escudoUsadoRecente}
        recordeStreak={dados.semana.recorde.melhorStreak}
        hero={hero}
        pro={dados.proPago}
        onAbrirCarta={abrirCarta}
      />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-5">
        <div className="lg:sticky lg:top-[70px]">
          <HomeRail
            visao={visao}
            onVisao={trocarVisao}
            onAbrirCarta={abrirCarta}
            cadernoAbertos={cadernoAbertos}
            onPreCarregar={preCarregar}
          />
        </div>

        <div className="min-w-0 flex-1">
          {visao === "global" && (
            /* Duas colunas a partir de xl: a principal com o que se FAZ, e uma
               estreita à direita que começa com o calendário — o pedido foi
               explicitamente "no canto direito, logo no início". No celular a
               grade vira uma pilha e a ordem muda de propósito (ver `order-*`):
               primeiro a ação, depois o mapa; num telefone não existe "canto
               direito", e empurrar a ação pra baixo do calendário seria trocar
               um problema por outro. */
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start 2xl:grid-cols-[minmax(0,1fr)_400px]">
              <div className="order-1 flex min-w-0 flex-col gap-4 xl:col-start-1 xl:row-start-1">
                <div className="mb-0.5 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-heading text-[17px] font-semibold tracking-tight">Seu dia</h2>
                  <Link
                    href="/questoes"
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border bg-card px-4 text-[13px] font-semibold text-muted-foreground shadow-xs transition-colors hover:border-questly-green/45 hover:text-foreground"
                  >
                    <Library size={14} strokeWidth={2.1} />
                    Banco de questões
                  </Link>
                </div>

                {[1, 6, 7, 11, 12].includes(Number(hojeStr.slice(5, 7))) && hero.totalQuestoes >= 10 && (
                  <RetrospectivaBanner />
                )}

                <AcaoCard
                  retomar={retomar}
                  plano={planoHoje}
                  metas={dados.metasHoje}
                  hoje={hojeStr}
                  novato={hero.totalQuestoes === 0}
                />

                {/* Novato já tem a "primeira lista" no AcaoCard; dois CTAs
                    de começar competiriam. */}
                {hero.totalQuestoes > 0 && <RelampagoCard />}

                {/* As duas portas de entrada, com o mesmo peso visual:
                    "monte a sua prática" e "faça uma prova cronometrada".
                    `items-stretch` + `h-full` nos dois filhos mantêm a dupla
                    alinhada mesmo quando um dos estados é curto. */}
                <div className="grid grid-cols-1 items-stretch gap-4 xl:grid-cols-2">
                  <PraticarAgoraCard hero={hero} />
                  <SimuladosCard atalho={atalhoSimulados} />
                </div>

                <QuestoesFeitasCard hero={hero} />
              </div>

              {/* Coluna da direita, grudada no topo enquanto a principal rola:
                  o mês pintado (só leitura, link pra /calendario) e, embaixo,
                  o que já está marcado pra hoje. As duas respondem "como está
                  o meu plano?", que é uma pergunta diferente de "o que eu faço
                  agora?" — por isso vivem fora da coluna principal. */}
              <aside className="order-2 flex min-w-0 flex-col gap-4 xl:order-none xl:col-start-2 xl:row-start-1 xl:sticky xl:top-[70px]">
                {/* Vem ANTES do panorama do mês: "o que está escapando agora"
                    é pendência, e o calendário é retrospectiva. Só aparece
                    quando existe de fato algo caindo — ver lib/revisar. */}
                {revisar && <RevisarHojeCard revisar={revisar} />}
                <MapaProgressoCard
                  monthLabel={dados.calendar.monthLabel}
                  dowOffset={dados.calendar.dowOffset}
                  days={dados.calendar.days}
                  tarefas={dados.tarefasPorData}
                  hoje={hojeStr}
                  proximaProva={dados.proximaProva}
                />
                <MateriasRiscoCard resumo={riscoAcademico} ehPro={dados.ehPro} />
                <TarefasDoDiaCard
                  tarefasIniciais={dados.tarefasHoje}
                  hoje={hojeStr}
                  subjects={subjectsResumo}
                />
              </aside>
            </div>
          )}

          {visao === "desempenho" &&
            (desempenho ? (
              <DesempenhoView dados={desempenho} semana={dados.semana} ehPro={dados.ehPro} />
            ) : (
              <EsqueletoDesempenho />
            ))}

          {visao === "conquistas" && (
            <ConquistasView distintivos={hero.distintivos} selecionadosIniciais={hero.distintivosSelecionados} />
          )}
        </div>
      </div>

      <StudentCardModal card={card} loading={carregandoCard} onClose={fecharCarta} />
    </div>
  );
}

// Silhueta da aba Desempenho enquanto o histórico chega: os quatro KPIs, os
// dois gráficos e as duas listas, nas proporções reais da visão montada. Uma
// silhueta que promete a forma certa não faz a tela "pular" quando o dado
// chega — mesma regra de (protected)/loading.tsx.
function EsqueletoDesempenho() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="h-9 w-64 rounded-xl" />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-24 rounded-2xl" />
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Skeleton className="h-72 rounded-2xl" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Skeleton className="h-56 rounded-2xl" />
        <Skeleton className="h-56 rounded-2xl" />
      </div>
    </div>
  );
}
