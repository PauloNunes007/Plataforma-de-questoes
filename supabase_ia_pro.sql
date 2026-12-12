-- ============================================================================
-- supabase_ia_pro.sql — registro de uso dos recursos de IA do plano Pro
-- Roda depois de supabase_plano_pro.sql e supabase_seguranca_hardening.sql.
-- Idempotente: pode rodar de novo sem efeito.
--
-- Todo recurso de IA da plataforma é exclusivo do Pro (decisão do dono,
-- 2026-12-12). O gate é de APLICAÇÃO (ehPro no servidor, em cada action);
-- esta tabela só conta o uso, pra que a cota diária de cada recurso seja
-- contada no servidor e o custo da OpenAI fique visível.
--
-- recurso:
--   'tutor'          — uma mensagem respondida pelo Tutor IA (questão objetiva
--                      ou discursiva)
--   'retrospectiva'  — o texto do professor na retrospectiva do semestre
--   'turma_lista'    — uma lista de turma montada pela IA a partir de um pedido
--
-- A correção de discursivas continua em correcoes_ia_uso (já existia, tem
-- prova_id e é lida pelas telas de cota das discursivas).
--
-- Sem policy de escrita DE PROPÓSITO: quem grava é só o service_role, depois
-- de a chamada à IA dar certo. Uma policy de insert/delete do dono deixaria o
-- aluno apagar as próprias linhas pelo console e zerar a cota.
-- ============================================================================

create table if not exists ia_uso (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  recurso text not null check (recurso in ('tutor', 'retrospectiva', 'turma_lista')),
  -- id da questão / turma / semestre a que o uso se refere (texto livre, sem FK:
  -- o tutor atende duas tabelas de questão diferentes).
  referencia text,
  modelo text,
  tokens_entrada int,
  tokens_saida int,
  created_at timestamptz not null default now()
);

create index if not exists ia_uso_user_recurso_idx on ia_uso (user_id, recurso, created_at desc);

alter table ia_uso enable row level security;

drop policy if exists "dono le o proprio uso de ia pro" on ia_uso;
create policy "dono le o proprio uso de ia pro" on ia_uso
  for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "admin le todo uso de ia pro" on ia_uso;
create policy "admin le todo uso de ia pro" on ia_uso
  for select to authenticated
  using ((auth.jwt() ->> 'email') = 'paulocresponunes@gmail.com');

-- Conferência: deve devolver 1 linha com rowsecurity = true.
select tablename, rowsecurity from pg_tables where tablename = 'ia_uso';
