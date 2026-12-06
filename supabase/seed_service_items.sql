-- Nero Interior · "What We Do" service list
-- The storefront section and the admin Services tab both read public.services.
-- Live rows win over the eight names bundled in src/data/catalog.js, so this
-- file is what actually puts the PM's list on the site. Run it in the Supabase
-- SQL editor once; re-running resets those eight rows to this copy again.

-- Job cards no longer carry photos, so a row with only a name must be storable.
alter table public.services alter column image drop not null;
alter table public.services alter column image set default '';

-- Retire the old marketing services. "wardrobes" is reused below with its new name.
delete from public.services
 where id in ('kitchens', 'consoles', 'industrial');

insert into public.services (id, title, description, sort_order)
values
  ('kitchen-cabinets', 'Kitchen Cabinets',              null, 0),
  ('wardrobes',        'Wardrobes',                     null, 1),
  ('tv-consoles',      'TV Consoles',                   null, 2),
  ('workstations',     'Workstations / Office Tables',  null, 3),
  ('couches',          'Couches / Sofas',               null, 4),
  ('partitions',       'Office Partitions',             null, 5),
  ('shelves',          'Shelves & Storage Units',       null, 6),
  ('doors',            'Doors & Other Plywood Jobs',    null, 7)
on conflict (id) do update
  set title      = excluded.title,
      sort_order = excluded.sort_order;
