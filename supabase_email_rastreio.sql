-- ============================================================
-- EXPECTRUM — Rastreio de abertura e clique dos e-mails de campanha
-- Rodar no SQL Editor DEPOIS de supabase_email_campanha.sql.
-- Aditiva e idempotente. NÃO é deploy blocker: sem ela o disparo funciona
-- igual, só os números de abertura/clique ficam zerados no painel.
--
-- POR QUE EXISTE
--
-- O dono quer saber se a base está recebendo e lendo o que mandamos (começou
-- com a Retrospectiva do semestre). Três sinais, do mais fraco pro mais forte:
--
--  · ABERTO  — o cliente de e-mail baixou o pixel 1x1 de /api/email/aberto.
--              É o sinal mais FRACO e não deve ser lido como verdade: o Apple
--              Mail (Proteção de Privacidade) baixa toda imagem sozinho, mesmo
--              sem a pessoa abrir, e muito cliente bloqueia imagem por padrão.
--              Superestima num lado e subestima no outro.
--  · CLICADO — a pessoa clicou num link do e-mail (/api/email/clique), que
--              redireciona pro app. Sinal forte: foi gente, não robô de proxy.
--  · VISTO   — a pessoa chegou logada na página de destino (hoje: a
--              /retrospectiva). É o sinal que responde "ela se importou".
--
-- Nada aqui guarda IP, user agent nem localização: pra responder "abriu?" isso
-- não é necessário, e o que não é guardado não vaza.
-- ============================================================

alter table email_campanha_envios add column if not exists aberto_em  timestamptz;
alter table email_campanha_envios add column if not exists aberturas  int not null default 0;
alter table email_campanha_envios add column if not exists clicado_em timestamptz;
alter table email_campanha_envios add column if not exists cliques    int not null default 0;
alter table email_campanha_envios add column if not exists visto_em   timestamptz;

-- Incremento atômico. As rotas de rastreio são chamadas em paralelo (o Gmail
-- baixa o pixel por proxy, às vezes duas vezes no mesmo segundo): um
-- read-modify-write no app perderia contagem. `security definer` + grant só
-- pra service_role, mesmo padrão de questly_registrar_estatistica_questao.
create or replace function questly_registrar_evento_email(p_envio uuid, p_tipo text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_tipo = 'aberto' then
    update email_campanha_envios
       set aberturas = aberturas + 1,
           aberto_em = coalesce(aberto_em, now())
     where id = p_envio;
  elsif p_tipo = 'clique' then
    -- Clicar implica ter aberto, mesmo que o pixel tenha sido bloqueado.
    update email_campanha_envios
       set cliques    = cliques + 1,
           clicado_em = coalesce(clicado_em, now()),
           aberto_em  = coalesce(aberto_em, now())
     where id = p_envio;
  end if;
end;
$$;

revoke all on function questly_registrar_evento_email(uuid, text) from public, anon, authenticated;
grant execute on function questly_registrar_evento_email(uuid, text) to service_role;

-- Conferência: as cinco colunas novas devem aparecer.
select column_name, data_type
  from information_schema.columns
 where table_name = 'email_campanha_envios'
   and column_name in ('aberto_em', 'aberturas', 'clicado_em', 'cliques', 'visto_em')
 order by column_name;
