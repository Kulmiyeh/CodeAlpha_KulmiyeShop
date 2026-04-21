-- kulmiyeShop database schema
-- Run this in the Supabase SQL editor (or via `psql`) once per project.
-- Safe to re-run: uses IF NOT EXISTS / CREATE OR REPLACE where possible.

-- 1. Extensions
create extension if not exists "pgcrypto";

-- 2. Tables ------------------------------------------------------------------

create table if not exists public.profiles (
  id         uuid primary key references auth.users on delete cascade,
  name       text,
  email      text,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id                   bigint primary key,
  title                text not null,
  description          text,
  category             text,
  brand                text,
  price                numeric(10, 2) not null,
  discount_percentage  numeric(5, 2) default 0,
  rating               numeric(3, 2) default 0,
  stock                int default 0,
  thumbnail            text,
  images               jsonb,
  tags                 jsonb,
  created_at           timestamptz not null default now()
);
create index if not exists products_category_idx on public.products(category);
create index if not exists products_title_idx    on public.products using gin (to_tsvector('simple', title));

create table if not exists public.orders (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references auth.users on delete cascade,
  status            text not null default 'placed',
  subtotal          numeric(10, 2) not null,
  shipping          numeric(10, 2) not null default 0,
  tax               numeric(10, 2) not null default 0,
  total             numeric(10, 2) not null,
  shipping_address  jsonb,
  created_at        timestamptz not null default now()
);
create index if not exists orders_user_idx on public.orders(user_id);

create table if not exists public.order_items (
  id          bigserial primary key,
  order_id    uuid not null references public.orders on delete cascade,
  product_id  bigint not null references public.products,
  title       text not null,
  price       numeric(10, 2) not null,
  quantity    int not null,
  thumbnail   text
);
create index if not exists order_items_order_idx on public.order_items(order_id);

create table if not exists public.wishlist_items (
  user_id     uuid not null references auth.users on delete cascade,
  product_id  bigint not null references public.products on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, product_id)
);
create index if not exists wishlist_user_idx on public.wishlist_items(user_id);

-- 3. Row Level Security ------------------------------------------------------

alter table public.profiles       enable row level security;
alter table public.products       enable row level security;
alter table public.orders         enable row level security;
alter table public.order_items    enable row level security;
alter table public.wishlist_items enable row level security;

-- Profiles: a user can read / update their own row
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- Products: everyone (even anon) can read
drop policy if exists "products_read_all" on public.products;
create policy "products_read_all" on public.products
  for select using (true);

-- Orders: a user can read / create their own
drop policy if exists "orders_select_own" on public.orders;
create policy "orders_select_own" on public.orders
  for select using (auth.uid() = user_id);

drop policy if exists "orders_insert_own" on public.orders;
create policy "orders_insert_own" on public.orders
  for insert with check (auth.uid() = user_id);

-- Order items: readable/insertable via the user's own order
drop policy if exists "order_items_select_own" on public.order_items;
create policy "order_items_select_own" on public.order_items
  for select using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id and o.user_id = auth.uid()
    )
  );

drop policy if exists "order_items_insert_own" on public.order_items;
create policy "order_items_insert_own" on public.order_items
  for insert with check (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id and o.user_id = auth.uid()
    )
  );

-- Wishlist: user owns their rows
drop policy if exists "wishlist_select_own" on public.wishlist_items;
create policy "wishlist_select_own" on public.wishlist_items
  for select using (auth.uid() = user_id);

drop policy if exists "wishlist_insert_own" on public.wishlist_items;
create policy "wishlist_insert_own" on public.wishlist_items
  for insert with check (auth.uid() = user_id);

drop policy if exists "wishlist_delete_own" on public.wishlist_items;
create policy "wishlist_delete_own" on public.wishlist_items
  for delete using (auth.uid() = user_id);

-- 4. Auto-create a profile row whenever a new auth.users row is inserted

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.email
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
