-- ============================================================================
-- supabase_turmas_v2.sql — Mural de verdade, encontros e "não lidos"
-- Roda DEPOIS de supabase_turmas.sql. Idempotente. As telas novas leem estas
-- colunas/tabelas, mas degradam sem elas (mural sem comentários/encontros).
--
-- 1. turma_avisos ganha `tipo` (aviso | material | duvida), `fixado` e `link`.
--    ALUNO agora pode postar no mural, mas só DÚVIDA (policy própria); aviso
--    e material continuam sendo do monitor.
-- 2. turma_comentarios — conversa embaixo de cada post (membro comenta,
--    autor ou monitor apaga).
-- 3. turma_encontros — agenda de monitoria (dia/hora/local/link), lida por
--    todo membro, escrita pelo monitor.
-- 4. turma_leituras — quando cada membro abriu a turma pela última vez. É o
--    que acende o "N novidades" no cartão da turma sem contador gravado.
-- ============================================================================

alter table turma_avisos add column if not exists tipo text not null default 'aviso';
alter table turma_avisos add column if not exists fixado boolean not null default false;
alter table turma_avisos add column if not exists link text;
alter table turma_avisos drop constraint if exists turma_avisos_tipo_check;
alter table turma_avisos add constraint turma_avisos_tipo_check check (tipo in ('aviso', 'material', 'duvida'));
alter table turma_avisos drop constraint if exists turma_avisos_link_check;
alter table turma_avisos add constraint turma_avisos_link_check
  check (link is null or (link ~* '^https?://' and char_length(link) <= 500));

drop policy if exists "aluno posta duvida" on turma_avisos;
create policy "aluno posta duvida" on turma_avisos
  for insert to authenticated
  with check (tipo = 'duvida' and autor_id = auth.uid() and fixado = false and questly_eh_membro_turma(turma_id));
drop policy if exists "autor apaga o proprio post" on turma_avisos;
create policy "autor apaga o proprio post" on turma_avisos
  for delete to authenticated using (autor_id = auth.uid());

create table if not exists turma_comentarios (
  id uuid primary key default gen_random_uuid(),
  aviso_id uuid not null references turma_avisos(id) on delete cascade,
  turma_id uuid not null references turmas(id) on delete cascade,
  autor_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  texto text not null check (char_length(trim(texto)) between 1 and 1500),
  created_at timestamptz not null default now()
);
create index if not exists turma_comentarios_aviso_idx on turma_comentarios (aviso_id, created_at);
alter table turma_comentarios enable row level security;

drop policy if exists "membros leem comentarios" on turma_comentarios;
create policy "membros leem comentarios" on turma_comentarios
  for select to authenticated using (questly_eh_membro_turma(turma_id));
drop policy if exists "membro comenta" on turma_comentarios;
create policy "membro comenta" on turma_comentarios
  for insert to authenticated with check (autor_id = auth.uid() and questly_eh_membro_turma(turma_id));
drop policy if exists "autor ou monitor apaga comentario" on turma_comentarios;
create policy "autor ou monitor apaga comentario" on turma_comentarios
  for delete to authenticated using (autor_id = auth.uid() or questly_eh_monitor_turma(turma_id));

create table if not exists turma_encontros (
  id uuid primary key default gen_random_uuid(),
  turma_id uuid not null references turmas(id) on delete cascade,
  titulo text not null check (char_length(trim(titulo)) between 2 and 120),
  inicio timestamptz not null,
  duracao_min int not null default 120 check (duracao_min between 15 and 600),
  local text check (char_length(local) <= 160),
  link text check (link is null or (link ~* '^https?://' and char_length(link) <= 500)),
  criado_por uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists turma_encontros_turma_idx on turma_encontros (turma_id, inicio);
alter table turma_encontros enable row level security;

drop policy if exists "membros leem encontros" on turma_encontros;
create policy "membros leem encontros" on turma_encontros
  for select to authenticated using (questly_eh_membro_turma(turma_id));
drop policy if exists "monitor agenda encontros" on turma_encontros;
create policy "monitor agenda encontros" on turma_encontros
  for all to authenticated using (questly_eh_monitor_turma(turma_id)) with check (questly_eh_monitor_turma(turma_id));

create table if not exists turma_leituras (
  turma_id uuid not null references turmas(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  visto_em timestamptz not null default now(),
  primary key (turma_id, user_id)
);
alter table turma_leituras enable row level security;

drop policy if exists "cada um a sua leitura" on turma_leituras;
create policy "cada um a sua leitura" on turma_leituras
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and questly_eh_membro_turma(turma_id));

-- Conferência: 3 linhas, todas com rowsecurity = true.
select tablename, rowsecurity from pg_tables
where tablename in ('turma_comentarios', 'turma_encontros', 'turma_leituras');
