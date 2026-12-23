-- ============================================================================
-- Sistema Inteligente de Lista de Presentes — Átila & Cíntia
-- Controle atômico de disponibilidade (available | reserved | purchased),
-- prevenção de venda duplicada, webhooks idempotentes, RLS estrito e Realtime.
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Tabela de disponibilidade de presentes (espelha os IDs do catálogo oficial)
create table if not exists public.gifts_catalog (
  gift_id integer primary key,
  name text not null,
  category text not null,
  price_cents integer not null check (price_cents > 0),
  status text not null default 'available'
    check (status in ('available', 'reserved', 'purchased')),
  active_order_id uuid null,
  reservation_token text null,
  reserved_until timestamptz null,
  purchased_at timestamptz null,
  buyer_name text null,
  buyer_whatsapp text null,
  quantity integer null check (quantity is null or quantity >= 1),
  delivery_method text null check (delivery_method is null or delivery_method in ('pix', 'in_person')),
  paid_amount_cents integer null check (paid_amount_cents is null or paid_amount_cents > 0),
  payment_status text null
    check (
      payment_status is null
      or payment_status in ('pending', 'approved', 'in_person_announced', 'rejected', 'cancelled', 'expired')
    ),
  updated_at timestamptz not null default now()
);

create index if not exists idx_gifts_catalog_status on public.gifts_catalog (status);
create index if not exists idx_gifts_catalog_active_order on public.gifts_catalog (active_order_id);
create index if not exists idx_gifts_catalog_reserved_until
  on public.gifts_catalog (reserved_until)
  where status = 'reserved';

-- 2. Histórico imutável de pedidos de presentes (preservado mesmo após restauração manual)
create table if not exists public.gift_orders (
  id uuid primary key default gen_random_uuid(),
  reservation_token text not null,
  buyer_name text not null,
  buyer_whatsapp text not null default '',
  delivery_method text not null default 'pix' check (delivery_method in ('pix', 'in_person')),
  gift_message text not null default '',
  total_amount_cents integer not null check (total_amount_cents > 0),
  payment_status text not null default 'pending'
    check (payment_status in ('pending', 'approved', 'in_person_announced', 'rejected', 'cancelled', 'expired')),
  gateway_provider text not null default 'pix',
  gateway_payment_id text null,
  guest_declared_paid_at timestamptz null,
  expires_at timestamptz not null,
  paid_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_gift_orders_status on public.gift_orders (payment_status);
create index if not exists idx_gift_orders_gateway_id on public.gift_orders (gateway_payment_id);
create index if not exists idx_gift_orders_pending_expires
  on public.gift_orders (expires_at)
  where payment_status = 'pending';
create index if not exists idx_gift_orders_created_at on public.gift_orders (created_at desc);

-- 3. Itens vinculados a cada pedido (preserva registro histórico)
create table if not exists public.gift_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.gift_orders (id) on delete cascade,
  gift_id integer not null references public.gifts_catalog (gift_id),
  gift_name text not null,
  unit_price_cents integer not null check (unit_price_cents > 0),
  quantity integer not null default 1 check (quantity >= 1 and quantity <= 20),
  created_at timestamptz not null default now(),
  unique (order_id, gift_id)
);

create index if not exists idx_gift_order_items_gift_id on public.gift_order_items (gift_id);

-- 4. Log de idempotência de webhooks do gateway (escopado por provedor + evento)
create table if not exists public.payment_webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  provider_event_id text not null,
  order_id uuid null references public.gift_orders (id),
  event_status text not null,
  payload jsonb not null default '{}'::jsonb,
  processed_at timestamptz not null default now(),
  unique (provider, provider_event_id)
);

create index if not exists idx_payment_webhook_events_order_id on public.payment_webhook_events (order_id);

-- 5. Log de auditoria de restaurações administrativas (sem apagar histórico de compra)
create table if not exists public.gift_admin_audit (
  id uuid primary key default gen_random_uuid(),
  gift_id integer not null references public.gifts_catalog (gift_id),
  previous_order_id uuid null references public.gift_orders (id),
  admin_username text not null default 'admin',
  action text not null,
  reason text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_gift_admin_audit_gift_id on public.gift_admin_audit (gift_id);

-- ============================================================================
-- Segurança (Row Level Security):
-- Visitantes públicos leem SOMENTE a view gifts_public_availability (ZERO PII).
-- Nenhuma escrita ou leitura de PII é permitida para anon/authenticated.
-- ============================================================================

alter table public.gifts_catalog enable row level security;
alter table public.gift_orders enable row level security;
alter table public.gift_order_items enable row level security;
alter table public.payment_webhook_events enable row level security;
alter table public.gift_admin_audit enable row level security;

drop policy if exists "Public can read gift availability" on public.gifts_catalog;

revoke all on public.gifts_catalog from anon, authenticated;
revoke all on public.gift_orders from anon, authenticated;
revoke all on public.gift_order_items from anon, authenticated;
revoke all on public.payment_webhook_events from anon, authenticated;
revoke all on public.gift_admin_audit from anon, authenticated;

-- View pública segura (sem buyer_name, buyer_whatsapp, reservation_token ou active_order_id)
create or replace view public.gifts_public_availability as
select
  gift_id,
  status,
  case when status = 'reserved' then reserved_until else null end as reserved_until,
  case when status = 'purchased' then purchased_at else null end as purchased_at,
  updated_at
from public.gifts_catalog;

grant select on public.gifts_public_availability to anon, authenticated;

-- ============================================================================
-- Funções Atômicas (Transações + SELECT ... FOR UPDATE, restritas a service_role)
-- ============================================================================

-- A. Libera automaticamente reservas expiradas (TTL vencido)
create or replace function public.release_expired_gift_reservations()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_released integer := 0;
begin
  -- Trava catálogo em ordem determinística antes de atualizar pedidos
  perform 1
  from public.gifts_catalog
  where status = 'reserved'
    and reserved_until is not null
    and reserved_until <= now()
  order by gift_id
  for update;

  update public.gifts_catalog
  set status = 'available',
      active_order_id = null,
      reservation_token = null,
      reserved_until = null,
      payment_status = null,
      delivery_method = null,
      quantity = null,
      updated_at = now()
  where status = 'reserved'
    and reserved_until is not null
    and reserved_until <= now();

  get diagnostics v_released = row_count;

  update public.gift_orders
  set payment_status = 'expired',
      updated_at = now()
  where payment_status = 'pending'
    and expires_at <= now();

  return v_released;
end;
$$;

revoke execute on function public.release_expired_gift_reservations() from public, anon, authenticated;
grant execute on function public.release_expired_gift_reservations() to service_role;

-- B. Reserva atômica durante início do checkout (impede venda simultânea)
create or replace function public.reserve_gifts_for_checkout(
  p_gift_ids integer[],
  p_buyer_name text,
  p_buyer_whatsapp text,
  p_reservation_token text,
  p_ttl_minutes integer default 15,
  p_delivery_method text default 'pix',
  p_gift_message text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_unique_ids integer[];
  v_found_count integer := 0;
  v_conflicts integer[];
  v_total_cents integer := 0;
  v_order_id uuid;
  v_method text := case when p_delivery_method = 'in_person' then 'in_person' else 'pix' end;
  v_expires_at timestamptz := now() + make_interval(mins => greatest(5, least(coalesce(p_ttl_minutes, 15), 60)));
begin
  if p_gift_ids is null or array_length(p_gift_ids, 1) is null then
    return jsonb_build_object('ok', false, 'error', 'Nenhum presente informado.');
  end if;

  if trim(coalesce(p_buyer_name, '')) = '' or trim(coalesce(p_reservation_token, '')) = '' then
    return jsonb_build_object('ok', false, 'error', 'Dados obrigatórios ausentes para reserva.');
  end if;

  -- 1. Primeiro libera reservas vencidas
  perform public.release_expired_gift_reservations();

  select array_agg(distinct g order by g)
  into v_unique_ids
  from unnest(p_gift_ids) as g
  where g is not null and g > 0;

  if v_unique_ids is null or array_length(v_unique_ids, 1) is null then
    return jsonb_build_object('ok', false, 'error', 'Nenhum presente válido informado.');
  end if;

  -- 2. Trava linhas em ordem determinística (evita deadlock e corrida concorrente)
  select count(*)
  into v_found_count
  from (
    select gift_id
    from public.gifts_catalog
    where gift_id = any(v_unique_ids)
    order by gift_id
    for update
  ) locked;

  if v_found_count <> array_length(v_unique_ids, 1) then
    return jsonb_build_object('ok', false, 'error', 'Um ou mais presentes não existem no catálogo.');
  end if;

  -- 3. Verifica se algum item não está disponível (ou reservado por outro token)
  select array_agg(gift_id)
  into v_conflicts
  from public.gifts_catalog
  where gift_id = any(v_unique_ids)
    and not (
      status = 'available'
      or (status = 'reserved' and reservation_token = p_reservation_token)
    );

  if v_conflicts is not null and array_length(v_conflicts, 1) > 0 then
    return jsonb_build_object(
      'ok', false,
      'code', 'GIFT_UNAVAILABLE',
      'unavailableGiftIds', v_conflicts,
      'error', 'Um ou mais presentes não estão mais disponíveis.'
    );
  end if;

  select coalesce(sum(price_cents), 0)
  into v_total_cents
  from public.gifts_catalog
  where gift_id = any(v_unique_ids);

  if v_total_cents <= 0 then
    return jsonb_build_object('ok', false, 'error', 'Presentes não encontrados no catálogo.');
  end if;

  -- 4. Cria pedido (PIX = pending até webhook aprovado; Presencial = in_person_announced)
  insert into public.gift_orders (
    reservation_token,
    buyer_name,
    buyer_whatsapp,
    delivery_method,
    gift_message,
    total_amount_cents,
    payment_status,
    gateway_provider,
    expires_at,
    paid_at
  )
  values (
    p_reservation_token,
    left(trim(p_buyer_name), 120),
    left(trim(coalesce(p_buyer_whatsapp, '')), 30),
    v_method,
    left(trim(coalesce(p_gift_message, '')), 500),
    v_total_cents,
    case when v_method = 'in_person' then 'in_person_announced' else 'pending' end,
    case when v_method = 'in_person' then 'presencial' else 'pix' end,
    v_expires_at,
    case when v_method = 'in_person' then now() else null end
  )
  returning id into v_order_id;

  insert into public.gift_order_items (order_id, gift_id, gift_name, unit_price_cents, quantity)
  select v_order_id, gift_id, name, price_cents, 1
  from public.gifts_catalog
  where gift_id = any(v_unique_ids);

  -- 5. Atualiza catálogo conforme modalidade
  if v_method = 'in_person' then
    update public.gifts_catalog
    set status = 'purchased',
        active_order_id = v_order_id,
        reservation_token = p_reservation_token,
        reserved_until = null,
        purchased_at = now(),
        buyer_name = left(trim(p_buyer_name), 120),
        buyer_whatsapp = left(trim(coalesce(p_buyer_whatsapp, '')), 30),
        delivery_method = 'in_person',
        quantity = 1,
        paid_amount_cents = price_cents,
        payment_status = 'in_person_announced',
        updated_at = now()
    where gift_id = any(v_unique_ids);
  else
    update public.gifts_catalog
    set status = 'reserved',
        active_order_id = v_order_id,
        reservation_token = p_reservation_token,
        reserved_until = v_expires_at,
        delivery_method = 'pix',
        quantity = 1,
        payment_status = 'pending',
        updated_at = now()
    where gift_id = any(v_unique_ids);
  end if;

  return jsonb_build_object(
    'ok', true,
    'orderId', v_order_id,
    'deliveryMethod', v_method,
    'totalAmountCents', v_total_cents,
    'expiresAt', v_expires_at
  );
end;
$$;

revoke execute on function public.reserve_gifts_for_checkout(integer[], text, text, text, integer, text, text) from public, anon, authenticated;
grant execute on function public.reserve_gifts_for_checkout(integer[], text, text, text, integer, text, text) to service_role;

-- C. Processamento idempotente e à prova de corrida de webhook de pagamento
create or replace function public.confirm_gift_payment_webhook(
  p_provider text,
  p_provider_event_id text,
  p_order_id uuid,
  p_payment_status text,
  p_gateway_payment_id text default null,
  p_payload jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.gift_orders%rowtype;
  v_inserted_id uuid;
  v_already_sold integer[];
begin
  -- 1. Valida existência do pedido antes de gravar evento (evita envenenamento de idempotência)
  select * into v_order
  from public.gift_orders
  where id = p_order_id
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Pedido não encontrado.');
  end if;

  -- 2. Trava linhas do catálogo em ordem determinística antes de mutar
  perform 1
  from public.gifts_catalog g
  join public.gift_order_items oi on oi.gift_id = g.gift_id
  where oi.order_id = p_order_id
  order by g.gift_id
  for update;

  -- 3. Idempotência por (provider, provider_event_id)
  insert into public.payment_webhook_events (provider, provider_event_id, order_id, event_status, payload)
  values (p_provider, p_provider_event_id, p_order_id, p_payment_status, coalesce(p_payload, '{}'::jsonb))
  on conflict (provider, provider_event_id) do nothing
  returning id into v_inserted_id;

  if v_inserted_id is null then
    return jsonb_build_object('ok', true, 'idempotentReplay', true);
  end if;

  -- Evita rebaixar pedido já aprovado
  if v_order.payment_status = 'approved' then
    return jsonb_build_object('ok', true, 'alreadyApproved', true);
  end if;

  if p_payment_status = 'approved' then
    -- Impede sobrescrever presente já comprado por outro pedido (race pós-expiração)
    select array_agg(g.gift_id)
    into v_already_sold
    from public.gifts_catalog g
    join public.gift_order_items oi on oi.gift_id = g.gift_id
    where oi.order_id = p_order_id
      and g.status = 'purchased'
      and g.active_order_id is distinct from p_order_id;

    if v_already_sold is not null and array_length(v_already_sold, 1) > 0 then
      return jsonb_build_object(
        'ok', false,
        'code', 'GIFT_ALREADY_SOLD',
        'conflictGiftIds', v_already_sold,
        'error', 'Um ou mais itens já foram adquiridos em outro pedido confirmado.'
      );
    end if;

    update public.gift_orders
    set payment_status = 'approved',
        gateway_payment_id = coalesce(p_gateway_payment_id, gateway_payment_id),
        paid_at = now(),
        updated_at = now()
    where id = p_order_id;

    update public.gifts_catalog g
    set status = 'purchased',
        active_order_id = p_order_id,
        reserved_until = null,
        purchased_at = now(),
        buyer_name = v_order.buyer_name,
        buyer_whatsapp = v_order.buyer_whatsapp,
        delivery_method = v_order.delivery_method,
        quantity = oi.quantity,
        paid_amount_cents = oi.unit_price_cents * oi.quantity,
        payment_status = 'approved',
        updated_at = now()
    from public.gift_order_items oi
    where oi.order_id = p_order_id
      and oi.gift_id = g.gift_id;

    return jsonb_build_object('ok', true, 'status', 'purchased');
  elsif p_payment_status in ('rejected', 'cancelled', 'expired') then
    update public.gift_orders
    set payment_status = p_payment_status,
        gateway_payment_id = coalesce(p_gateway_payment_id, gateway_payment_id),
        updated_at = now()
    where id = p_order_id;

    update public.gifts_catalog g
    set status = 'available',
        active_order_id = null,
        reservation_token = null,
        reserved_until = null,
        payment_status = null,
        delivery_method = null,
        quantity = null,
        updated_at = now()
    from public.gift_order_items oi
    where oi.order_id = p_order_id
      and oi.gift_id = g.gift_id
      and g.status = 'reserved'
      and g.active_order_id = p_order_id;

    return jsonb_build_object('ok', true, 'status', 'released');
  end if;

  return jsonb_build_object('ok', true, 'status', 'pending');
end;
$$;

revoke execute on function public.confirm_gift_payment_webhook(text, text, uuid, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.confirm_gift_payment_webhook(text, text, uuid, text, text, jsonb) to service_role;

-- D. Restauração administrativa manual (limpa PII atual do catálogo e preserva gift_orders intacto)
create or replace function public.admin_restore_gift_to_available(
  p_gift_id integer,
  p_reason text default 'Restaurado manualmente pelo administrador',
  p_admin_username text default 'admin'
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_prev_order uuid;
begin
  select active_order_id into v_prev_order
  from public.gifts_catalog
  where gift_id = p_gift_id
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Presente não encontrado.');
  end if;

  insert into public.gift_admin_audit (gift_id, previous_order_id, admin_username, action, reason)
  values (p_gift_id, v_prev_order, coalesce(p_admin_username, 'admin'), 'restore_to_available', coalesce(p_reason, ''));

  update public.gifts_catalog
  set status = 'available',
      active_order_id = null,
      reservation_token = null,
      reserved_until = null,
      purchased_at = null,
      buyer_name = null,
      buyer_whatsapp = null,
      quantity = null,
      delivery_method = null,
      paid_amount_cents = null,
      payment_status = null,
      updated_at = now()
  where gift_id = p_gift_id;

  return jsonb_build_object('ok', true, 'giftId', p_gift_id, 'status', 'available');
end;
$$;

revoke execute on function public.admin_restore_gift_to_available(integer, text, text) from public, anon, authenticated;
grant execute on function public.admin_restore_gift_to_available(integer, text, text) to service_role;

-- Habilita atualização em tempo real via Supabase Realtime
do $$
begin
  alter publication supabase_realtime add table public.gift_orders;
exception
  when duplicate_object then null;
end $$;
