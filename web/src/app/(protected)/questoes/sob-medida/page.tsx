import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { listarMateriasComQuestoes } from "@/lib/disciplinas/disciplinas-data";
import { ehPro } from "@/lib/plano/plano";
import { iaConfigurada } from "@/lib/ia/uso";
import { PageHeader } from "@/components/page-header";
import { SobMedidaView } from "@/components/listas/sob-medida-view";

export const metadata: Metadata = { title: "Lista sob medida" };

export default async function SobMedidaPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [materias, { data: perfil }] = await Promise.all([
    listarMateriasComQuestoes(supabase),
    supabase.from("profiles").select("plano, plano_expira_em").eq("id", user.id).maybeSingle(),
  ]);

  return (
    <div className="casca-leitura flex flex-col gap-5 py-6 lg:py-8">
      <PageHeader
        titulo="Lista sob medida"
        descricao="Cada bloco é exatamente o que entra na lista: assunto, nível e quantidade."
        voltarHref="/questoes"
        voltarLabel="Questões"
      />
      <SobMedidaView
        materias={materias.map((m) => ({ id: m.id, nome: m.nome }))}
        ehPro={ehPro(perfil)}
        iaDisponivel={iaConfigurada()}
      />
    </div>
  );
}
