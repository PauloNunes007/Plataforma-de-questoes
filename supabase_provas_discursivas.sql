-- ════════════════════════════════════════════════════════════════════════════
-- PROVA DISCURSIVA (simulado discursivo com nota final) — 2026-12-12
-- Roda DEPOIS de supabase_discursivas.sql. Aditivo e idempotente.
--
-- O aluno escolhe a disciplina (e, se quiser, os tópicos e quantas questões),
-- o servidor sorteia as discursivas, o aluno baixa a prova em PDF, resolve no
-- papel, manda as fotos e recebe a nota final (média das questões, de 0 a 10)
-- — corrigida por IA ou por autocorreção com gabarito.
--
-- Mesmas regras de `respostas_discursivas`: dono-only, e nada aqui paga XP,
-- acende ofensiva ou entra no ranking (nota autoavaliada não pode virar ponto).
-- ════════════════════════════════════════════════════════════════════════════

create table if not exists provas_discursivas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  materia_id uuid references public.materias(id) on delete set null,
  materia_nome text not null,                 -- retrato: o título não muda se a matéria for renomeada
  questao_ids uuid[] not null,                -- ordem FIXA (é a numeração da folha impressa)
  topico_ids uuid[],                          -- recorte escolhido (null = disciplina inteira)
  duracao_min int not null check (duracao_min between 10 and 600),
  status text not null default 'em_andamento' check (status in ('em_andamento', 'corrigida')),
  modo text check (modo in ('auto', 'ia')),
  imagens text[] not null default '{}',       -- fotos da prova inteira (bucket respostas-discursivas)
  nota numeric(5, 2),                         -- 0..10, média das questões
  nota_maxima numeric(5, 2),
  feedback jsonb,                             -- comentário geral da IA (por questão vai em respostas_discursivas)
  iniciada_em timestamptz not null default now(),
  corrigida_em timestamptz,
  tempo_gasto_seg int,
  created_at timestamptz not null default now()
);

create index if not exists provas_discursivas_user_idx on provas_discursivas (user_id, created_at desc);

alter table provas_discursivas enable row level security;

drop policy if exists "dono gerencia as proprias provas discursivas" on provas_discursivas;
create policy "dono gerencia as proprias provas discursivas" on provas_discursivas
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Cada questão corrigida de uma prova vira uma linha normal de
-- respostas_discursivas (aparece no histórico da questão e conta na melhor
-- nota), apontando para a prova de onde veio.
alter table respostas_discursivas
  add column if not exists prova_id uuid references provas_discursivas(id) on delete cascade;
create index if not exists respostas_discursivas_prova_idx on respostas_discursivas (prova_id);

-- Correção de PROVA por IA é registrada com prova_id (e questao_id nulo): a
-- cota de prova é contada separada da cota de questão avulsa.
alter table correcoes_ia_uso
  add column if not exists prova_id uuid references provas_discursivas(id) on delete set null;

-- Conferência (esperado: 1 linha de provas_discursivas e as duas colunas novas)
select table_name, column_name
from information_schema.columns
where (table_name = 'provas_discursivas' and column_name = 'questao_ids')
   or (table_name in ('respostas_discursivas', 'correcoes_ia_uso') and column_name = 'prova_id');
