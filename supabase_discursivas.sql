-- ============================================================================
-- QUESTÕES DISCURSIVAS — banco próprio + correção por rubrica (e por IA)
-- ----------------------------------------------------------------------------
-- Roda depois de supabase_conteudo_compartilhado.sql (usa `topicos`) e de
-- supabase_seguranca_hardening.sql (mesmo e-mail de admin nas políticas).
-- Aditivo e idempotente. Depois dele, rode supabase_seed_discursivas.sql
-- (gerado por web/scripts/gerar-seed-discursivas.mjs) pra popular o banco.
--
-- POR QUE UMA TABELA SEPARADA, e não `questions.tipo = 'discursiva'`:
-- todo o app conta, sorteia e corrige `questions` assumindo alternativas e um
-- gabarito de uma letra — Banco de Questões, listas, simulados, provas
-- oficiais, trilha, as views de contagem, o motor de maestria e a rede
-- neural. Uma discursiva enfiada ali apareceria numa lista objetiva sem
-- alternativa nenhuma, a menos que cada um desses ~15 pontos ganhasse um
-- filtro novo (e o primeiro esquecido quebraria uma tela). Tabela própria =
-- risco zero pro que já funciona.
--
-- SELF-CONTAINED, como os simulados: responder discursiva NÃO paga XP, não
-- mexe em liga/ofensiva nem no motor de maestria. A nota da autocorreção é
-- declarada pelo próprio aluno — se pagasse ranking, seria a porta mais
-- barata de forjar XP do app.
-- ============================================================================

create table if not exists questoes_discursivas (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid references public.topicos(id) on delete set null,
  enunciado text not null,
  imagem_url text,
  -- Resolução comentada passo a passo: é o gabarito da autocorreção e a
  -- referência que a IA recebe.
  resolucao text not null,
  resposta_final text,
  -- [{ "id": "c1", "item": "a" | null, "descricao": "...", "pontos": 2 }]
  -- A soma dos pontos é a nota máxima (o seed usa 10).
  rubrica jsonb not null,
  dificuldade text check (dificuldade in ('facil', 'medio', 'dificil')),
  subtopico text,
  instituicao text,              -- null = autoral
  ano int,
  prova_codigo text,             -- mesma convenção de questions.prova_codigo
  prova_ordem int,
  tempo_estimado_min int not null default 15 check (tempo_estimado_min between 1 and 240),
  -- Chave natural do seed: o gerador grava um hash do enunciado aqui pra que
  -- rodar o seed de novo atualize em vez de duplicar.
  chave text unique,
  created_at timestamptz not null default now()
);

create index if not exists questoes_discursivas_topic_idx on questoes_discursivas (topic_id);

alter table questoes_discursivas enable row level security;

drop policy if exists "autenticados leem discursivas" on questoes_discursivas;
create policy "autenticados leem discursivas" on questoes_discursivas
  for select using (auth.role() = 'authenticated');

drop policy if exists "admin escreve discursivas" on questoes_discursivas;
create policy "admin escreve discursivas" on questoes_discursivas
  for all
  using ((auth.jwt() ->> 'email') = 'paulocresponunes@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'paulocresponunes@gmail.com');

-- ----------------------------------------------------------------------------
-- Respostas do aluno (uma linha por tentativa corrigida)
-- ----------------------------------------------------------------------------
create table if not exists respostas_discursivas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  questao_id uuid not null references questoes_discursivas(id) on delete cascade,
  resposta_texto text,
  -- Caminhos no bucket `respostas-discursivas` ({user_id}/{arquivo}.jpg).
  imagens text[] not null default '{}',
  modo text not null check (modo in ('auto', 'ia')),
  -- [{ "criterio_id": "c1", "nivel": "total"|"parcial"|"nenhum", "pontos": 2, "comentario": "..." }]
  avaliacao jsonb not null default '[]'::jsonb,
  -- Só no modo IA: { resumo, pontos_fortes[], erros[{onde, explicacao}], dica, legibilidade }
  feedback jsonb,
  -- true quando o aluno mudou o veredito da IA antes de salvar.
  ajustada_pelo_aluno boolean not null default false,
  nota numeric(5,2) not null check (nota >= 0),
  nota_maxima numeric(5,2) not null check (nota_maxima > 0),
  tempo_gasto_seg int check (tempo_gasto_seg >= 0),
  created_at timestamptz not null default now()
);

create index if not exists respostas_discursivas_user_idx
  on respostas_discursivas (user_id, created_at desc);
create index if not exists respostas_discursivas_user_questao_idx
  on respostas_discursivas (user_id, questao_id);

alter table respostas_discursivas enable row level security;

drop policy if exists "dono gerencia respostas discursivas" on respostas_discursivas;
create policy "dono gerencia respostas discursivas" on respostas_discursivas
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- Correções por IA consumidas (o limite diário é contado AQUI, não em
-- respostas_discursivas): a correção custa dinheiro no momento em que a IA
-- responde, mesmo que o aluno feche a aba sem salvar a nota. Escrita só via
-- service_role (a action do servidor) — o aluno só lê o próprio uso.
-- ----------------------------------------------------------------------------
create table if not exists correcoes_ia_uso (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  questao_id uuid references questoes_discursivas(id) on delete set null,
  modelo text,
  tokens_entrada int,
  tokens_saida int,
  created_at timestamptz not null default now()
);

create index if not exists correcoes_ia_uso_user_idx on correcoes_ia_uso (user_id, created_at desc);

alter table correcoes_ia_uso enable row level security;

drop policy if exists "dono le o proprio uso de ia" on correcoes_ia_uso;
create policy "dono le o proprio uso de ia" on correcoes_ia_uso
  for select using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- Storage: fotos da resolução no papel. Bucket PRIVADO (é a letra do aluno):
-- a tela mostra por URL assinada e a correção por IA lê via service_role.
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('respostas-discursivas', 'respostas-discursivas', false, 5242880,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "aluno sobe foto da propria resposta" on storage.objects;
create policy "aluno sobe foto da propria resposta" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'respostas-discursivas' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "aluno le foto da propria resposta" on storage.objects;
create policy "aluno le foto da propria resposta" on storage.objects
  for select to authenticated
  using (bucket_id = 'respostas-discursivas' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "aluno apaga foto da propria resposta" on storage.objects;
create policy "aluno apaga foto da propria resposta" on storage.objects
  for delete to authenticated
  using (bucket_id = 'respostas-discursivas' and (storage.foldername(name))[1] = auth.uid()::text);

-- ----------------------------------------------------------------------------
-- Verificação (esperado: 3 tabelas com rls = true e 1 bucket privado)
-- ----------------------------------------------------------------------------
-- select relname, relrowsecurity from pg_class
--  where relname in ('questoes_discursivas', 'respostas_discursivas', 'correcoes_ia_uso');
-- select id, public from storage.buckets where id = 'respostas-discursivas';
