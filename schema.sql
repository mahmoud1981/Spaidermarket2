-- Spider Market: قاعدة البيانات الأساسية (Supabase / PostgreSQL)
-- نفّذ هذا الملف كاملاً من SQL Editor داخل مشروع Supabase.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  role text not null default 'customer' check (role in ('customer','merchant','admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.merchant_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  business_name text not null,
  contact_phone text,
  business_type text,
  city text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  admin_notes text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create table if not exists public.stores (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  description text,
  status text not null default 'pending' check (status in ('pending','active','suspended')),
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name_ar text not null,
  name_en text,
  is_active boolean not null default true
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  description text,
  price numeric(12,3) not null check (price >= 0),
  currency char(3) not null default 'JOD',
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id),
  status text not null default 'pending' check (status in ('pending','confirmed','processing','shipped','delivered','cancelled')),
  currency char(3) not null default 'JOD',
  subtotal numeric(12,3) not null default 0 check (subtotal >= 0),
  commission_total numeric(12,3) not null default 0 check (commission_total >= 0),
  delivery_address jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id),
  store_id uuid not null references public.stores(id),
  quantity integer not null check (quantity > 0),
  unit_price numeric(12,3) not null check (unit_price >= 0),
  currency char(3) not null default 'JOD'
);

-- الملف المالي دفتر قيود فقط. لا يمثل حساب أموال أو حفظ أصول أو محفظة قابلة للسحب.
create table if not exists public.wallet_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id),
  currency char(3) not null,
  entry_type text not null check (entry_type in ('sale','commission','refund','adjustment')),
  amount numeric(14,3) not null,
  reference_type text,
  reference_id uuid,
  created_at timestamptz not null default now()
);

-- إنشاء ملف مستخدم تلقائياً عند التسجيل.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name',''),
    case when new.raw_user_meta_data->>'role' = 'merchant' then 'merchant' else 'customer' end
  ) on conflict (id) do nothing;
  if new.raw_user_meta_data->>'role' = 'merchant' then
    insert into public.merchant_applications (user_id, business_name, contact_phone)
    values (
      new.id,
      coalesce(nullif(new.raw_user_meta_data->>'business_name',''), 'طلب تاجر'),
      nullif(new.raw_user_meta_data->>'contact_phone','')
    ) on conflict (user_id) do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.merchant_applications enable row level security;
alter table public.stores enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.wallet_ledger enable row level security;

-- الملف الشخصي: المستخدم يرى ويعدل اسمه فقط، ولا يستطيع تغيير دوره.
create policy "profile read own" on public.profiles for select to authenticated using (auth.uid() = id);
create or replace function public.prevent_profile_role_change()
returns trigger language plpgsql as $$
begin
  if new.role <> old.role then
    raise exception 'Profile role cannot be changed by the account owner';
  end if;
  new.updated_at = now();
  return new;
end;
$$;
drop trigger if exists prevent_profile_role_change_trigger on public.profiles;
create trigger prevent_profile_role_change_trigger before update on public.profiles
for each row execute procedure public.prevent_profile_role_change();
create policy "profile update own name" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- طلب التاجر: المستخدم ينشئ ويقرأ طلبه، ولا يستطيع تغيير حالة المراجعة.
create policy "merchant application read own" on public.merchant_applications for select to authenticated using (auth.uid() = user_id);
create policy "merchant application create own" on public.merchant_applications for insert to authenticated with check (auth.uid() = user_id and status = 'pending');

-- المتاجر: عرض المتاجر النشطة للعامة، والمالك يقرأ متجره.
create policy "active stores public read" on public.stores for select to anon, authenticated using (status = 'active' or owner_id = auth.uid());

-- الفئات النشطة عامة.
create policy "active categories public read" on public.categories for select to anon, authenticated using (is_active = true);

-- المنتجات النشطة عامة؛ المالك يستطيع رؤية منتجات متجره وإدارتها.
create policy "active products public read" on public.products for select to anon, authenticated using (is_active = true or exists (select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid()));
create policy "store owner insert products" on public.products for insert to authenticated with check (exists (select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid()));
create policy "store owner update products" on public.products for update to authenticated using (exists (select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid())) with check (exists (select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid()));

-- الطلبات: العميل يرى طلباته، ولا يسمح للمتصفح بإضافة طلبات مباشرة في هذه المرحلة.
create policy "customer reads own orders" on public.orders for select to authenticated using (customer_id = auth.uid());
create policy "customer reads own order items" on public.order_items for select to authenticated using (exists (select 1 from public.orders o where o.id = order_id and o.customer_id = auth.uid()));

-- قيود المحفظة للقراءة فقط لصاحبها؛ الإدخال يجب أن يتم من خادم موثوق لاحقاً.
create policy "user reads own ledger" on public.wallet_ledger for select to authenticated using (user_id = auth.uid());

-- لا توجد سياسة كتابة عامة لطلبات الشراء أو دفتر المحفظة. تُضاف واجهة خادم موثوقة لاحقاً.
