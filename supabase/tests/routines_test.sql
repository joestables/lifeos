-- Routines: mine alone, ten at most, claimed once when due, and what a run
-- leaves behind. ROU-001–006; ADR-0074.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public;
select plan(18);

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-00000000000a', 'ann@example.com'),
  ('00000000-0000-4000-8000-00000000000b', 'ben@example.com');
create function pg_temp.sign_in(p_person uuid) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_person, 'role', 'authenticated')::text, true),
    set_config('request.jwt.claim.sub', p_person::text, true)
$$;
grant execute on function pg_temp.sign_in(uuid) to authenticated;
create function pg_temp.made(n int, p_rule text default 'FREQ=DAILY') returns void language sql as $$
  select core.save_routine(('00000000-0000-7000-8000-0000000000' || lpad(n::text, 2, '0'))::uuid,
    jsonb_build_object('name', 'R' || n, 'words', 'Check', 'kind', 'chat', 'allow', '["change"]'::jsonb,
      'rule', p_rule, 'at_time', '07:00', 'next_at', now() - interval '1 minute'))
$$;
grant execute on function pg_temp.made(int, text) to authenticated;

set local role authenticated;
select pg_temp.sign_in('00000000-0000-4000-8000-00000000000a');
select pg_temp.made(n) from generate_series(1, 10) n;
select is((select count(*)::int from core.routines), 10, 'ROU-001: routines are made');
select throws_ok('select pg_temp.made(11)', '23514', 'Ten routines at most', 'ROU-006 1: ten at most');
select throws_ok($$select pg_temp.made(12, 'FREQ=HOURLY')$$, '23514', null, 'ROU-006 1: never more than daily');
select throws_ok($$update core.routines set state = '{}'$$, '42501', null, 'ROU-002: what a run keeps isn''t mine to write');
select core.update_routine('00000000-0000-7000-8000-000000000001', '{"deleted": true}');
select lives_ok('select pg_temp.made(11)', 'ROU-005 2: one deleted makes room');
select throws_ok($$select core.update_routine('00000000-0000-7000-8000-000000000001', '{"deleted": false}')$$,
  '23514', null, 'ROU-006 1: one brought back counts');
select core.update_routine(('00000000-0000-7000-8000-0000000000' || lpad(n::text, 2, '0'))::uuid, '{"paused": true}')
  from generate_series(3, 11) n;
select throws_ok('select core.claim_routines()', '42501', null, 'ADR-0074: nobody signed in can claim one');

select pg_temp.sign_in('00000000-0000-4000-8000-00000000000b');
select is((select count(*)::int from core.routines), 0, 'ROU-005 4: nobody else sees them');
select core.update_routine('00000000-0000-7000-8000-000000000002', '{"paused": true}');
reset role;
select is((select paused from core.routines where name = 'R2'), false, 'ROU-005 4: nor changes them');

insert into core.push_devices (id, person_id, endpoint, p256dh, auth, label)
values ('00000000-0000-7000-8000-0000000000f1', '00000000-0000-4000-8000-00000000000a', 'https://push.example/1', 'k', 'a', 'Phone');
set local role service_role;
create temp table c as select * from core.claim_routines();
select is((select string_agg(name || ':' || email || ':' || first || ':' || failures, ',') from c), 'R2:ann@example.com:true:1',
  'ROU-005 2: only what is due, not paused and not deleted is claimed');
select is((select count(*)::int from core.claim_routines()), 0, 'ADR-0074: claimed once');
select core.finish_routine('00000000-0000-7000-8000-000000000002', true, 'No changes', now() + interval '1 day', '{"seen": 1}');
reset role;
select is((select last_said || ':' || failures || ':' || (next_at > now() + interval '23 hours') || ':' || state::text
  from core.routines where name = 'R2'), 'No changes:0:true:{"seen": 1}', 'ROU-005 1: how it went, and when it is next');
select is((select count(*)::int from core.alert_deliveries), 0, 'ROU-004 2: nothing changed, nothing is sent');
set local role service_role;
select core.finish_routine('00000000-0000-7000-8000-000000000002', true, 'Moved', now() + interval '1 day', null,
  '{"title": "Arsenal fixtures", "body": "Palace moved"}');
create temp table d as select * from core.claim_deliveries();
select is((select payload ->> 'title' || ':' || (payload ->> 'body') || ':' || (payload ->> 'url') from d),
  'Arsenal fixtures:Palace moved:/today?chat=open', 'ROU-004 1: one notification says what changed, and opens Chat');
reset role;
select is((select state from core.routines where name = 'R2'), '{"seen": 1}'::jsonb, 'ADR-0074: what it knew is kept when nothing new is given');
set local role service_role;
select is(core.routine_secret_ok('wrong'), false, 'ADR-0074: a wrong secret is refused');
reset role;
select ok((select core.routine_secret_ok(decrypted_secret) from vault.decrypted_secrets where name = 'routine_secret'), 'ADR-0074: and the right one taken');
delete from core.people where id = '00000000-0000-4000-8000-00000000000a';
select is((select count(*)::int from core.routines), 0, 'ACC: they go with their person');
select * from finish();
rollback;
