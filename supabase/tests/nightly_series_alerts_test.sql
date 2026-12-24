-- The nightly run makes a repeating Item's next ones with their Alerts, as the
-- service role it runs as: refused, repeats stopped twelve weeks on. ADR-0045.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public;
select plan(3);

insert into auth.users (id, email) values ('00000000-0000-4000-8000-00000000000a', 'ann@example.com');
select m.space_id as a_space from core.space_members m join core.spaces s on s.id = m.space_id where m.person_id = '00000000-0000-4000-8000-00000000000a' and s.kind = 'personal' \gset
insert into core.series (id, type, space_id, owner_id, mode, rule, starts_on, timezone, template, generated_until)
values ('00000000-0000-7000-8000-0000000004f1', 'reminder', :'a_space', '00000000-0000-4000-8000-00000000000a',
  'schedule', 'FREQ=WEEKLY;BYDAY=TU', '2027-01-05', 'Europe/London',
  '{"title": "Bins", "alerts": [{"anchor": "do_on", "offset_days": 0, "at_time": "20:00", "alarm": true}]}', '2027-01-05');

set local role service_role;
select lives_ok($$select core.extend_series('00000000-0000-7000-8000-0000000004f1', array['2027-01-12', '2027-01-19']::date[], '2027-01-19')$$,
  'ADR-0045: the nightly run may make them');
reset role;
select is((select count(*)::int from core.items where series_id = '00000000-0000-7000-8000-0000000004f1'), 2,
  'TSK-008: the next ones are there');
select is((select string_agg(to_char(a.fires_at at time zone 'UTC', 'MM-DD HH24:MI') || a.alarm, ',' order by a.fires_at)
  from core.alerts a join core.items i on i.id = a.item_id where i.series_id = '00000000-0000-7000-8000-0000000004f1'),
  '01-12 20:00true,01-19 20:00true', 'REM-003: each with its Alert, at its time');
select * from finish();
rollback;
