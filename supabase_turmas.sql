-- ============================================================================
-- supabase_turmas.sql — Turmas e monitores
-- Roda depois de supabase_conteudo_compartilhado.sql e
-- supabase_seguranca_hardening.sql. Idempotente. DEPLOY BLOCKER: as telas
-- /turmas* leem estas tabelas.
--
-- Um monitor (qualquer aluno — o dono distribui o acesso pros monitores no
-- começo do semestre) cria uma TURMA, convida alunos por link/código ou pelo
-- @, tira quem quiser, publica LISTAS de questões do nosso banco (com prazo
-- opcional) e AVISOS no mural. O aluno resolve a lista pelo fluxo normal de
-- /questao: abrir uma lista da turma cria uma missão avulsa dele com as mesmas
-- questões (criarListaPorIds), e `turma_lista_envios` liga as duas coisas.
--
-- Privacidade: o monitor vê o PROGRESSO dos membros nas listas DA TURMA
-- (respondidas/acertos de cada envio), lido pelo servidor com service_role e
-- só depois de conferir que quem pede é monitor daquela turma. Ele nunca lê
-- question_attempts de ninguém fora desse recorte — o aluno entra na turma
-- sabendo disso (a tela de entrar avisa).
--
-- Nada aqui paga XP: resolver a lista paga pelo caminho normal da missão,
-- como qualquer outra lista.
-- ============================================================================

create table if not exists turmas (
  id uuid primary key default gen_random_uuid(),
  dono_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nome text not null check (char_length(trim(nome)) between 2 and 80),
  descricao text check (char_length(descricao) <= 600),
  materia_id uuid references materias(id) on delete set null,
  instituicao text check (char_length(instituicao) <= 80),
  -- Código de convite (vai na URL /turmas/entrar/CODIGO). Não é segredo forte:
  -- o monitor pode gerar outro a qualquer momento pra fechar a porta.
  codigo text not null unique check (codigo ~ '^[A-Z0-9]{6,12}$'),
  aceitando_entradas boolean not null default true,
  arquivada boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists turmas_dono_idx on turmas (dono_id);

create table if not exists turma_membros (
  turma_id uuid not null references turmas(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  papel text not null default 'aluno' check (papel in ('monitor', 'aluno')),
  entrou_em timestamptz not null default now(),
  primary key (turma_id, user_id)
);
create index if not exists turma_membros_user_idx on turma_membros (user_id);

create table if not exists turma_listas (
  id uuid primary key default gen_random_uuid(),
  turma_id uuid not null references turmas(id) on delete cascade,
  titulo text not null check (char_length(trim(titulo)) between 2 and 120),
  descricao text check (char_length(descricao) <= 1000),
  question_ids uuid[] not null check (cardinality(question_ids) between 1 and 60),
  prazo date,
  criado_por uuid not null default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists turma_listas_turma_idx on turma_listas (turma_id, created_at desc);

create table if not exists turma_avisos (
  id uuid primary key default gen_random_uuid(),
  turma_id uuid not null references turmas(id) on delete cascade,
  texto text not null check (char_length(trim(texto)) between 1 and 2000),
  autor_id uuid not null default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists turma_avisos_turma_idx on turma_avisos (turma_id, created_at desc);

-- Um aluno × uma lista = uma missão dele. O índice único é o que faz
-- "Resolver" ser idempotente (duplo clique não cria duas missões).
create table if not exists turma_lista_envios (
  lista_id uuid not null references turma_listas(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  mission_id uuid references missions(id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (lista_id, user_id)
);

-- ── Funções de apoio (security definer pra não recursar na RLS) ────────────
create or replace function questly_eh_membro_turma(t uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from turma_membros where turma_id = t and user_id = auth.uid())
      or exists (select 1 from turmas where id = t and dono_id = auth.uid());
$$;

create or replace function questly_eh_monitor_turma(t uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from turmas where id = t and dono_id = auth.uid())
      or exists (select 1 from turma_membros where turma_id = t and user_id = auth.uid() and papel = 'monitor');
$$;

revoke all on function questly_eh_membro_turma(uuid) from public;
revoke all on function questly_eh_monitor_turma(uuid) from public;
grant execute on function questly_eh_membro_turma(uuid) to authenticated;
grant execute on function questly_eh_monitor_turma(uuid) to authenticated;

-- ── RLS ────────────────────────────────────────────────────────────────────
alter table turmas enable row level security;
alter table turma_membros enable row level security;
alter table turma_listas enable row level security;
alter table turma_avisos enable row level security;
alter table turma_lista_envios enable row level security;

-- turmas
drop policy if exists "turma visivel pra membros" on turmas;
create policy "turma visivel pra membros" on turmas
  for select to authenticated using (questly_eh_membro_turma(id));
drop policy if exists "aluno cria a propria turma" on turmas;
create policy "aluno cria a propria turma" on turmas
  for insert to authenticated with check (dono_id = auth.uid());
drop policy if exists "dono edita a turma" on turmas;
create policy "dono edita a turma" on turmas
  for update to authenticated using (dono_id = auth.uid()) with check (dono_id = auth.uid());
drop policy if exists "dono apaga a turma" on turmas;
create policy "dono apaga a turma" on turmas
  for delete to authenticated using (dono_id = auth.uid());

-- membros: membros se veem; monitor adiciona/tira; o aluno pode sair.
-- ENTRAR pelo código é feito no servidor (service_role), depois de conferir o
-- código — não há policy de insert pro próprio aluno, senão bastaria saber o
-- id de uma turma pra entrar nela.
drop policy if exists "membros se veem" on turma_membros;
create policy "membros se veem" on turma_membros
  for select to authenticated using (questly_eh_membro_turma(turma_id));
drop policy if exists "monitor adiciona aluno" on turma_membros;
create policy "monitor adiciona aluno" on turma_membros
  for insert to authenticated with check (questly_eh_monitor_turma(turma_id) and papel = 'aluno');
drop policy if exists "monitor tira ou aluno sai" on turma_membros;
create policy "monitor tira ou aluno sai" on turma_membros
  for delete to authenticated using (user_id = auth.uid() or questly_eh_monitor_turma(turma_id));

-- listas e avisos: membros leem, monitor escreve
drop policy if exists "membros leem listas" on turma_listas;
create policy "membros leem listas" on turma_listas
  for select to authenticated using (questly_eh_membro_turma(turma_id));
drop policy if exists "monitor escreve listas" on turma_listas;
create policy "monitor escreve listas" on turma_listas
  for all to authenticated using (questly_eh_monitor_turma(turma_id)) with check (questly_eh_monitor_turma(turma_id));

drop policy if exists "membros leem avisos" on turma_avisos;
create policy "membros leem avisos" on turma_avisos
  for select to authenticated using (questly_eh_membro_turma(turma_id));
drop policy if exists "monitor escreve avisos" on turma_avisos;
create policy "monitor escreve avisos" on turma_avisos
  for all to authenticated using (questly_eh_monitor_turma(turma_id)) with check (questly_eh_monitor_turma(turma_id));

-- envios: o aluno vê os próprios. Escrita só via service_role (sem policy).
drop policy if exists "aluno ve os proprios envios" on turma_lista_envios;
create policy "aluno ve os proprios envios" on turma_lista_envios
  for select to authenticated using (user_id = auth.uid());

-- Conferência: 5 linhas, todas com rowsecurity = true.
select tablename, rowsecurity from pg_tables
 where tablename in ('turmas', 'turma_membros', 'turma_listas', 'turma_avisos', 'turma_lista_envios')
 order by tablename;
