// Gera supabase_seed_discursivas.sql a partir dos módulos em
// listas_questoes/discursivas/*.mjs (cada um exporta `QUESTOES`).
//
//   node web/scripts/gerar-seed-discursivas.mjs
//
// Valida antes de escrever (nada é gerado se algum item estiver errado):
// campos obrigatórios, dificuldade, rubrica não vazia com pontos > 0 e
// soma 10 (nota máxima padrão — uma rubrica que soma 9,5 é quase sempre um
// critério esquecido, não uma escolha).
//
// O SQL resolve matéria/tópico pelo NOME (case-insensitive, mesma chave única
// de `topicos (materia_id, lower(nome))`) e faz upsert pela `chave` (hash do
// enunciado): rodar de novo atualiza resolução/rubrica sem duplicar. Item cujo
// tópico não existir no banco é pulado pelo próprio SQL (insert ... select
// sem linha), e a query de verificação no fim mostra quantos entraram.

import { createHash } from "node:crypto";
import { readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(aqui, "..", "..");
const pasta = path.join(raiz, "listas_questoes", "discursivas");
const saida = path.join(raiz, "supabase_seed_discursivas.sql");

const NOTA_MAXIMA = 10;
const DIFICULDADES = new Set(["facil", "medio", "dificil"]);

function dollar(texto) {
  // Dollar-quoting com tag que não aparece no texto — LaTeX usa $ à vontade.
  let tag = "q";
  while (texto.includes(`$${tag}$`)) tag += "q";
  return `$${tag}$${texto}$${tag}$`;
}

function sqlOuNull(v) {
  if (v === null || v === undefined || v === "") return "null";
  if (typeof v === "number") return String(v);
  return dollar(String(v));
}

const arquivos = readdirSync(pasta).filter((f) => f.endsWith(".mjs")).sort();
const erros = [];
const itens = [];

for (const arquivo of arquivos) {
  const mod = await import(pathToFileURL(path.join(pasta, arquivo)).href);
  (mod.QUESTOES || []).forEach((q, i) => {
    const onde = `${arquivo}#${i + 1}`;
    for (const campo of ["materia", "topico", "enunciado", "resolucao"]) {
      if (!q[campo] || typeof q[campo] !== "string") erros.push(`${onde}: falta "${campo}"`);
    }
    if (q.dificuldade && !DIFICULDADES.has(q.dificuldade)) erros.push(`${onde}: dificuldade inválida`);
    if (!Array.isArray(q.rubrica) || q.rubrica.length === 0) {
      erros.push(`${onde}: rubrica vazia`);
      return;
    }
    let soma = 0;
    q.rubrica.forEach((c, j) => {
      if (!c.descricao) erros.push(`${onde}: critério ${j + 1} sem descrição`);
      if (!(c.pontos > 0)) erros.push(`${onde}: critério ${j + 1} com pontos inválidos`);
      soma += c.pontos || 0;
    });
    if (Math.abs(soma - NOTA_MAXIMA) > 1e-9) erros.push(`${onde}: rubrica soma ${soma}, esperado ${NOTA_MAXIMA}`);

    const rubrica = q.rubrica.map((c, j) => ({
      id: `c${j + 1}`,
      item: c.item ?? null,
      descricao: c.descricao,
      pontos: c.pontos,
    }));
    const chave = createHash("sha1").update(q.enunciado.replace(/\s+/g, " ").trim()).digest("hex").slice(0, 16);
    itens.push({ ...q, rubrica, chave });
  });
}

if (erros.length > 0) {
  console.error("Seed NÃO gerado — corrija:\n  " + erros.join("\n  "));
  process.exit(1);
}

const blocos = itens.map(
  (q) => `insert into questoes_discursivas
  (topic_id, enunciado, resolucao, resposta_final, rubrica, dificuldade, subtopico,
   instituicao, ano, prova_codigo, prova_ordem, tempo_estimado_min, imagem_url, chave)
select t.id, ${dollar(q.enunciado)}, ${dollar(q.resolucao)}, ${sqlOuNull(q.resposta_final)},
       ${dollar(JSON.stringify(q.rubrica))}::jsonb, ${sqlOuNull(q.dificuldade)}, ${sqlOuNull(q.subtopico)},
       ${sqlOuNull(q.instituicao)}, ${sqlOuNull(q.ano)}, ${sqlOuNull(q.prova_codigo)}, ${sqlOuNull(q.prova_ordem)},
       ${q.tempo_estimado_min ?? 15}, ${sqlOuNull(q.imagem_url)}, '${q.chave}'
from public.topicos t join public.materias m on m.id = t.materia_id
where lower(m.nome) = lower(${dollar(q.materia)}) and lower(t.nome) = lower(${dollar(q.topico)})
limit 1
on conflict (chave) do update set
  topic_id = excluded.topic_id, enunciado = excluded.enunciado, resolucao = excluded.resolucao,
  resposta_final = excluded.resposta_final, rubrica = excluded.rubrica, dificuldade = excluded.dificuldade,
  subtopico = excluded.subtopico, instituicao = excluded.instituicao, ano = excluded.ano,
  prova_codigo = excluded.prova_codigo, prova_ordem = excluded.prova_ordem,
  tempo_estimado_min = excluded.tempo_estimado_min, imagem_url = excluded.imagem_url;`,
);

const sql = `-- GERADO por web/scripts/gerar-seed-discursivas.mjs — não edite à mão.
-- Fonte: listas_questoes/discursivas/*.mjs (${itens.length} questões).
-- Roda depois de supabase_discursivas.sql. Idempotente (upsert por chave).

${blocos.join("\n\n")}

-- Verificação: quantas discursivas por matéria (esperado: ${itens.length} no total)
select m.nome as materia, count(*) as discursivas
from questoes_discursivas q
join public.topicos t on t.id = q.topic_id
join public.materias m on m.id = t.materia_id
group by m.nome order by m.nome;
`;

writeFileSync(saida, sql, "utf8");
console.log(`OK — ${itens.length} questões → ${path.relative(raiz, saida)}`);
