import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { usuarioDaSessao } from "@/lib/auth/sessao";
import { temAcessoPro } from "@/lib/plano/acesso-livre";
import type { Pergunta } from "@/lib/questao/types";
import { FolhaImpressao } from "@/components/imprimir/folha-impressao";
import { PortaCota, PortaPro } from "@/components/imprimir/porta-pro";
import { cortarParaPdf, registrarExportacao } from "@/lib/imprimir/cota";
import { avisoDaCota } from "@/lib/imprimir/aviso-cota";
import { PDF_MES_PRO, PDF_SEMANA_PRO } from "@/lib/plano/limites";

export const metadata: Metadata = { title: "Imprimir lista da turma" };
export const dynamic = "force-dynamic";

// PDF de uma lista de turma. Mesmas regras do PDF de lista comum
// (imprimir/[missaoId]): recurso Pro, cota semanal/mensal por DOCUMENTO
// ("turma:<id>" — reimprimir é grátis) e marca d'água com o e-mail da sessão.
// Quem pode ler a lista é decidido pela RLS de turma_listas (só membros).
export default async function ImprimirListaTurmaPage({ params }: { params: Promise<{ listaId: string }> }) {
  const { listaId } = await params;
  const supabase = await createClient();
  const user = await usuarioDaSessao(supabase);
  if (!user) return null;

  const { data: perfil } = await supabase
    .from("profiles")
    .select("plano, plano_expira_em, nome")
    .eq("id", user.id)
    .maybeSingle();
  if (!temAcessoPro(perfil)) return <PortaPro contexto="lista" />;

  const { data: lista } = /^[0-9a-f-]{36}$/i.test(listaId)
    ? await supabase
        .from("turma_listas")
        .select("id, titulo, turma_id, question_ids, turmas(nome, materias(nome))")
        .eq("id", listaId)
        .maybeSingle()
    : { data: null };

  if (!lista) {
    return (
      <div className="casca-leitura flex min-h-[70vh] items-center justify-center">
        <p className="text-[13.5px] text-muted-foreground">Essa lista não foi encontrada.</p>
      </div>
    );
  }

  const ids: string[] = (lista.question_ids as string[]) ?? [];
  const { data } = ids.length ? await supabase.from("questions").select("*").in("id", ids) : { data: [] };
  const porId = new Map(((data as Pergunta[] | null) ?? []).map((q) => [q.id, q]));
  const questoes = ids.map((id) => porId.get(id)).filter(Boolean) as Pergunta[];
  if (questoes.length === 0) {
    return (
      <div className="casca-leitura flex min-h-[70vh] items-center justify-center">
        <p className="text-[13.5px] text-muted-foreground">Essa lista não tem questões pra imprimir.</p>
      </div>
    );
  }

  const t = (Array.isArray(lista.turmas) ? lista.turmas[0] : lista.turmas) as
    | { nome?: string; materias?: { nome?: string } | { nome?: string }[] | null }
    | null;
  const m = Array.isArray(t?.materias) ? t?.materias[0] : t?.materias;
  const disciplina = m?.nome ?? t?.nome ?? null;

  const { folha, cortadas } = cortarParaPdf(questoes);
  const cota = await registrarExportacao({
    userId: user.id,
    email: user.email,
    tipo: "turma",
    id: lista.id as string,
    questoes: folha.length,
  });
  if (!cota.liberado) {
    return <PortaCota motivo={cota.motivo ?? "semana"} renovaEm={cota.renovaEm} tetoSemana={PDF_SEMANA_PRO} tetoMes={PDF_MES_PRO} />;
  }

  return (
    <FolhaImpressao
      titulo={lista.titulo as string}
      disciplina={disciplina}
      questoes={folha}
      avisoCota={avisoDaCota(cota, cortadas)}
      emailAluno={user.email ?? "conta sem e-mail"}
      nomeAluno={perfil?.nome ?? null}
      voltarHref={`/turmas/${lista.turma_id}`}
      voltarRotulo="Voltar pra turma"
    />
  );
}
