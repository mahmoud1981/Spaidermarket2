-- Spider Market Stage 2: role hardening and secure order creation
-- Run AFTER supabase/schema.sql in Supabase SQL Editor.

-- Browser-supplied metadata can request a merchant application, never a privileged role.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''), 'customer')
  on conflict (id) do nothing;

  if new.raw_user_meta_data->>'account_type' = 'merchant' then
    insert into public.merchant_applications
      (user_id, business_name, contact_phone, business_type, city)
    values (
      new.id,
      coalesce(nullif(new.raw_user_meta_data->>'business_name',''), 'طلب تاجر'),
      nullif(new.raw_user_meta_data->>'contact_phone',''),
      nullif(new.raw_user_meta_data->>'business_type',''),
      nullif(new.raw_user_meta_data->>'city','')
    ) on conflict (user_id) do nothing;
  end if;
  return new;
end;
$$;

-- Approved applicants may create a pending store owned by themselves.
drop policy if exists "approved merchant creates own store" on public.stores;
create policy "approved merchant creates own store"
on public.stores for insert to authenticated
with check (
  owner_id = auth.uid() and status = 'pending'
  and exists (
    select 1 from public.merchant_applications a
    where a.user_id = auth.uid() and a.status = 'approved'
  )
);

alter table public.orders
  add column if not exists delivery_fee numeric(12,3) not null default 0 check (delivery_fee >= 0),
  add column if not exists total_amount numeric(12,3) not null default 0 check (total_amount >= 0);

create table if not exists public.platform_settings (
  setting_key text primary key,
  setting_value jsonb not null,
  updated_at timestamptz not null default now()
);
insert into public.platform_settings(setting_key, setting_value)
values ('default_commission_rate', '0.05'::jsonb)
on conflict (setting_key) do nothing;
alter table public.platform_settings enable row level security;

-- Called only by the trusted Edge Function using the service-role key.
create or replace function public.create_order_secure(
  p_customer_id uuid, p_items jsonb, p_delivery_address jsonb
) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_order_id uuid;
  v_item jsonb;
  v_product public.products%rowtype;
  v_qty integer;
  v_subtotal numeric(12,3) := 0;
  v_commission numeric(12,3);
  v_currency char(3);
  v_rate numeric(8,6);
begin
  if p_customer_id is null then raise exception 'UNAUTHORIZED'; end if;
  if jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) < 1
     or jsonb_array_length(p_items) > 50 then
    raise exception 'INVALID_ITEMS';
  end if;

  select coalesce((setting_value #>> '{}')::numeric, 0.05)
    into v_rate from public.platform_settings
    where setting_key = 'default_commission_rate';
  v_rate := coalesce(v_rate, 0.05);
  if v_rate < 0 or v_rate > 0.30 then raise exception 'INVALID_COMMISSION_CONFIGURATION'; end if;

  -- Lock all requested product rows in stable order before validating stock.
  perform p.id from public.products p
  where p.id in (select distinct (x->>'product_id')::uuid from jsonb_array_elements(p_items) x)
  order by p.id for update;

  for v_item in select value from jsonb_array_elements(p_items) loop
    if coalesce((v_item->>'quantity')::integer, 0) < 1
       or (v_item->>'quantity')::integer > 1000 then
      raise exception 'INVALID_QUANTITY';
    end if;

    select p.* into v_product
    from public.products p join public.stores s on s.id = p.store_id
    where p.id = (v_item->>'product_id')::uuid
      and p.is_active = true and s.status = 'active';
    if not found then raise exception 'PRODUCT_UNAVAILABLE'; end if;

    v_qty := (v_item->>'quantity')::integer;
    if v_product.stock_quantity < v_qty then raise exception 'INSUFFICIENT_STOCK'; end if;
    if v_currency is null then v_currency := v_product.currency;
    elsif v_currency <> v_product.currency then raise exception 'MIXED_CURRENCIES_NOT_SUPPORTED';
    end if;
    v_subtotal := v_subtotal + (v_product.price * v_qty);
  end loop;

  v_commission := round(v_subtotal * v_rate, 3);
  insert into public.orders
    (customer_id, currency, subtotal, commission_total, delivery_address, total_amount)
  values (p_customer_id, v_currency, v_subtotal, v_commission, p_delivery_address, v_subtotal)
  returning id into v_order_id;

  for v_item in select value from jsonb_array_elements(p_items) loop
    v_qty := (v_item->>'quantity')::integer;
    select p.* into v_product from public.products p
    where p.id = (v_item->>'product_id')::uuid;

    update public.products
      set stock_quantity = stock_quantity - v_qty, updated_at = now()
      where id = v_product.id and stock_quantity >= v_qty;
    if not found then raise exception 'INSUFFICIENT_STOCK'; end if;

    insert into public.order_items
      (order_id, product_id, store_id, quantity, unit_price, currency)
    values (v_order_id, v_product.id, v_product.store_id, v_qty, v_product.price, v_product.currency);
  end loop;
  return v_order_id;
end;
$$;

revoke all on function public.create_order_secure(uuid, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.create_order_secure(uuid, jsonb, jsonb) to service_role;

create index if not exists idx_merchant_applications_status_created on public.merchant_applications(status, created_at desc);
create index if not exists idx_stores_owner on public.stores(owner_id);
create index if not exists idx_products_store_active on public.products(store_id, is_active);
create index if not exists idx_orders_customer_created on public.orders(customer_id, created_at desc);
create index if not exists idx_order_items_order on public.order_items(order_id);
