-- The Today widget redesigned as Home (WID-002, ADR-0064 amended 12
-- December, the Deep plan's step 6): the phone keeps each day in Home's
-- sections, each row with Home's detail line, as src/lib/today-widget.ts
-- makes them; and a Task's ring on the widget ticks it.
--
-- today_cards stays as it is: phones before 0.2 read its cards, and the
-- morning digest reads it. today_sections takes its order and adds what
-- Home says.

-- "Tue 3 Nov" (patterns.md#copy; src/lib/dates.ts shortDate).
create or replace function core_private.short_day(p_day date)
returns text language sql stable set search_path = '' as $$
  select to_char(p_day, 'Dy FMDD Mon')
$$;

-- "Due today", "Due yesterday", "Due tomorrow", "Due Tue 3 Nov", as on p_day (dueWhen).
create or replace function core_private.due_when(p_due date, p_day date)
returns text language sql stable set search_path = '' as $$
  select case p_due - p_day
    when 0 then 'Due today' when -1 then 'Due yesterday' when 1 then 'Due tomorrow'
    else 'Due ' || core_private.short_day(p_due) end
$$;

-- "Since yesterday", "Since Wed", "Since Fri 2 Oct", as on p_day (sinceWhen).
create or replace function core_private.since_when(p_on date, p_day date)
returns text language sql stable set search_path = '' as $$
  select case
    when p_on - p_day = -1 then 'Since yesterday'
    when p_on - p_day > -7 then 'Since ' || to_char(p_on, 'Dy')
    else 'Since ' || core_private.short_day(p_on) end
$$;

-- A Task's dates on its row, as on p_day (src/lib/tasks.ts taskWhen): its
-- due date first, red, once passed; since when; its time; its due date.
create or replace function core_private.task_when(
  p_status text, p_do_on date, p_do_at time, p_due_on date, p_day date)
returns jsonb language sql stable set search_path = '' as $$
  with w as (select p_status <> 'done' and p_due_on < p_day as late)
  select coalesce(jsonb_agg(b.bit order by b.n), '[]'::jsonb)
  from w, lateral (
    select 1 as n, jsonb_build_object('text', core_private.due_when(p_due_on, p_day), 'red', true) as bit
    where w.late
    union all
    select 2, jsonb_build_object('text', core_private.since_when(p_do_on, p_day))
    where p_do_on < p_day and p_status <> 'done'
    union all
    select 3, jsonb_build_object('text', to_char(p_do_at, 'HH24:MI')) where p_do_at is not null
    union all
    select 4, jsonb_build_object('text', core_private.due_when(p_due_on, p_day))
    where not w.late and p_due_on is not null
  ) b
$$;

-- An Item's photo, whole: its latest (ADR-0052).
create or replace function core_private.photo_of(p_item uuid)
returns text language sql stable set search_path = '' as $$
  select a.path from core.attachments a
  where a.item_id = p_item and a.kind = 'photo'
  order by a.created_at desc, a.id desc limit 1
$$;

-- A Meal's picture: its own photo, else its Recipe's (src/app/meal-actions.ts).
create or replace function core_private.meal_picture(p_meal uuid)
returns text language sql stable set search_path = '' as $$
  select coalesce(core_private.photo_of(p_meal), (
    select core_private.photo_of(r.to_item)
    from core.links u
    join core.links r on r.from_item = u.to_item and r.link_type = 'variation_of'
    where u.from_item = p_meal and u.link_type = 'uses'
    limit 1))
$$;

-- "45 min", "1 h 05" (src/lib/gym.ts minutesText).
create or replace function core_private.minutes_text(p_minutes numeric)
returns text language sql immutable set search_path = '' as $$
  select case when m < 60 then m || ' min' else (m / 60) || ' h ' || lpad((m % 60)::text, 2, '0') end
  from (select greatest(0, round(p_minutes))::int as m) x
$$;

-- "1 set", "15 sets".
create or replace function core_private.counted(p_n bigint, p_word text)
returns text language sql immutable set search_path = '' as $$
  select p_n || ' ' || p_word || case when p_n = 1 then '' else 's' end
$$;

-- A day as Home has it, in its sections (WID-002 2, 3; TDY-002), as
-- src/lib/today-widget.ts widgetSections makes it: Schedule, Tasks,
-- Outfit, Meals and Workout, each left out when empty, in today_cards'
-- order; each row its lead, title and Home's detail line, as on p_day.
-- The phone works out what comes next and the counts as it draws.
create or replace function core_private.today_sections(p_me uuid, p_tz text, p_day date)
returns jsonb
language sql stable set search_path = '' as $$
  with card as (
    select (c ->> 'id')::uuid as id, c ->> 'type' as type, c ->> 'colour' as colour,
      c ->> 'title' as title, c ->> 'time' = 'Overdue' as overdue, e.o
    from jsonb_array_elements(core_private.today_cards(p_me, p_tz, p_day)) with ordinality as e(c, o)
  ),
  item as (
    select c.o, c.colour, c.title as shown_title, i.*, t.label as type_label,
      case
        when i.type = 'outfit_worn' then 'outfit'
        when i.type = 'task' then 'tasks'
        when i.type in ('meal', 'shopping_list') then 'meals'
        when i.type = 'workout' then 'workout'
        else 'schedule'
      end as section
    from card c
    join core.items i on i.id = c.id
    join core.item_types t on t.key = i.type
  ),
  -- A row's common parts (src/lib/today-widget.ts row).
  base as (
    select i.*, jsonb_build_object(
      'id', i.id, 'type', i.type, 'colour', i.colour, 'title', i.shown_title, 'lead', 'tile',
      'photo', null, 'detail', '[]'::jsonb, 'done', i.status = 'done', 'late', false,
      'ends', null, 'starts', null, 'alerts', '[]'::jsonb, 'open', '/item/' || i.id) as r
    from item i
  ),
  -- An Event's days, as today_cards places it.
  event as (
    select b.*,
      case when b.all_day then (b.starts_at at time zone 'UTC')::date
           else (b.starts_at at time zone p_tz)::date end as first_day,
      case when b.all_day then
             greatest((coalesce(b.ends_at, b.starts_at + interval '1 day') at time zone 'UTC')::date - 1,
                      (b.starts_at at time zone 'UTC')::date)
           else greatest(((coalesce(b.ends_at, b.starts_at) - interval '1 millisecond') at time zone p_tz)::date,
                         (b.starts_at at time zone p_tz)::date) end as last_day,
      case when b.all_day then (coalesce(b.ends_at, b.starts_at + interval '1 day') at time zone 'UTC')::date - 1
           else (coalesce(b.ends_at, b.starts_at) at time zone p_tz)::date end as end_day,
      to_char(b.starts_at at time zone p_tz, 'HH24:MI') as st,
      to_char(coalesce(b.ends_at, b.starts_at) at time zone p_tz, 'HH24:MI') as et,
      nullif(btrim(b.place), '') as pl
    from base b
    where b.starts_at is not null and b.type <> 'reminder'
  ),
  -- Its time and one detail (src/lib/plan.ts cardLine, long).
  event_line as (
    select e.*,
      case when p_day = e.first_day and e.last_day > p_day then 'Until ' ||
        case when e.last_day - p_day < 7 then to_char(e.last_day, 'Dy') else core_private.short_day(e.last_day) end
      end as until,
      e.all_day or (e.first_day < p_day and (e.last_day > p_day or e.end_day > p_day)) as whole_day
    from event e
  ),
  -- A Reminder's Alerts that fall on the day.
  reminder as (
    select b.id,
      jsonb_agg(jsonb_build_object('text', to_char(x.at at time zone p_tz, 'HH24:MI'),
        'icon', case when a.alarm then 'alarm' else 'bell' end) order by x.at, a.id) as bits,
      jsonb_agg(to_jsonb(x.at) order by x.at, a.id) as ats,
      max(x.at) as last_at
    from base b
    join core.alerts a on a.item_id = b.id and a.person_id = p_me
    cross join lateral (select core_private.alert_at(a, b.do_on, p_tz) as at) x
    where b.type = 'reminder' and x.at is not null and (x.at at time zone p_tz)::date = p_day
    group by b.id
  ),
  workout as (
    select b.*, coalesce(w.stage, 'planned') as stage, w.started_at, w.ended_at,
      (select count(*) from fitness.workout_entries e join fitness.workout_sets s on s.entry_id = e.id
       where e.workout_id = b.id and e.place = 'session') as sets,
      f.template,
      case when f.template is not null
        then (select count(*) from fitness.template_exercises te where te.template_id = f.template)
        else (select count(*) from fitness.workout_entries e where e.workout_id = b.id) end as exercises,
      case when f.template is not null
        then (select coalesce(sum(te.sets), 0) from fitness.template_exercises te where te.template_id = f.template)
        else (select coalesce(sum(e.planned_sets), 0) from fitness.workout_entries e where e.workout_id = b.id) end as planned
    from base b
    left join fitness.workout w on w.item_id = b.id
    left join lateral (
      select t.id as template from core.links l
      join core.items t on t.id = l.to_item and t.archived_at is null
      where l.from_item = b.id and l.link_type = 'follows' limit 1
    ) f on true
    where b.type = 'workout'
  ),
  -- The day's clothes: each garment, outfits first, in my categories' order.
  garment as (
    select w.do_on, g.id, cat.name as category, col.name as colour, col.hex, br.name as brand,
      core_private.photo_of(g.id) as photo,
      row_number() over (order by
        not exists (select 1 from core.links l join core.items o on o.id = l.to_item and o.archived_at is null
                    where l.from_item = w.id and l.link_type = 'wears'),
        w.created_at, w.id, cat.position collate "C" nulls last, g.title collate "C", g.id) as n
    from core.items w
    join wardrobe.worn_garments wg on wg.worn_id = w.id
    join core.items g on g.id = wg.garment_id and g.archived_at is null
    join wardrobe.garment gm on gm.item_id = g.id
    left join wardrobe.categories cat on cat.id = gm.category_id
    left join wardrobe.colours col on col.id = gm.colour_id
    left join wardrobe.brands br on br.id = gm.brand_id
    where w.type = 'outfit_worn' and w.archived_at is null and w.do_on = p_day
      and w.status not in ('cancelled', 'idea')
      and core_private.readable_by(p_me, w.id)
  ),
  rows as (
    -- Schedule: a Reminder's Alerts.
    select b.section, b.o, 0 as sub, b.r || jsonb_build_object(
      'detail', r.bits, 'ends', to_jsonb(r.last_at), 'alerts', r.ats) as r
    from base b join reminder r on r.id = b.id
    union all
    -- An Event: its times and place, else until when; when it starts, if it can come next.
    select e.section, e.o, 0, e.r || jsonb_build_object(
      'detail', (select coalesce(jsonb_agg(jsonb_build_object('text', w) order by n), '[]'::jsonb)
                 from unnest(array[
                   case when e.whole_day then 'All day'
                        when e.first_day < p_day then 'Until ' || e.et
                        when e.last_day = p_day then e.st || '–' || e.et
                        else e.st end,
                   case when e.whole_day then coalesce(e.until, e.pl)
                        when e.first_day < p_day then e.pl
                        else coalesce(e.until, e.pl) end]) with ordinality as x(w, n)
                 where w is not null),
      'ends', to_jsonb(e.ends_at),
      'starts', case when not e.all_day and e.first_day = p_day then to_jsonb(e.starts_at) end)
    from event_line e
    union all
    -- Anything else on the Schedule, and a Shopping list: its time and due date, else its Type.
    select b.section, b.o + case when b.type = 'shopping_list' then 1000000 else 0 end, 0,
      b.r || jsonb_build_object('detail', coalesce(
        (select jsonb_agg(jsonb_build_object('text', w) order by n)
         from unnest(array[
           case when b.do_on is not null and b.do_at is not null then to_char(b.do_at, 'HH24:MI') end,
           case when b.due_on is not null and (b.do_on is not null or b.due_on = p_day)
                then core_private.due_when(b.due_on, p_day) end]) with ordinality as x(w, n)
         where w is not null),
        jsonb_build_array(jsonb_build_object('text', b.type_label))))
    from base b
    where b.section in ('schedule', 'meals') and b.type not in ('reminder', 'meal')
      and b.starts_at is null
    union all
    -- Tasks: the ring, Home's dates, red when overdue.
    select b.section, b.o, 0, b.r || jsonb_build_object('lead', 'ring', 'detail', t.bits,
      'late', coalesce(b.status <> 'done' and b.due_on < p_day, false))
    from base b
    cross join lateral (select core_private.task_when(b.status, b.do_on, b.do_at, b.due_on, p_day) as bits) t
    where b.type = 'task'
    union all
    -- Meals: its name (leftovers take their Meal's), slot and minutes, and picture.
    select b.section, b.o, 0, b.r || jsonb_build_object(
      'lead', 'photo',
      'title', coalesce(nullif(case when lo.id is not null then lo.title else b.title end, ''), b.shown_title),
      'photo', to_jsonb(coalesce(case when lo.id is not null then core_private.meal_picture(lo.id) end,
                                 core_private.meal_picture(b.id))),
      'detail', jsonb_build_array(jsonb_build_object('text', coalesce(initcap(b.slot), 'Meal')))
        || case when v.minutes > 0 then jsonb_build_array(jsonb_build_object('text', v.minutes || ' min'))
                else '[]'::jsonb end)
    from base b
    left join food.meal m on m.item_id = b.id
    left join core.items lo on lo.id = m.leftovers_of and lo.archived_at is null
    left join lateral (
      select coalesce(fv.prep_min, 0) + coalesce(fv.cook_min, 0) as minutes
      from core.links u join food.variation fv on fv.item_id = u.to_item
      where u.from_item = b.id and u.link_type = 'uses' limit 1
    ) v on true
    where b.type = 'meal'
    union all
    -- A Workout: its exercises and sets, as it stands (src/lib/gym.ts workoutLine).
    select w.section, w.o, 0, w.r || jsonb_build_object('detail', (
      select coalesce(jsonb_agg(jsonb_build_object('text', x) order by n), '[]'::jsonb)
      from unnest(case
        when w.stage = 'in_progress' then array[
          'Started ' || coalesce(to_char(w.started_at at time zone p_tz, 'HH24:MI'), ''),
          core_private.counted(w.sets, 'set')]
        when w.stage = 'complete' and w.started_at is not null and w.ended_at is not null then array[
          core_private.minutes_text(extract(epoch from w.ended_at - w.started_at) / 60),
          core_private.counted(w.sets, 'set')]
        when w.exercises = 0 then array[]::text[]
        else array[core_private.counted(w.exercises, 'exercise'), core_private.counted(w.planned, 'set')]
      end) with ordinality as y(x, n)))
    from workout w
    union all
    -- The day's clothes: the section, then each garment, opening the day's clothes.
    select b.section, b.o, 0, null from base b where b.type = 'outfit_worn'
    union all
    select 'outfit', b.o, g.n, jsonb_build_object(
      'id', g.id, 'type', 'garment',
      'colour', (select t.colour from core.item_types t where t.key = 'garment'),
      'title', coalesce(g.category, ''), 'lead', 'photo', 'photo', g.photo,
      'detail', jsonb_build_array(jsonb_build_object('text', coalesce(g.colour, ''), 'swatch', coalesce(g.hex, '')))
        || case when coalesce(g.brand, '') <> '' then jsonb_build_array(jsonb_build_object('text', g.brand))
                else '[]'::jsonb end,
      'done', false, 'late', false, 'ends', null, 'starts', null, 'alerts', '[]'::jsonb,
      'open', '/wardrobe?tab=week&day=' || p_day)
    from base b join garment g on true
    where b.type = 'outfit_worn'
  ),
  sections as (
    select r.section as key,
      case r.section when 'schedule' then 1 when 'tasks' then 2 when 'outfit' then 3
                     when 'meals' then 4 else 5 end as rank,
      coalesce(jsonb_agg(r.r order by r.o, r.sub) filter (where r.r is not null), '[]'::jsonb) as rows
    from rows r
    group by r.section
  )
  select coalesce(jsonb_agg(jsonb_build_object(
      'key', s.key,
      'aside', case when s.key = 'outfit' then (
        select case when b.shown_title = 'Outfit' then null
                    else regexp_replace(b.shown_title, '^Outfit · ', '') end
        from base b where b.type = 'outfit_worn' limit 1) end,
      'rows', s.rows) order by s.rank), '[]'::jsonb)
  from sections s
$$;
revoke execute on function core_private.today_sections(uuid, text, date) from public, anon, authenticated;
revoke execute on function core_private.short_day(date), core_private.due_when(date, date),
  core_private.since_when(date, date), core_private.task_when(text, date, time, date, date),
  core_private.photo_of(uuid), core_private.meal_picture(uuid), core_private.minutes_text(numeric),
  core_private.counted(bigint, text) from public, anon, authenticated;

-- The widget's feed: today's and tomorrow's Home in its sections, their
-- cards for phones before 0.2, and the Wardrobe's place for the weather
-- (ADR-0068: the phone asks Open-Meteo itself).
drop function core.device_plan(uuid, text);
create function core.device_plan(p_device uuid, p_secret text)
returns table (day date, cards jsonb, sections jsonb, place jsonb)
language plpgsql stable security definer set search_path = '' as $$
declare
  me uuid := core_private.device_person(p_device, p_secret);
  tz text;
  today date;
  here jsonb;
begin
  if me is null then
    raise exception 'Not a device' using errcode = '42501';
  end if;
  select coalesce(p.timezone, 'Europe/London') into tz from core.people p where p.id = me;
  tz := coalesce(tz, 'Europe/London');
  today := (now() at time zone tz)::date;
  select jsonb_build_object('latitude', s.latitude, 'longitude', s.longitude) into here
  from wardrobe.settings s
  where s.person_id = me and s.latitude is not null and s.longitude is not null;
  return query
  select g::date, core_private.today_cards(me, tz, g::date),
    core_private.today_sections(me, tz, g::date), here
  from generate_series(today, today + 1, interval '1 day') g
  order by 1;
end
$$;
revoke execute on function core.device_plan(uuid, text) from public, anon, authenticated;
grant execute on function core.device_plan(uuid, text) to service_role;

-- Ticking a Task from the widget (WID-002 6): what its repeat needs to
-- make its next, if the device's person may change it.
create function core.item_for_tick(p_device uuid, p_secret text, p_item uuid)
returns table (item_id uuid, mode text, rule text, timezone text)
language sql stable security definer set search_path = '' as $$
  select i.id, s.mode, s.rule, s.timezone
  from core.items i
  left join core.series s on s.id = i.series_id and s.ended_on is null
  where i.id = p_item and i.type = 'task' and i.archived_at is null
    and exists (select 1 from core.space_members m
                where m.space_id = i.space_id
                  and m.person_id = core_private.device_person(p_device, p_secret))
$$;

-- Ticks a Task done, as a notification's Done does (core_private.act_on:
-- a Task repeated after completion makes its next), or unticks it, as the
-- app does. Safe to send twice.
create function core.tick_item(
  p_device uuid, p_secret text, p_item uuid, p_done boolean,
  p_next uuid default null, p_next_on date default null)
returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := core_private.device_person(p_device, p_secret);
  i core.items;
begin
  if me is null then
    return false;
  end if;
  select * into i from core.items where id = p_item and type = 'task' and archived_at is null;
  if i.id is null or not exists (
    select 1 from core.space_members m where m.person_id = me and m.space_id = i.space_id
  ) then
    return false;
  end if;
  if p_done then
    return core_private.act_on(
      jsonb_populate_record(null::core.alert_deliveries, jsonb_build_object(
        'kind', 'task', 'key', 'tick:' || i.id, 'person_id', me, 'item_id', i.id,
        'device_id', p_device)),
      'done', p_next, p_next_on);
  end if;
  update core.items set status = 'active' where id = i.id and status = 'done';
  return true;
end
$$;
revoke execute on function core.item_for_tick(uuid, text, uuid),
  core.tick_item(uuid, text, uuid, boolean, uuid, date) from public, anon, authenticated;
grant execute on function core.item_for_tick(uuid, text, uuid),
  core.tick_item(uuid, text, uuid, boolean, uuid, date) to service_role;
