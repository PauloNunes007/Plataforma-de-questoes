"use server";

// "Carta do professor" da retrospectiva — texto escrito pela IA a partir dos
// números do semestre. Exclusivo do Pro. Os números são RECOMPUTADOS aqui no
// servidor (o cliente só diz qual semestre), então a carta nunca elogia um
// número que o aluno inventou.

import OpenAI from "openai";
import { createClient } from "@/lib/supabase/server";
import { MODELO_IA, abrirPortaIa, mensagemErroOpenAi, registrarUsoIa } from "@/lib/ia/uso";
import { DIAS_SEMANA, MIN_QUESTOES_RETRO, lerPeriodo, pct } from "./calc";
import { carregarRetrospectiva } from "./dados";

const SISTEMA = `Você escreve a "carta do professor" que fecha a retrospectiva do semestre de um universitário de exatas na plataforma de estudos Expectrum.

Tom: um professor que acompanhou o aluno o semestre inteiro e quer vê-lo passar. Caloroso, específico, honesto, sem bajulação vazia e sem clichê motivacional. Fale com "você", em português do Brasil.

Formato: 3 parágrafos curtos, no máximo 130 palavras no total. Sem título, sem saudação tipo "Querido aluno", sem assinatura.
1º: o que o semestre dele mostrou, citando 2 ou 3 números REAIS dos dados.
2º: um ponto de atenção concreto (a matéria mais fraca, a queda de ritmo, poucas provas simuladas…), dito sem dramatizar.
3º: uma meta clara e alcançável para o próximo semestre.

Use APENAS os números fornecidos. Nunca invente dado, nota, posição ou matéria.`;

export async function gerarCartaRetrospectivaAction(
  periodoBruto: string,
): Promise<{ ok: true; texto: string } | { ok: false; erro: string; precisaPro?: boolean }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, erro: "Sua sessão expirou. Entre de novo." };

  const porta = await abrirPortaIa(supabase, user.id, "retrospectiva");
  if (!porta.ok) return { ok: false, erro: porta.erro, precisaPro: porta.motivo === "nao_pro" };

  const periodo = lerPeriodo(periodoBruto);
  const r = await carregarRetrospectiva(supabase, user.id, periodo);
  if (r.questoes < MIN_QUESTOES_RETRO) {
    return { ok: false, erro: "Ainda não tem estudo suficiente neste semestre para uma carta." };
  }

  const dados = [
    `Semestre: ${periodo.rotulo}`,
    `Questões resolvidas: ${r.questoes} (acerto geral ${pct(r.taxa)})`,
    `Dias com estudo: ${r.diasEstudados}; maior sequência de dias seguidos: ${r.maiorSequencia}`,
    `Matérias (questões, acerto): ${r.materias.slice(0, 6).map((m) => `${m.nome} (${m.n}, ${pct(m.taxa)})`).join("; ") || "nenhuma"}`,
    r.topicoForte ? `Tópico mais forte: ${r.topicoForte.nome} (${pct(r.topicoForte.taxa)} em ${r.topicoForte.n} questões)` : null,
    r.evolucao ? `Acerto na 1ª metade do semestre: ${pct(r.evolucao.inicio)}; na 2ª metade: ${pct(r.evolucao.fim)}` : null,
    r.diaSemanaFavorito != null ? `Dia da semana em que mais estudou: ${DIAS_SEMANA[r.diaSemanaFavorito]}` : null,
    r.horaFavorita != null ? `Horário em que mais estudou: ${r.horaFavorita}h` : null,
    `Simulados concluídos: ${r.simulados.feitos}${r.simulados.media != null ? ` (média ${r.simulados.media.toFixed(1)})` : ""}`,
    `Questões discursivas corrigidas: ${r.discursivas.feitas}`,
    `Perfil do semestre: ${r.arquetipo.nome}`,
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const client = new OpenAI();
    const resposta = await client.responses.create({
      model: MODELO_IA,
      instructions: SISTEMA,
      input: [{ role: "user", content: `<dados_do_semestre>\n${dados}\n</dados_do_semestre>\n\nEscreva a carta.` }],
      reasoning: { effort: "low" },
      max_output_tokens: 3000,
    });
    const texto = (resposta.output_text ?? "").trim();
    if (!texto) return { ok: false, erro: "A carta não saiu agora. Tente de novo." };
    await registrarUsoIa(user.id, "retrospectiva", {
      referencia: periodo.rotulo,
      tokensEntrada: resposta.usage?.input_tokens,
      tokensSaida: resposta.usage?.output_tokens,
    });
    return { ok: true, texto };
  } catch (e) {
    return { ok: false, erro: mensagemErroOpenAi(e) };
  }
}
