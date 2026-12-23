-- ============================================================================
-- Painel Administrativo Completo (/adm) — Átila & Cíntia
-- Autenticação segura com hash bcrypt (pgcrypto), sessões, RSVPs, mensagens,
-- atividades em tempo real e auditoria administrativa com RLS estrito.
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Contas administrativas (senha armazenada exclusivamente como hash bcrypt)
create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  username text not null unique,
  password_hash text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_admin_users_lower_username on public.admin_users (lower(username));

-- 2. Sessões autenticadas do painel (armazena apenas SHA-256 do token)
create table if not exists public.admin_sessions (
  id uuid primary key default gen_random_uuid(),
  admin_user_id uuid not null references public.admin_users (id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_admin_sessions_admin_user_id on public.admin_sessions (admin_user_id);
create index if not exists idx_admin_sessions_expires on public.admin_sessions (expires_at);

-- 3. Confirmações de presença (RSVP)
create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 120),
  whatsapp text not null default '' check (char_length(whatsapp) <= 30),
  attending boolean not null,
  guests_count integer not null default 1 check (
    (attending = true and guests_count between 1 and 20)
    or (attending = false and guests_count = 0)
  ),
  message text not null default '' check (char_length(message) <= 600),
  created_at timestamptz not null default now()
);

create index if not exists idx_rsvps_created_at on public.rsvps (created_at desc);

-- 4. Mensagens dos convidados (com favoritos)
create table if not exists public.guest_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 120),
  text text not null check (char_length(trim(text)) between 1 and 600),
  approved boolean not null default false,
  is_favorite boolean not null default false,
  source text not null default 'messages' check (source in ('messages', 'rsvp')),
  created_at timestamptz not null default now()
);

create index if not exists idx_guest_messages_created_at on public.guest_messages (created_at desc);

-- 5. Feed de atividades em tempo real do casamento
create table if not exists public.wedding_activity_log (
  id uuid primary key default gen_random_uuid(),
  event_type text not null check (
    event_type in (
      'rsvp_confirmed',
      'rsvp_declined',
      'gift_reserved',
      'gift_payment_approved',
      'gift_payment_failed',
      'gift_restored',
      'message_received',
      'admin_action'
    )
  ),
  actor_name text not null,
  summary text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_wedding_activity_created_at on public.wedding_activity_log (created_at desc);

-- 6. Registro de operações administrativas (auditoria)
create table if not exists public.admin_operations_log (
  id uuid primary key default gen_random_uuid(),
  admin_username text not null,
  action text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_admin_operations_log_created_at on public.admin_operations_log (created_at desc);

-- ============================================================================
-- Segurança: Row Level Security (RLS)
-- Nenhuma tabela administrativa ou dado pessoal de convidado fica exposto.
-- ============================================================================

alter table public.admin_users enable row level security;
alter table public.admin_sessions enable row level security;
alter table public.rsvps enable row level security;
alter table public.guest_messages enable row level security;
alter table public.wedding_activity_log enable row level security;
alter table public.admin_operations_log enable row level security;

revoke all on public.admin_users from anon, authenticated;
revoke all on public.admin_sessions from anon, authenticated;
revoke all on public.rsvps from anon, authenticated;
revoke all on public.guest_messages from anon, authenticated;
revoke all on public.wedding_activity_log from anon, authenticated;
revoke all on public.admin_operations_log from anon, authenticated;

-- Permite que convidados enviem RSVP público (INSERT apenas, sem leitura de dados de terceiros)
grant insert on public.rsvps to anon, authenticated;
drop policy if exists "Public can submit rsvp" on public.rsvps;
create policy "Public can submit rsvp"
  on public.rsvps
  for insert
  to anon, authenticated
  with check (char_length(trim(name)) between 1 and 120);

-- RPC para verificar credenciais administrativas com bcrypt no servidor (inclui extensions no search_path para Supabase Cloud)
create or replace function public.verify_admin_login(p_username text, p_password text)
returns uuid
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_user_id uuid;
begin
  select id into v_user_id
  from public.admin_users
  where lower(username) = lower(trim(p_username))
    and password_hash = crypt(p_password, password_hash);
  return v_user_id;
end;
$$;

revoke execute on function public.verify_admin_login(text, text) from public, anon, authenticated;
grant execute on function public.verify_admin_login(text, text) to service_role;

-- RPC para alterar senha com novo salt bcrypt
create or replace function public.update_admin_password(
  p_admin_user_id uuid,
  p_current_password text,
  p_new_password text
)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_valid boolean;
begin
  if char_length(coalesce(p_new_password, '')) < 6 then
    return false;
  end if;

  select exists(
    select 1 from public.admin_users
    where id = p_admin_user_id
      and password_hash = crypt(p_current_password, password_hash)
  ) into v_valid;

  if not v_valid then
    return false;
  end if;

  update public.admin_users
  set password_hash = crypt(p_new_password, gen_salt('bf', 12)),
      updated_at = now()
  where id = p_admin_user_id;

  return true;
end;
$$;

revoke execute on function public.update_admin_password(uuid, text, text) from public, anon, authenticated;
grant execute on function public.update_admin_password(uuid, text, text) to service_role;

-- Habilita Supabase Realtime para tabelas criadas nesta migration
do $$
begin
  alter publication supabase_realtime add table public.rsvps;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.guest_messages;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.wedding_activity_log;
exception when duplicate_object then null;
end $$;
