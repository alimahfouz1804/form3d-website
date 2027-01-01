-- Form3D database: shop catalogue, orders and settings.
-- Everyone may read the visible catalogue. Only the people in private.admins may change anything or read orders.

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

create table private.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now()
);
alter table private.admins enable row level security;

create function private.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from private.admins where user_id = (select auth.uid())) $$;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to anon, authenticated;

-- ---------- catalogue ----------
create table public.categories (
  id bigint generated always as identity primary key,
  name text not null unique check (length(trim(name)) between 1 and 60),
  text text not null default '' check (length(text) <= 300),
  soon boolean not null default false,
  position int not null default 0
);

create table public.types (
  id bigint generated always as identity primary key,
  category_id bigint not null references public.categories (id) on delete cascade,
  name text not null unique check (length(trim(name)) between 1 and 60),
  text text not null default '' check (length(text) <= 80),
  background text not null default '#bfe3ff' check (background ~ '^#[0-9a-fA-F]{6}$'),
  position int not null default 0
);
create index on public.types (category_id);

create table public.products (
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(id) <= 80),
  type_id bigint not null references public.types (id) on delete restrict,
  name text not null check (length(trim(name)) between 1 and 80),
  description text not null default '' check (length(description) <= 2000),
  search text not null default '' check (length(search) <= 300),
  price numeric(10,2) check (price >= 0),                        -- empty = "Ask for price"
  engrave numeric(10,2) check (engrave >= 0),                    -- empty = no name on the piece
  availability text not null default 'Made to order' check (availability in ('Made to order', 'In stock')),
  background text not null default '#bfe3ff' check (background ~ '^#[0-9a-fA-F]{6}$'),
  photos text[] not null default '{}' check (array_to_string(photos, '|') ~ '^[A-Za-z0-9._:/|-]*$'),
  sizes jsonb not null default '[]' check (jsonb_typeof(sizes) = 'array'),       -- [["12 x 14 cm", 0], ["18 x 21 cm", 14]]
  colors jsonb not null default '[]' check (jsonb_typeof(colors) = 'array'),     -- [["Stone", "#b9b6ad"]]
  materials text[] not null default '{}',
  home boolean not null default false,
  featured boolean not null default false,
  hidden boolean not null default false,
  position int not null default 0,
  added date not null default current_date,
  check (hidden or cardinality(photos) > 0)
);
create index on public.products (type_id);

create table public.settings (
  id int primary key default 1 check (id = 1),
  data jsonb not null default '{}' check (jsonb_typeof(data) = 'object')
);

-- ---------- orders ----------
create table public.orders (
  id uuid primary key,                       -- made by the customer's browser, so pressing the button twice updates one order
  ref text not null check (ref ~ '^F3D-[0-9]{4}-[0-9]{4}$'),
  created_at timestamptz not null default now(),
  name text not null check (length(name) between 2 and 60),
  phone text not null check (length(phone) between 7 and 24),
  area text not null default '' check (length(area) <= 80),
  link text not null default '' check (length(link) <= 300 and (link = '' or link ~* '^https?://')),
  note text not null default '' check (length(note) <= 600),
  photo boolean not null default false,
  items jsonb not null,
  total numeric(10,2) not null,              -- worked out here from the product table, never taken from the browser
  status text not null default 'new' check (status in ('new', 'confirmed', 'printing', 'ready', 'delivered', 'cancelled')),
  owner_note text not null default '' check (length(owner_note) <= 1000)
);
create index on public.orders (created_at desc);

-- ---------- who may do what ----------
alter table public.categories enable row level security;
alter table public.types enable row level security;
alter table public.products enable row level security;
alter table public.settings enable row level security;
alter table public.orders enable row level security;

revoke all on public.categories, public.types, public.products, public.settings, public.orders from anon, authenticated;
grant select on public.categories, public.types, public.products, public.settings to anon, authenticated;
grant insert, update, delete on public.categories, public.types, public.products to authenticated;
grant update on public.settings to authenticated;
grant select, delete on public.orders to authenticated;
grant update (status, owner_note) on public.orders to authenticated;

create policy "everyone reads" on public.categories for select to anon, authenticated using (true);
create policy "everyone reads" on public.types for select to anon, authenticated using (true);
create policy "everyone reads" on public.settings for select to anon, authenticated using (true);
create policy "everyone reads visible products" on public.products for select to anon, authenticated using (not hidden or (select private.is_admin()));

create policy "owner adds" on public.categories for insert to authenticated with check ((select private.is_admin()));
create policy "owner changes" on public.categories for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "owner deletes" on public.categories for delete to authenticated using ((select private.is_admin()));
create policy "owner adds" on public.types for insert to authenticated with check ((select private.is_admin()));
create policy "owner changes" on public.types for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "owner deletes" on public.types for delete to authenticated using ((select private.is_admin()));
create policy "owner adds" on public.products for insert to authenticated with check ((select private.is_admin()));
create policy "owner changes" on public.products for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "owner deletes" on public.products for delete to authenticated using ((select private.is_admin()));
create policy "owner changes" on public.settings for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "owner reads" on public.orders for select to authenticated using ((select private.is_admin()));
create policy "owner changes" on public.orders for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "owner deletes" on public.orders for delete to authenticated using ((select private.is_admin()));

-- ---------- what the website asks for ----------
-- the whole shop in one answer
create function public.shop() returns json
language sql stable security invoker set search_path = ''
as $$
  select json_build_object(
    'settings', (select data from public.settings where id = 1),
    'categories', (select coalesce(json_agg(json_build_object('name', c.name, 'text', c.text, 'soon', c.soon,
        'types', (select coalesce(json_agg(json_build_object('name', t.name, 'text', t.text, 'background', t.background) order by t.position, t.id), '[]')
                  from public.types t where t.category_id = c.id)) order by c.position, c.id), '[]') from public.categories c),
    'products', (select coalesce(json_agg(json_build_object('id', p.id, 'name', p.name, 'type', t.name, 'price', p.price, 'added', p.added,
        'availability', p.availability, 'background', p.background, 'photos', p.photos, 'description', p.description, 'search', p.search,
        'sizes', p.sizes, 'colors', p.colors, 'materials', p.materials, 'engrave', p.engrave, 'home', p.home, 'featured', p.featured)
        order by p.position, p.added, p.id), '[]')
      from public.products p join public.types t on t.id = p.type_id where not p.hidden))
$$;
revoke all on function public.shop() from public;
grant execute on function public.shop() to anon, authenticated;

-- tells the dashboard whether the signed-in person is an owner
create function public.am_i_owner() returns boolean
language sql stable security invoker set search_path = ''
as $$ select private.is_admin() $$;
revoke all on function public.am_i_owner() from public, anon;
grant execute on function public.am_i_owner() to authenticated;

-- saves an order when the customer presses "Order via WhatsApp"
create function public.place_order(o jsonb) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  line jsonb; p public.products; qty int; extra numeric; unit numeric; engraved text; picked text;
  done jsonb := '[]'; sum numeric := 0;
begin
  if jsonb_typeof(o -> 'items') is distinct from 'array' or jsonb_array_length(o -> 'items') not between 1 and 50 then
    raise exception 'The order has no products';
  end if;
  -- a flood of false orders must not fill the database; the customer's WhatsApp message still works
  if (select count(*) from public.orders where created_at > now() - interval '1 hour') >= 100
     or (select count(*) from public.orders where phone = trim(o ->> 'phone') and created_at > now() - interval '1 hour') >= 10 then
    raise exception 'Too many orders, please try later';
  end if;

  for line in select * from jsonb_array_elements(o -> 'items') loop
    select * into p from public.products where id = line ->> 'id' and not hidden and price is not null;
    if not found then raise exception 'Unknown product'; end if;
    qty := (line ->> 'qty')::int;
    if qty is null or qty not between 1 and 99 then raise exception 'Wrong quantity'; end if;
    extra := 0; picked := '';
    if jsonb_array_length(p.sizes) > 0 then
      select s ->> 0, (s ->> 1)::numeric into picked, extra from jsonb_array_elements(p.sizes) s where s ->> 0 = line ->> 'size';
      if picked is null then raise exception 'Unknown size'; end if;
    end if;
    engraved := case when p.engrave is null then '' else left(coalesce(line ->> 'engrave', ''), 24) end;
    unit := p.price + extra + case when engraved <> '' then p.engrave else 0 end;
    sum := sum + unit * qty;
    done := done || jsonb_build_object('id', p.id, 'name', p.name, 'qty', qty, 'size', picked,
      'color', left(coalesce(line ->> 'color', ''), 60), 'material', left(coalesce(line ->> 'material', ''), 60),
      'engrave', engraved, 'unit', unit, 'photo', p.photos[1], 'background', p.background);
  end loop;

  insert into public.orders as old (id, ref, name, phone, area, link, note, photo, items, total)
  values ((o ->> 'id')::uuid, o ->> 'ref', trim(o ->> 'name'), trim(o ->> 'phone'), coalesce(trim(o ->> 'area'), ''),
    coalesce(trim(o ->> 'link'), ''), coalesce(trim(o ->> 'note'), ''), coalesce((o ->> 'photo')::boolean, false), done, sum)
  on conflict (id) do update set name = excluded.name, phone = excluded.phone, area = excluded.area, link = excluded.link,
    note = excluded.note, photo = excluded.photo, items = excluded.items, total = excluded.total
    where old.status = 'new';
end $$;
revoke all on function public.place_order(jsonb) from public;
grant execute on function public.place_order(jsonb) to anon, authenticated;

-- ---------- product photos ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 3145728, array['image/webp', 'image/png', 'image/jpeg']);
create policy "owner sees photos" on storage.objects for select to authenticated using (bucket_id = 'photos' and (select private.is_admin()));
create policy "owner adds photos" on storage.objects for insert to authenticated with check (bucket_id = 'photos' and (select private.is_admin()));
create policy "owner deletes photos" on storage.objects for delete to authenticated using (bucket_id = 'photos' and (select private.is_admin()));
