-- Solo store — database schema.
--
-- Run this once on a fresh Supabase project (SQL editor, or `supabase db push`),
-- then run seed.sql to load the shop's catalogue.
--
-- Money is stored in piastres (EGP * 100) as integers, so no price ever passes
-- through a float. Delivery rules live in the database as well as in
-- src/lib/pricing.ts, and place_order() is the authority: if the two disagree,
-- the order is refused rather than charged at the wrong total.

-- gen_random_uuid() is built into Postgres 13+, so no extension is required.

-- ---------------------------------------------------------------- types

create type public.product_kind as enum ('single', 'bundle');
create type public.delivery_area as enum ('inside', 'outside');
create type public.payment_method as enum ('cod', 'card');
create type public.order_status as enum ('pending', 'confirmed', 'out_for_delivery', 'delivered', 'cancelled');
create type public.payment_status as enum ('unpaid', 'paid', 'failed', 'refunded');

-- ---------------------------------------------------------------- catalogue

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  kind public.product_kind not null default 'single',
  category text not null,
  image text,
  name_ar text not null,
  name_en text not null,
  spec_ar text,
  spec_en text,
  blurb_ar text not null default '',
  blurb_en text not null default '',
  best_seller boolean not null default false,
  sort integer not null default 0,
  parts_total_cents integer,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  sku text not null unique,
  label_ar text not null,
  label_en text not null,
  price_cents integer not null check (price_cents > 0),
  stock integer not null default 0 check (stock >= 0),
  is_default boolean not null default false,
  sort integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index product_variants_product_idx on public.product_variants (product_id);

-- What is inside a box, so a box can be priced against its parts and, later,
-- have its contents taken out of stock.
create table public.bundle_items (
  bundle_product_id uuid not null references public.products (id) on delete cascade,
  item_sku text not null references public.product_variants (sku) on update cascade,
  quantity integer not null default 1 check (quantity > 0),
  primary key (bundle_product_id, item_sku)
);

create table public.delivery_rules (
  id integer primary key default 1 check (id = 1),
  inside_cents integer not null check (inside_cents >= 0),
  outside_cents integer not null check (outside_cents >= 0),
  free_over_cents integer not null check (free_over_cents >= 0),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- orders

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  user_id uuid references auth.users (id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  area public.delivery_area not null,
  address text not null,
  note text,
  payment_method public.payment_method not null default 'cod',
  subtotal_cents integer not null default 0 check (subtotal_cents >= 0),
  delivery_cents integer not null default 0 check (delivery_cents >= 0),
  total_cents integer not null default 0 check (total_cents >= 0),
  currency text not null default 'EGP',
  status public.order_status not null default 'pending',
  payment_status public.payment_status not null default 'unpaid',
  paymob_order_id text,
  paymob_intention_id text,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint orders_total_matches check (total_cents = subtotal_cents + delivery_cents)
);

create index orders_user_idx on public.orders (user_id, created_at desc);
create index orders_created_idx on public.orders (created_at desc);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  variant_id uuid references public.product_variants (id) on delete set null,
  sku text not null,
  name_ar text not null,
  name_en text not null,
  variant_label_ar text not null,
  variant_label_en text not null,
  unit_price_cents integer not null check (unit_price_cents >= 0),
  quantity integer not null check (quantity > 0),
  line_total_cents integer not null check (line_total_cents = unit_price_cents * quantity)
);

create index order_items_order_idx on public.order_items (order_id);

-- One row per callback Paymob sends, so a retried callback can never apply
-- twice. The unique key is the provider's own event id.
create table public.payment_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null default 'paymob',
  provider_event_id text not null,
  order_id uuid references public.orders (id) on delete set null,
  kind text not null,
  amount_cents integer,
  success boolean,
  payload jsonb not null,
  received_at timestamptz not null default now(),
  unique (provider, provider_event_id)
);

-- ---------------------------------------------------------------- updated_at

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();
create trigger product_variants_touch before update on public.product_variants
  for each row execute function public.touch_updated_at();
create trigger orders_touch before update on public.orders
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------- place_order
--
-- The only way an order gets created. It prices the cart itself, locks each
-- variant row while it takes stock out, and refuses the whole order if any
-- line is unknown or short. Called with the service role from the API route,
-- never from the browser.

create or replace function public.place_order(
  p_reference text,
  p_user_id uuid,
  p_customer_name text,
  p_customer_phone text,
  p_area text,
  p_address text,
  p_note text,
  p_payment_method text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_order public.orders;
  v_item jsonb;
  v_sku text;
  v_qty integer;
  v_variant record;
  v_rules public.delivery_rules;
  v_subtotal integer := 0;
  v_delivery integer := 0;
begin
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'empty_order' using errcode = '22023';
  end if;

  if jsonb_array_length(p_items) > 40 then
    raise exception 'too_many_lines' using errcode = '22023';
  end if;

  select * into v_rules from public.delivery_rules where id = 1;
  if not found then
    raise exception 'delivery_rules_missing' using errcode = 'P0001';
  end if;

  insert into public.orders (reference, user_id, customer_name, customer_phone, area, address, note, payment_method)
  values (
    p_reference,
    p_user_id,
    p_customer_name,
    p_customer_phone,
    p_area::public.delivery_area,
    p_address,
    nullif(p_note, ''),
    p_payment_method::public.payment_method
  )
  returning * into v_order;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_sku := v_item ->> 'sku';
    v_qty := coalesce((v_item ->> 'quantity')::integer, 0);

    if v_qty < 1 or v_qty > 20 then
      raise exception 'bad_quantity:%', v_sku using errcode = '22023';
    end if;

    select v.id, v.price_cents, v.stock, v.label_ar, v.label_en, p.name_ar, p.name_en
      into v_variant
      from public.product_variants v
      join public.products p on p.id = v.product_id
     where v.sku = v_sku
       and p.is_active
       for update of v;

    if v_variant.id is null then
      raise exception 'unknown_item:%', v_sku using errcode = 'P0002';
    end if;

    if v_variant.stock < v_qty then
      raise exception 'out_of_stock:%', v_sku using errcode = 'P0001';
    end if;

    insert into public.order_items (
      order_id, variant_id, sku, name_ar, name_en,
      variant_label_ar, variant_label_en, unit_price_cents, quantity, line_total_cents
    ) values (
      v_order.id, v_variant.id, v_sku, v_variant.name_ar, v_variant.name_en,
      v_variant.label_ar, v_variant.label_en, v_variant.price_cents, v_qty,
      v_variant.price_cents * v_qty
    );

    update public.product_variants set stock = stock - v_qty where id = v_variant.id;

    v_subtotal := v_subtotal + (v_variant.price_cents * v_qty);
  end loop;

  v_delivery := case
    when p_area = 'inside' and v_subtotal >= v_rules.free_over_cents then 0
    when p_area = 'inside' then v_rules.inside_cents
    else v_rules.outside_cents
  end;

  update public.orders
     set subtotal_cents = v_subtotal,
         delivery_cents = v_delivery,
         total_cents = v_subtotal + v_delivery
   where id = v_order.id
  returning * into v_order;

  return jsonb_build_object(
    'id', v_order.id,
    'reference', v_order.reference,
    'subtotal_cents', v_order.subtotal_cents,
    'delivery_cents', v_order.delivery_cents,
    'total_cents', v_order.total_cents,
    'status', v_order.status,
    'payment_status', v_order.payment_status
  );
end;
$$;

revoke all on function public.place_order(text, uuid, text, text, text, text, text, text, jsonb) from public;
revoke all on function public.place_order(text, uuid, text, text, text, text, text, text, jsonb) from anon, authenticated;

-- ---------------------------------------------------------------- row level security
--
-- The catalogue is public to read. Orders are readable by their owner and
-- nobody else. There is deliberately no insert or update policy on orders:
-- orders are written only by the API route through the service role.

alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.bundle_items enable row level security;
alter table public.delivery_rules enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payment_events enable row level security;

create policy products_public_read on public.products
  for select using (is_active);

create policy product_variants_public_read on public.product_variants
  for select using (true);

create policy bundle_items_public_read on public.bundle_items
  for select using (true);

create policy delivery_rules_public_read on public.delivery_rules
  for select using (true);

create policy orders_read_own on public.orders
  for select using (auth.uid() = user_id);

create policy order_items_read_own on public.order_items
  for select using (
    exists (
      select 1 from public.orders o
       where o.id = order_items.order_id
         and o.user_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------- staff and the order board
--
-- Who may see every order and move it along. Membership is one row per person
-- in public.staff, and it is checked on the server for every admin request;
-- hiding a link in the UI is not what protects this. Add the owner by hand:
--
--   insert into public.staff (user_id) select id from auth.users where email = 'owner@example.com';

create table public.staff (
  user_id uuid primary key references auth.users (id) on delete cascade,
  note text,
  created_at timestamptz not null default now()
);

alter table public.staff enable row level security;

-- A signed-in person may check whether they are staff. Nobody can add
-- themselves: there is no insert policy, so only the service role (or the SQL
-- editor) can grant it.
create policy staff_read_self on public.staff
  for select using (auth.uid() = user_id);

alter table public.orders add column stock_restored boolean not null default false;

create index orders_status_idx on public.orders (status, created_at desc);

-- ---------------------------------------------------------------- set_order_status
--
-- Moves one order along and keeps stock honest: cancelling puts the units back
-- on the shelf, exactly once. The row is locked for the duration, so two people
-- pressing cancel at the same time cannot restore the same stock twice.

create or replace function public.set_order_status(
  p_reference text,
  p_status text,
  p_actor uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_order public.orders;
  v_item record;
  v_allowed boolean := false;
begin
  if p_status not in ('pending', 'confirmed', 'out_for_delivery', 'delivered', 'cancelled') then
    raise exception 'bad_status:%', p_status using errcode = '22023';
  end if;

  select * into v_order from public.orders where reference = p_reference for update;
  if not found then
    raise exception 'unknown_order:%', p_reference using errcode = 'P0002';
  end if;

  -- Forward one step at a time, or cancel before it leaves the shop.
  v_allowed := case v_order.status
    when 'pending' then p_status in ('confirmed', 'cancelled')
    when 'confirmed' then p_status in ('out_for_delivery', 'cancelled')
    when 'out_for_delivery' then p_status in ('delivered', 'cancelled')
    else false
  end;

  if not v_allowed and p_status <> v_order.status::text then
    raise exception 'bad_transition:%->%', v_order.status, p_status using errcode = 'P0001';
  end if;

  if p_status = 'cancelled' and not v_order.stock_restored then
    for v_item in
      select variant_id, quantity from public.order_items where order_id = v_order.id and variant_id is not null
    loop
      update public.product_variants
         set stock = stock + v_item.quantity
       where id = v_item.variant_id;
    end loop;
  end if;

  update public.orders
     set status = p_status::public.order_status,
         stock_restored = case when p_status = 'cancelled' then true else stock_restored end
   where id = v_order.id
  returning * into v_order;

  return jsonb_build_object(
    'id', v_order.id,
    'reference', v_order.reference,
    'status', v_order.status,
    'payment_status', v_order.payment_status,
    'total_cents', v_order.total_cents,
    'stock_restored', v_order.stock_restored
  );
end;
$$;

revoke all on function public.set_order_status(text, text, uuid) from public;
revoke all on function public.set_order_status(text, text, uuid) from anon, authenticated;
