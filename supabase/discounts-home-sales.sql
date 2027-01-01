-- Discounts, home page photos and sales numbers. Run after setup.sql.

-- ---------- discounts ----------
alter table public.products
  add column discount int check (discount between 1 and 90),      -- percent off; empty = none
  add column discount_until date;                                 -- last day, in Lebanon; empty = until it is removed

create function private.discount_now(percent int, until date) returns int
language sql stable set search_path = ''
as $$ select case when until is null or until >= (now() at time zone 'Asia/Beirut')::date then percent end $$;
revoke all on function private.discount_now(int, date) from public;
grant execute on function private.discount_now(int, date) to anon, authenticated;

-- ---------- home page ----------
-- a picture of its own for a group's tile; empty = the first product's photo. The other home page photos are in settings.
alter table public.types add column photo text check (photo ~ '^[A-Za-z0-9._:/-]+$' and length(photo) <= 300);

-- the whole shop in one answer, now with discounts and tile pictures
create or replace function public.shop() returns json
language sql stable security invoker set search_path = ''
as $$
  select json_build_object(
    'settings', (select data from public.settings where id = 1),
    'categories', (select coalesce(json_agg(json_build_object('name', c.name, 'text', c.text, 'soon', c.soon,
        'types', (select coalesce(json_agg(json_build_object('name', t.name, 'text', t.text, 'background', t.background, 'photo', t.photo) order by t.position, t.id), '[]')
                  from public.types t where t.category_id = c.id)) order by c.position, c.id), '[]') from public.categories c),
    'products', (select coalesce(json_agg(json_build_object('id', p.id, 'name', p.name, 'type', t.name, 'price', p.price, 'added', p.added,
        'availability', p.availability, 'background', p.background, 'photos', p.photos, 'description', p.description, 'search', p.search,
        'sizes', p.sizes, 'colors', p.colors, 'materials', p.materials, 'engrave', p.engrave, 'discount', private.discount_now(p.discount, p.discount_until), 'home', p.home, 'featured', p.featured)
        order by p.position, p.added, p.id), '[]')
      from public.products p join public.types t on t.id = p.type_id where not p.hidden))
$$;

-- the same rules as on the website: the discount is on the piece, not on the extra for a name
create or replace function public.place_order(o jsonb) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  line jsonb; p public.products; qty int; extra numeric; unit numeric; engraved text; picked text; cut int;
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
    cut := coalesce(private.discount_now(p.discount, p.discount_until), 0);
    unit := round((p.price + extra) * (100 - cut) / 100, 2) + case when engraved <> '' then p.engrave else 0 end;
    sum := sum + unit * qty;
    done := done || jsonb_build_object('id', p.id, 'name', p.name, 'qty', qty, 'size', picked,
      'color', left(coalesce(line ->> 'color', ''), 60), 'material', left(coalesce(line ->> 'material', ''), 60),
      'engrave', engraved, 'unit', unit, 'discount', cut, 'photo', p.photos[1], 'background', p.background);
  end loop;

  insert into public.orders as old (id, ref, name, phone, area, link, note, photo, items, total)
  values ((o ->> 'id')::uuid, o ->> 'ref', trim(o ->> 'name'), trim(o ->> 'phone'), coalesce(trim(o ->> 'area'), ''),
    coalesce(trim(o ->> 'link'), ''), coalesce(trim(o ->> 'note'), ''), coalesce((o ->> 'photo')::boolean, false), done, sum)
  on conflict (id) do update set name = excluded.name, phone = excluded.phone, area = excluded.area, link = excluded.link,
    note = excluded.note, photo = excluded.photo, items = excluded.items, total = excluded.total
    where old.status = 'new';
end $$;

-- ---------- sales ----------
-- orders the owner has confirmed, by month (the last 12), and the pieces ordered most in that time
create function public.sales() returns json
language sql stable security invoker set search_path = ''
as $$
  with sold as (
    select to_char(created_at at time zone 'Asia/Beirut', 'YYYY-MM') as month, total, items
    from public.orders
    where status in ('confirmed', 'printing', 'ready', 'delivered')
      and created_at >= (date_trunc('month', now() at time zone 'Asia/Beirut') - interval '11 months') at time zone 'Asia/Beirut'
  )
  select json_build_object(
    'months', (select coalesce(json_agg(m order by m.month), '[]') from (select month, count(*) as orders, sum(total) as total from sold group by month) m),
    'top', (select coalesce(json_agg(t), '[]') from (
      select i ->> 'id' as id, max(i ->> 'name') as name, max(i ->> 'photo') as photo, max(i ->> 'background') as background,
        sum((i ->> 'qty')::int) as pieces, sum((i ->> 'qty')::int * (i ->> 'unit')::numeric) as total
      from sold, jsonb_array_elements(items) i group by i ->> 'id' order by 5 desc, 6 desc limit 8) t))
$$;
revoke all on function public.sales() from public, anon;
grant execute on function public.sales() to authenticated;
