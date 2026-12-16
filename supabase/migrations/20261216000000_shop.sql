-- Eye Ambassadors online store: products, orders, admin access and file storage.
-- Run with `npx supabase db push`, or paste into Supabase → SQL Editor → Run.

-- ─── Admins ─────────────────────────────────────────────────────────────────
-- A signed-in Supabase Auth user is an admin only if their id is in this table.
create table public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;
revoke all on public.admin_users from anon, authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_users where user_id = (select auth.uid())
  );
$$;
revoke execute on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated, service_role;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ─── Products ───────────────────────────────────────────────────────────────
create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 2 and 120),
  category text not null check (category in ('frames', 'sunglasses', 'contact-lenses')),
  description text not null default '',
  price integer not null check (price >= 0),                       -- whole naira
  compare_at_price integer check (compare_at_price is null or compare_at_price >= 0),
  images text[] not null default '{}',
  -- [{"name": "Single-vision lenses", "price": 15000, "rx": true}, ...]
  lens_options jsonb not null default '[]'::jsonb check (jsonb_typeof(lens_options) = 'array'),
  requires_prescription boolean not null default false,
  stock integer not null default 0 check (stock >= 0),
  is_active boolean not null default true,
  is_featured boolean not null default false,
  sort_order integer not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_listing_idx on public.products (is_active, category, sort_order);
create trigger products_updated_at before update on public.products
  for each row execute function public.set_updated_at();

alter table public.products enable row level security;
revoke all on public.products from anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;

create policy "Anyone can view active products" on public.products
  for select to anon, authenticated using (is_active);
create policy "Admins can view all products" on public.products
  for select to authenticated using ((select public.is_admin()));
create policy "Admins can add products" on public.products
  for insert to authenticated with check ((select public.is_admin()));
create policy "Admins can edit products" on public.products
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins can delete products" on public.products
  for delete to authenticated using ((select public.is_admin()));

-- ─── Orders ─────────────────────────────────────────────────────────────────
-- Orders are created only by the server (service role) at checkout, priced from the
-- products table. Admins can read them and change the fulfilment status only.
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  status text not null default 'pending_payment' check (
    status in ('pending_payment', 'paid', 'processing', 'ready', 'shipped', 'delivered', 'cancelled')
  ),
  customer_name text not null,
  email text not null,
  phone text not null,
  delivery_method text not null check (delivery_method in ('pickup', 'lagos', 'nationwide')),
  address text,
  city text,
  state text,
  notes text,
  prescription_mode text check (prescription_mode in ('upload', 'on-file', 'book-test')),
  prescription_path text,                                      -- object in the private "prescriptions" bucket
  subtotal integer not null check (subtotal >= 0),
  delivery_fee integer not null check (delivery_fee >= 0),
  total integer not null check (total >= 0),
  paid_at timestamptz,
  paystack_transaction jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index orders_created_idx on public.orders (created_at desc);
create trigger orders_updated_at before update on public.orders
  for each row execute function public.set_updated_at();

alter table public.orders enable row level security;
revoke all on public.orders from anon, authenticated;
grant select on public.orders to authenticated;
grant update (status) on public.orders to authenticated;

create policy "Admins can view orders" on public.orders
  for select to authenticated using ((select public.is_admin()));
create policy "Admins can update order status" on public.orders
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  option_name text,
  unit_price integer not null check (unit_price >= 0),
  quantity integer not null check (quantity between 1 and 100),
  line_total integer not null check (line_total >= 0),
  needs_prescription boolean not null default false
);
create index order_items_order_idx on public.order_items (order_id);
create index order_items_product_idx on public.order_items (product_id);

alter table public.order_items enable row level security;
revoke all on public.order_items from anon, authenticated;
grant select on public.order_items to authenticated;

create policy "Admins can view order items" on public.order_items
  for select to authenticated using ((select public.is_admin()));

-- ─── Payment confirmation ───────────────────────────────────────────────────
-- Called by the server after Paystack confirms a payment. Locks the order, checks the
-- amount, marks it paid and reduces stock, all in one transaction. Idempotent.
create or replace function public.mark_order_paid(
  p_reference text,
  p_amount_kobo bigint,
  p_currency text,
  p_transaction jsonb
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders%rowtype;
begin
  select * into v_order from public.orders where reference = p_reference for update;
  if not found then
    return 'not_found';
  end if;
  if v_order.paid_at is not null then
    return 'already_paid';
  end if;
  if p_currency <> 'NGN' or p_amount_kobo <> v_order.total::bigint * 100 then
    update public.orders set paystack_transaction = p_transaction where id = v_order.id;
    return 'amount_mismatch';
  end if;

  update public.orders
     set paid_at = now(),
         paystack_transaction = p_transaction,
         status = case when status = 'pending_payment' then 'paid' else status end
   where id = v_order.id;

  update public.products p
     set stock = greatest(p.stock - i.qty, 0)
    from (
      select product_id, sum(quantity)::int as qty
        from public.order_items
       where order_id = v_order.id and product_id is not null
       group by product_id
    ) i
   where p.id = i.product_id;

  return 'paid';
end;
$$;
revoke execute on function public.mark_order_paid(text, bigint, text, jsonb) from public, anon, authenticated;
grant execute on function public.mark_order_paid(text, bigint, text, jsonb) to service_role;

-- ─── File storage ───────────────────────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('product-images', 'product-images', true, 5242880,
   array['image/jpeg', 'image/png', 'image/webp']),
  ('prescriptions', 'prescriptions', false, 5242880,
   array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do nothing;

-- Product photos are public to read (public bucket); only admins can upload or delete.
-- (Deleting through the Storage API also needs a select policy.)
create policy "Admins can list product images" on storage.objects
  for select to authenticated
  using (bucket_id = 'product-images' and (select public.is_admin()));
create policy "Admins can upload product images" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'product-images' and (select public.is_admin()));
create policy "Admins can update product images" on storage.objects
  for update to authenticated
  using (bucket_id = 'product-images' and (select public.is_admin()));
create policy "Admins can delete product images" on storage.objects
  for delete to authenticated
  using (bucket_id = 'product-images' and (select public.is_admin()));
-- Prescriptions have no policies: only the server (service role) can read or write them,
-- and admins view them through short-lived signed links.
