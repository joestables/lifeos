-- The Today widget as Home (WID-002, ADR-0064 amended 12 December): what
-- the phone reads is the day in Home's sections, each row with Home's
-- detail line (the same examples as src/lib/today-widget.test.ts); and a
-- Task's ring ticks it, with the device's secret.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public;
select plan(15);

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-00000000000a', 'ann@example.com'),
  ('00000000-0000-4000-8000-00000000000b', 'bob@example.com');
select id as a_space from core.spaces where created_by = '00000000-0000-4000-8000-00000000000a' \gset
select id as b_space from core.spaces where created_by = '00000000-0000-4000-8000-00000000000b' \gset
update core.people set timezone = 'Europe/London';
insert into core.push_devices (id, person_id, kind, endpoint, label, created_at) values
  ('00000000-0000-7000-8000-0000000000f1', '00000000-0000-4000-8000-00000000000a', 'fcm',
   'fcm-token-ann-phone-0123456789', 'Android app', '2030-01-01 00:00:00+00');
select set_config('request.jwt.claims', '{"sub": "00000000-0000-4000-8000-00000000000a", "role": "authenticated"}', true),
  set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-00000000000a', true);
set local role authenticated;
select core.device_secret('00000000-0000-7000-8000-0000000000f1') as secret \gset
reset role;
select (now() at time zone 'Europe/London')::date as today \gset

insert into core.items (id, type, title, space_id, owner_id, do_on, do_at, due_on, status, starts_at, ends_at, all_day, slot, place, created_at) values
  ('00000000-0000-7000-8000-000000000001', 'task', 'Pay rent', :'a_space', '00000000-0000-4000-8000-00000000000a',
   :'today', '09:00', null, 'active', null, null, null, null, null, '2026-10-01 09:00+00'),
  ('00000000-0000-7000-8000-000000000002', 'event', 'Dentist', :'a_space', '00000000-0000-4000-8000-00000000000a',
   null, null, null, 'active', (:'today'::date + time '14:00') at time zone 'Europe/London',
   (:'today'::date + time '15:00') at time zone 'Europe/London', false, null, null, '2026-10-01 09:00+00'),
  ('00000000-0000-7000-8000-000000000003', 'event', 'Smile', :'a_space', '00000000-0000-4000-8000-00000000000a',
   null, null, null, 'active', (:'today'::date + time '13:30') at time zone 'Europe/London',
   (:'today'::date + time '14:00') at time zone 'Europe/London', false, null, 'Smile Clinic', '2026-10-01 09:00+00'),
  ('00000000-0000-7000-8000-000000000004', 'task', 'Renew insurance', :'a_space', '00000000-0000-4000-8000-00000000000a',
   :'today', null, null, 'done', null, null, null, null, null, '2026-10-01 09:00+00'),
  ('00000000-0000-7000-8000-000000000005', 'task', 'Tax return', :'a_space', '00000000-0000-4000-8000-00000000000a',
   null, null, :'today'::date - 1, 'active', null, null, null, null, null, '2026-10-01 09:00+00'),
  ('00000000-0000-7000-8000-000000000006', 'task', 'Left over', :'a_space', '00000000-0000-4000-8000-00000000000a',
   :'today'::date - 1, null, :'today'::date + 1, 'active', null, null, null, null, null, '2026-10-01 09:00+00'),
  ('00000000-0000-7000-8000-000000000007', 'meal', 'Chilli', :'a_space', '00000000-0000-4000-8000-00000000000a',
   :'today', null, null, 'active', null, null, null, 'dinner', null, '2026-10-01 09:00+00'),
  ('00000000-0000-7000-8000-000000000008', 'meal', '', :'a_space', '00000000-0000-4000-8000-00000000000a',
   :'today', null, null, 'active', null, null, null, 'lunch', null, '2026-10-01 09:00+00'),
  ('00000000-0000-7000-8000-000000000009', 'reminder', 'Call mum', :'a_space', '00000000-0000-4000-8000-00000000000a',
   :'today', null, null, 'active', null, null, null, null, null, '2026-10-01 09:00+00'),
  ('00000000-0000-7000-8000-00000000000a', 'workout', 'Push', :'a_space', '00000000-0000-4000-8000-00000000000a',
   :'today', null, null, 'active', null, null, null, null, null, '2026-10-01 09:00+00'),
  ('00000000-0000-7000-8000-00000000000b', 'recipe', 'Chilli', :'a_space', '00000000-0000-4000-8000-00000000000a',
   null, null, null, 'active', null, null, null, null, null, '2026-10-01 09:00+00'),
  ('00000000-0000-7000-8000-00000000000c', 'variation', 'Usual', :'a_space', '00000000-0000-4000-8000-00000000000a',
   null, null, null, 'active', null, null, null, null, null, '2026-10-01 09:00+00'),
  ('00000000-0000-7000-8000-00000000000d', 'task', 'Bob''s', :'b_space', '00000000-0000-4000-8000-00000000000b',
   :'today', null, null, 'active', null, null, null, null, null, '2026-10-01 09:00+00');
insert into core.alerts (item_id, person_id, anchor, offset_days, at_time, alarm) values
  ('00000000-0000-7000-8000-000000000009', '00000000-0000-4000-8000-00000000000a', 'do_on', 0, '20:00', true),
  ('00000000-0000-7000-8000-000000000009', '00000000-0000-4000-8000-00000000000a', 'do_on', 0, '08:00', false);
-- The Chilli: its Variation takes 45 minutes, and its Recipe has a photo;
-- lunch is its leftovers.
insert into food.variation (item_id, prep_min, cook_min) values ('00000000-0000-7000-8000-00000000000c', 15, 30)
  on conflict (item_id) do update set prep_min = 15, cook_min = 30;
insert into core.links (from_item, to_item, link_type, origin, created_by) values
  ('00000000-0000-7000-8000-00000000000c', '00000000-0000-7000-8000-00000000000b', 'variation_of', 'action', '00000000-0000-4000-8000-00000000000a'),
  ('00000000-0000-7000-8000-000000000007', '00000000-0000-7000-8000-00000000000c', 'uses', 'action', '00000000-0000-4000-8000-00000000000a');
insert into food.meal (item_id, leftovers_of) values
  ('00000000-0000-7000-8000-000000000008', '00000000-0000-7000-8000-000000000007')
  on conflict (item_id) do update set leftovers_of = excluded.leftovers_of;
insert into core.attachments (item_id, kind, path, created_by) values
  ('00000000-0000-7000-8000-00000000000b', 'photo', 'r/chilli.webp', '00000000-0000-4000-8000-00000000000a');
-- Push: done, an hour and five minutes.
insert into fitness.workout (item_id, owner_id, stage, started_at, ended_at) values
  ('00000000-0000-7000-8000-00000000000a', '00000000-0000-4000-8000-00000000000a', 'complete',
   (:'today'::date + time '07:00') at time zone 'Europe/London', (:'today'::date + time '08:05') at time zone 'Europe/London')
  on conflict (item_id) do update set stage = excluded.stage, started_at = excluded.started_at, ended_at = excluded.ended_at;

create temp view home as
  select p.day, s ->> 'key' as key, s ->> 'aside' as aside, r, o
  from core.device_plan('00000000-0000-7000-8000-0000000000f1', :'secret') p,
    jsonb_array_elements(p.sections) with ordinality as x(s, n),
    jsonb_array_elements(s -> 'rows') with ordinality as y(r, o)
  order by p.day, x.n, y.o;
grant select on home to public;
-- A row as the unit tests say it: "Title: detail · detail", "!" before red, the icon before an Alert.
create function pg_temp.said(r jsonb) returns text language sql as $$
  select (r ->> 'title') || ': ' || coalesce((
    select string_agg(case when b ? 'red' then '!' else '' end || coalesce((b ->> 'icon') || ' ', '') || (b ->> 'text'), ' · ' order by n)
    from jsonb_array_elements(r -> 'detail') with ordinality as d(b, n)), '')
$$;

select is(
  (select array_agg(distinct key) from home where day = :'today'),
  array['meals', 'schedule', 'tasks', 'workout'],
  'WID-002 2: Home''s sections that have something'
);
select is(
  (select array_agg(s ->> 'key' order by n) from core.device_plan('00000000-0000-7000-8000-0000000000f1', :'secret') p,
     jsonb_array_elements(p.sections) with ordinality as x(s, n) where p.day = :'today'),
  array['schedule', 'tasks', 'meals', 'workout'],
  'WID-002 2: in Home''s order'
);
select is(
  (select array_agg(pg_temp.said(r)) from home where day = :'today' and key = 'schedule'),
  array['Call mum: bell 08:00 · alarm 20:00', 'Smile: 13:30–14:00 · Smile Clinic', 'Dentist: 14:00–15:00'],
  'WID-002 3: Schedule: a Reminder''s Alerts, an Event''s times and place'
);
select is(
  (select array_agg(pg_temp.said(r)) from home where day = :'today' and key = 'tasks'),
  array['Tax return: !Due yesterday', 'Renew insurance: ', 'Left over: Since yesterday · Due tomorrow', 'Pay rent: 09:00'],
  'WID-002 3: Tasks: overdue first, red; since when, its time, its due date'
);
select is(
  (select array_agg(array[r ->> 'lead', r ->> 'done', r ->> 'late']) from home where day = :'today' and key = 'tasks'),
  array[array['ring', 'false', 'true'], array['ring', 'true', 'false'], array['ring', 'false', 'false'], array['ring', 'false', 'false']],
  'each with its ring, done or not, red when overdue'
);
select is(
  (select array_agg(pg_temp.said(r) || ' ' || (r ->> 'lead') || ' ' || coalesce(r ->> 'photo', '-')) from home where day = :'today' and key = 'meals'),
  array['Chilli: Lunch photo r/chilli.webp', 'Chilli: Dinner · 45 min photo r/chilli.webp'],
  'WID-002 3: Meals: its name and picture (leftovers take their Meal''s), its slot and minutes'
);
select is(
  (select array_agg(pg_temp.said(r)) from home where day = :'today' and key = 'workout'),
  array['Push: 1 h 05 · 0 sets'],
  'WID-002 3: a Workout: how long it took, and its sets'
);
select is(
  (select array[r ->> 'starts', r ->> 'ends'] from home where day = :'today' and r ->> 'title' = 'Dentist'),
  array[to_jsonb((:'today'::date + time '14:00') at time zone 'Europe/London') #>> '{}',
        to_jsonb((:'today'::date + time '15:00') at time zone 'Europe/London') #>> '{}'],
  'WID-002 5: an Event says when it starts and ends, so the phone counts down to it'
);
select is(
  (select jsonb_array_length(r -> 'alerts') || ' ' || (r ->> 'ends')::timestamptz::text from home where day = :'today' and r ->> 'title' = 'Call mum'),
  '2 ' || ((:'today'::date + time '20:00') at time zone 'Europe/London')::text,
  'a Reminder its Alerts, gone by after the last'
);
select is(
  (select array_agg(pg_temp.said(r)) from home where day = :'today'::date + 1 and key = 'tasks'),
  array['Tax return: !Due ' || to_char(:'today'::date - 1, 'Dy FMDD Mon'),
        'Left over: Since ' || to_char(:'today'::date - 1, 'Dy') || ' · Due today',
        'Pay rent: Since yesterday · 09:00'],
  'WID-002 11: tomorrow''s said as it will be then, for midnight'
);

-- The day's clothes: each garment, with its colour and brand.
insert into wardrobe.categories (id, person_id, name, position) values
  ('00000000-0000-7000-8000-0000000000c1', '00000000-0000-4000-8000-00000000000a', 'Shirt', 'a'),
  ('00000000-0000-7000-8000-0000000000c2', '00000000-0000-4000-8000-00000000000a', 'Trousers', 'b');
insert into wardrobe.colours (id, person_id, name, hex) values
  ('00000000-0000-7000-8000-0000000000d1', '00000000-0000-4000-8000-00000000000a', 'Navy', '#1f2a44');
insert into wardrobe.brands (id, person_id, name) values
  ('00000000-0000-7000-8000-0000000000e1', '00000000-0000-4000-8000-00000000000a', 'Uniqlo'),
  ('00000000-0000-7000-8000-0000000000e2', '00000000-0000-4000-8000-00000000000a', 'Gap');
insert into wardrobe.sizes (id, person_id, name, position) values
  ('00000000-0000-7000-8000-0000000000a1', '00000000-0000-4000-8000-00000000000a', 'M', 'a');
insert into core.items (id, type, title, space_id, owner_id, do_on, created_at) values
  ('00000000-0000-7000-8000-000000000101', 'garment', 'Navy chinos', :'a_space', '00000000-0000-4000-8000-00000000000a', null, '2026-10-01 09:00+00'),
  ('00000000-0000-7000-8000-000000000102', 'garment', 'Navy shirt', :'a_space', '00000000-0000-4000-8000-00000000000a', null, '2026-10-01 09:00+00'),
  ('00000000-0000-7000-8000-000000000301', 'outfit_worn', 'Two', :'a_space', '00000000-0000-4000-8000-00000000000a', :'today', '2026-10-01 09:00+00');
insert into wardrobe.garment (item_id, category_id, size_id, colour_id, brand_id) values
  ('00000000-0000-7000-8000-000000000101', '00000000-0000-7000-8000-0000000000c2', '00000000-0000-7000-8000-0000000000a1',
   '00000000-0000-7000-8000-0000000000d1', '00000000-0000-7000-8000-0000000000e2'),
  ('00000000-0000-7000-8000-000000000102', '00000000-0000-7000-8000-0000000000c1', '00000000-0000-7000-8000-0000000000a1',
   '00000000-0000-7000-8000-0000000000d1', '00000000-0000-7000-8000-0000000000e1');
insert into wardrobe.worn_garments (worn_id, garment_id) values
  ('00000000-0000-7000-8000-000000000301', '00000000-0000-7000-8000-000000000101'),
  ('00000000-0000-7000-8000-000000000301', '00000000-0000-7000-8000-000000000102');
select is(
  (select array_agg(pg_temp.said(r) || ' ' || (r -> 'detail' -> 0 ->> 'swatch') || ' ' || (r ->> 'open'))
   from home where day = :'today' and key = 'outfit'),
  array['Shirt: Navy · Uniqlo #1f2a44 /wardrobe?tab=week&day=' || :'today',
        'Trousers: Navy · Gap #1f2a44 /wardrobe?tab=week&day=' || :'today'],
  'WID-002 3: the day''s clothes, each garment in my categories'' order, with its colour and brand'
);
select is(
  (select distinct aside from home where day = :'today' and key = 'outfit'),
  '2 garments',
  'its heading says what Home calls them'
);

-- A Task's ring, ticked on the widget.
select ok(
  core.tick_item('00000000-0000-7000-8000-0000000000f1', :'secret', '00000000-0000-7000-8000-000000000001', true),
  'WID-002 6: ticked from the widget'
);
select is(
  (select status from core.items where id = '00000000-0000-7000-8000-000000000001'),
  'done',
  'it is done'
);
select core.tick_item('00000000-0000-7000-8000-0000000000f1', :'secret', '00000000-0000-7000-8000-000000000001', false) as untick,
  core.tick_item('00000000-0000-7000-8000-0000000000f1', 'wrong', '00000000-0000-7000-8000-000000000004', false) as wrong,
  core.tick_item('00000000-0000-7000-8000-0000000000f1', :'secret', '00000000-0000-7000-8000-00000000000d', true) as bobs \gset
select is(
  array[:'untick', :'wrong', :'bobs'] || array(
    select status from core.items where id in ('00000000-0000-7000-8000-000000000001',
      '00000000-0000-7000-8000-000000000004', '00000000-0000-7000-8000-00000000000d') order by id),
  array['t', 'f', 'f', 'active', 'done', 'active'],
  'and unticked; not with the wrong secret, nor someone else''s'
);
select * from finish();
rollback;
