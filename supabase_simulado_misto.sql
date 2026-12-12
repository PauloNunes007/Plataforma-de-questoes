-- ════════════════════════════════════════════════════════════════════════════
-- SIMULADO MISTO (objetiva + discursiva) — 2026-12-12
-- Roda DEPOIS de supabase_simulados.sql e supabase_provas_discursivas.sql.
-- Aditivo e idempotente.
--
-- O aluno monta um simulado e escolhe: só objetiva, só discursiva, ou mista.
-- Na mista, a parte objetiva continua sendo uma linha de simulados_aluno (o
-- runner, a correção automática e o gabarito são os de sempre) e a parte
-- discursiva é uma prova_discursiva normal (fotos, IA ou autocorreção) —
-- esta coluna só AMARRA as duas. A nota final é calculada na leitura
-- (notaFinalMista, ponderada pelo número de questões de cada parte): não há
-- coluna de nota combinada, pelo mesmo motivo de sempre — um segundo lugar
-- pra mesma verdade é como o número passa a mentir.
--
-- Sem mudança de RLS: a coluna herda a política dono-only de simulados_aluno.
-- `on delete set null`: apagar a parte discursiva não pode apagar a objetiva.
-- ════════════════════════════════════════════════════════════════════════════

alter table simulados_aluno
  add column if not exists prova_discursiva_id uuid references provas_discursivas(id) on delete set null;

create index if not exists simulados_aluno_prova_discursiva_idx
  on simulados_aluno (prova_discursiva_id)
  where prova_discursiva_id is not null;

-- Conferência (esperado: 1 linha, data_type = uuid)
select column_name, data_type
from information_schema.columns
where table_name = 'simulados_aluno' and column_name = 'prova_discursiva_id';
