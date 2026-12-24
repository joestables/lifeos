-- Routines (ADR-0074; ROU-001–006): something Chat does for me again and
-- again. The database keeps them and says when one is due; the `ai` Edge
-- Function runs it, signed in as its person for that run alone.

create table core.routines (
  id uuid primary key,
  person_id uuid not null default auth.uid() references core.people (id) on delete cascade,
  name text not null check (length(btrim(name)) between 1 and 80),
  -- What it is to do, in the words it was made from.
  words text not null check (length(words) between 1 and 2000),
  -- `fixtures` is done by code alone (ROU-006 2); `chat` asks the AI.
  kind text not null check (kind in ('fixtures', 'chat')),
  config jsonb not null default '{}' check (jsonb_typeof(config) = 'object' and pg_column_size(config) <= 4000),
  -- What it may do by itself, as its card said (ROU-002 1).
  allow text[] not null default '{}' check (allow <@ array['make', 'change', 'done', 'shop']),
  -- When: a repeat rule (packages/recurrence), never more than daily, and a time where I am.
  rule text not null check (rule ~ '^FREQ=(DAILY|WEEKLY|MONTHLY|YEARLY)' and length(rule) <= 200),
  at_time time not null default '07:00',
  paused boolean not null default false,
  next_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  -- How it last went; written by the run, not by me.
  running_at timestamptz,
  last_at timestamptz,
  last_ok boolean,
  last_said text check (length(last_said) <= 500),
  failures integer not null default 0,
  state jsonb not null default '{}' check (pg_column_size(state) <= 200000)
);
create index routines_mine on core.routines (person_id) where deleted_at is null;
create index routines_due on core.routines (next_at) where deleted_at is null and not paused;

alter table core.routines enable row level security;
grant select on core.routines to authenticated;
grant insert (id, name, words, kind, config, allow, rule, at_time, next_at) on core.routines to authenticated;
grant update (name, words, rule, at_time, paused, next_at, deleted_at) on core.routines to authenticated;
create policy "I read my routines" on core.routines
  for select to authenticated using (person_id = (select auth.uid()));
create policy "I make my routines" on core.routines
  for insert to authenticated with check (person_id = (select auth.uid()));
create policy "I change my routines" on core.routines
  for update to authenticated using (person_id = (select auth.uid())) with check (person_id = (select auth.uid()));

-- Ten at most each (ROU-006 1), one brought back included.
create function core_private.routines_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.deleted_at is null and (tg_op = 'INSERT' or old.deleted_at is not null) then
    perform pg_advisory_xact_lock(hashtext('routines:' || new.person_id::text));
    if (select count(*) from core.routines r
        where r.person_id = new.person_id and r.deleted_at is null and r.id <> new.id) >= 10
    then
      raise exception 'Ten routines at most' using errcode = '23514';
    end if;
  end if;
  return new;
end
$$;
revoke all on function core_private.routines_limit() from public;
create trigger routines_limit before insert or update on core.routines
  for each row execute function core_private.routines_limit();

create function core.save_routine(p_id uuid, p_fields jsonb)
returns void
language sql set search_path = '' as $$
  insert into core.routines (id, name, words, kind, config, allow, rule, at_time, next_at)
  values (p_id, p_fields ->> 'name', p_fields ->> 'words', p_fields ->> 'kind', coalesce(p_fields -> 'config', '{}'),
    array(select jsonb_array_elements_text(coalesce(p_fields -> 'allow', '[]'))),
    p_fields ->> 'rule', (p_fields ->> 'at_time')::time, (p_fields ->> 'next_at')::timestamptz)
  on conflict (id) do nothing
$$;

-- Its name, words or time, paused or not, run now (`next_at`), deleted or put back.
create function core.update_routine(p_id uuid, p_patch jsonb)
returns void
language sql set search_path = '' as $$
  update core.routines r set
    name = coalesce(p_patch ->> 'name', r.name),
    words = coalesce(p_patch ->> 'words', r.words),
    rule = coalesce(p_patch ->> 'rule', r.rule),
    at_time = coalesce((p_patch ->> 'at_time')::time, r.at_time),
    paused = coalesce((p_patch ->> 'paused')::boolean, r.paused),
    next_at = case when p_patch ? 'next_at' then (p_patch ->> 'next_at')::timestamptz else r.next_at end,
    deleted_at = case when p_patch ? 'deleted'
      then case when (p_patch ->> 'deleted')::boolean then now() end else r.deleted_at end
  where r.id = p_id
$$;
revoke all on function core.save_routine(uuid, jsonb) from public;
revoke all on function core.update_routine(uuid, jsonb) from public;
grant execute on function core.save_routine(uuid, jsonb) to authenticated;
grant execute on function core.update_routine(uuid, jsonb) to authenticated;

-- ---------------------------------------------------------------------------
-- Notifications: a routine's own words (ROU-004), through the same queue.

alter table core.alert_deliveries add column payload jsonb;
alter table core.alert_deliveries drop constraint alert_deliveries_kind_check;
alter table core.alert_deliveries add constraint alert_deliveries_kind_check
  check (kind in ('reminder', 'digest', 'overdue', 'routine'));

create or replace function core.claim_deliveries(p_limit integer default 100)
returns table(id bigint, kind text, endpoint text, p256dh text, auth text, ttl integer, payload jsonb)
language plpgsql security definer set search_path = '' as $$
begin
  update core.alert_deliveries x set status = 'skipped'
  from core.push_devices d
  where d.id = x.device_id and x.status in ('waiting', 'failed') and x.fire_at <= now()
    and (not d.enabled or d.gone_at is not null
         or (x.kind not in ('digest', 'routine') and not core_private.item_open(x.item_id))
         or (x.kind not in ('digest', 'routine') and not core_private.readable_by(x.person_id, x.item_id))
         or (x.kind = 'reminder' and x.alert_id is null));
  update core.alert_deliveries x set status = 'missed'
  where x.status in ('waiting', 'failed') and x.fire_at <= now() - interval '12 hours';

  return query
  with taken as (
    select x.id from core.alert_deliveries x
    where x.fire_at <= now()
      and (x.status in ('waiting', 'failed')
           or (x.status = 'sending' and x.claimed_at < now() - interval '5 minutes'))
    order by x.fire_at
    limit least(greatest(p_limit, 1), 500)
    for update skip locked
  ), claimed as (
    update core.alert_deliveries x
    set status = 'sending', claimed_at = now(), attempts = x.attempts + 1
    from taken where x.id = taken.id
    returning x.*
  )
  select c.id, d.kind, d.endpoint, d.p256dh, d.auth,
    greatest(60, extract(epoch from (c.fire_at + interval '12 hours' - now()))::int),
    case when c.kind = 'routine' then c.payload else core_private.notification_payload(c) end
      || jsonb_build_object('delivery', c.id, 'token', c.token)
  from claimed c join core.push_devices d on d.id = c.device_id;
end
$$;

-- ---------------------------------------------------------------------------
-- Running them. Only the service role: a run is for someone not there.

create function core.routine_secret_ok(p_secret text)
returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(
    (select decrypted_secret = p_secret from vault.decrypted_secrets where name = 'routine_secret'),
    false
  )
$$;

-- The routines due, taken: tried again in an hour should the run never end.
create function core.claim_routines(p_limit integer default 3)
returns table (id uuid, person_id uuid, email text, name text, words text, kind text, config jsonb,
  allow text[], rule text, at_time text, timezone text, state jsonb, failures integer, first boolean, last_said text)
language sql security definer set search_path = '' as $$
  with taken as (
    select r.id from core.routines r
    where r.deleted_at is null and not r.paused and r.next_at <= now()
      and (r.running_at is null or r.running_at < now() - interval '10 minutes')
    order by r.next_at
    limit least(greatest(p_limit, 1), 10)
    for update skip locked
  ), claimed as (
    update core.routines r
    set running_at = now(), next_at = now() + interval '1 hour', failures = r.failures + 1
    from taken where r.id = taken.id
    returning r.*
  )
  select c.id, c.person_id, u.email::text, c.name, c.words, c.kind, c.config, c.allow, c.rule,
    to_char(c.at_time, 'HH24:MI'), p.timezone, c.state, c.failures, c.last_at is null, c.last_said
  from claimed c
  join core.people p on p.id = c.person_id
  join auth.users u on u.id = c.person_id
$$;

-- How a run went, when it is next, and what to tell its person, on each of
-- their devices. One deleted or paused meanwhile stays so.
create function core.finish_routine(p_id uuid, p_ok boolean, p_said text, p_next timestamptz,
  p_state jsonb default null, p_tell jsonb default null)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  r core.routines;
begin
  update core.routines x set running_at = null, last_at = now(), last_ok = p_ok, last_said = left(p_said, 500),
    next_at = p_next, state = coalesce(p_state, x.state), failures = case when p_ok then 0 else x.failures end
  where x.id = p_id
  returning * into r;
  if r.id is null or p_tell is null or r.deleted_at is not null then
    return;
  end if;
  insert into core.alert_deliveries (kind, key, person_id, device_id, fire_at, payload)
  select 'routine', 'routine:' || r.id, r.person_id, d.id, r.last_at,
    jsonb_build_object('title', left(p_tell ->> 'title', 100), 'body', left(p_tell ->> 'body', 300),
      'url', '/today?chat=open', 'tag', 'digest:routine:' || r.id, 'actions', '[]'::jsonb)
  from core.push_devices d
  where d.person_id = r.person_id and d.enabled and d.gone_at is null
  on conflict (key, fire_at, device_id) do nothing;
end
$$;
revoke all on function core.routine_secret_ok(text) from public;
revoke all on function core.claim_routines(integer) from public;
revoke all on function core.finish_routine(uuid, boolean, text, timestamptz, jsonb, jsonb) from public;
grant execute on function core.routine_secret_ok(text) to service_role;
grant execute on function core.claim_routines(integer) to service_role;
grant execute on function core.finish_routine(uuid, boolean, text, timestamptz, jsonb, jsonb) to service_role;

-- Every minute: asks only when one is due.
create function core_private.routines_tick()
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if exists (
    select 1 from core.routines r
    where r.deleted_at is null and not r.paused and r.next_at <= now()
      and (r.running_at is null or r.running_at < now() - interval '10 minutes')
  ) then
    perform net.http_post(
      url := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url')
        || '/functions/v1/ai',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'x-routine-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'routine_secret')
      ),
      body := '{"task": "routines"}'::jsonb,
      timeout_milliseconds := 140000
    );
  end if;
end
$$;
revoke all on function core_private.routines_tick() from public;

select vault.create_secret(
  replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  'routine_secret', 'Routines: the minute job calling the ai function')
where not exists (select 1 from vault.secrets where name = 'routine_secret');

select cron.schedule('minute-routines', '* * * * *', 'select core_private.routines_tick()');
