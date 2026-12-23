-- Chat (ADR-0073; CHT-001–009, CHT-013): the one conversation each person
-- has, Chat's own daily allowance, and a Variation the AI wrote kept in one go.

-- ---------------------------------------------------------------------------
-- The conversation: mine alone, a Household's members included (CHT-009 5).
-- `cards` is what a message shows under its words: what was made with how to
-- undo it, what was found, or what waits for my OK.

create table core.chat_messages (
  id uuid primary key,
  person_id uuid not null default auth.uid() references core.people (id) on delete cascade,
  role text not null check (role in ('me', 'chat')),
  text text not null default '' check (length(text) <= 8000),
  cards jsonb not null default '[]' check (jsonb_typeof(cards) = 'array' and pg_column_size(cards) <= 200000),
  -- Chat's answer to one of mine: one each, gone with it, so an answer that
  -- comes after New chat isn't kept.
  reply_to uuid unique references core.chat_messages (id) on delete cascade,
  seq bigint generated always as identity,
  created_at timestamptz not null default now()
);
create index chat_messages_mine on core.chat_messages (person_id, seq);

alter table core.chat_messages enable row level security;
grant select, insert, delete on core.chat_messages to authenticated;
grant update (cards) on core.chat_messages to authenticated;
create policy "I read my conversation" on core.chat_messages
  for select to authenticated using (person_id = (select auth.uid()));
create policy "I add to my conversation" on core.chat_messages
  for insert to authenticated with check (person_id = (select auth.uid()));
create policy "I change my conversation's cards" on core.chat_messages
  for update to authenticated using (person_id = (select auth.uid())) with check (person_id = (select auth.uid()));
create policy "I clear my conversation" on core.chat_messages
  for delete to authenticated using (person_id = (select auth.uid()));

-- Adds messages, in order; sent twice, once. After 24 hours with nothing
-- said, the next begins a new conversation (CHT-009 3).
create function core.say_in_chat(p_messages jsonb)
returns void
language plpgsql set search_path = '' as $$
declare
  m jsonb;
begin
  perform pg_advisory_xact_lock(hashtext('chat:' || (select auth.uid())::text));
  if (select max(created_at) from core.chat_messages where person_id = (select auth.uid()))
    < now() - interval '24 hours'
  then
    delete from core.chat_messages where person_id = (select auth.uid());
  end if;
  for m in select e from jsonb_array_elements(p_messages) with ordinality x (e, n) order by n loop
    insert into core.chat_messages (id, role, text, cards, reply_to)
    values ((m ->> 'id')::uuid, m ->> 'role', coalesce(m ->> 'text', ''), coalesce(m -> 'cards', '[]'),
      (m ->> 'reply_to')::uuid)
    on conflict do nothing;
  end loop;
end
$$;

-- What a message's cards say now: one undone, a list confirmed or cancelled.
create function core.set_chat_cards(p_id uuid, p_cards jsonb)
returns void
language sql set search_path = '' as $$
  update core.chat_messages set cards = p_cards where id = p_id
$$;

-- New chat (CHT-009 2): the conversation goes; what it made stays.
create function core.clear_chat()
returns void
language sql set search_path = '' as $$
  delete from core.chat_messages where person_id = (select auth.uid())
$$;

revoke all on function core.say_in_chat(jsonb) from public;
revoke all on function core.set_chat_cards(uuid, jsonb) from public;
revoke all on function core.clear_chat() from public;
grant execute on function core.say_in_chat(jsonb) to authenticated;
grant execute on function core.set_chat_cards(uuid, jsonb) to authenticated;
grant execute on function core.clear_chat() to authenticated;

-- ---------------------------------------------------------------------------
-- Chat's allowance is its own (ADR-0073 9): its uses, the task `chat`, and
-- every other task's are counted apart. The old signatures' calls, by name
-- and without p_chat, still find these.

drop function core.ai_take(uuid, integer, text, jsonb);
drop function core.ai_left(uuid, integer);

create function core.ai_left(p_person uuid, p_allowance integer, p_chat boolean default false)
returns integer
language sql stable security definer set search_path = '' as $$
  select greatest(p_allowance - count(*)::integer, 0) from ops.events
  where source = 'edge' and kind = 'ai' and person_id = p_person
    and (message = 'chat') = p_chat
    and at >= date_trunc('day', now() at time zone 'utc') at time zone 'utc'
$$;

create function core.ai_take(p_person uuid, p_allowance integer, p_task text, p_details jsonb default '{}')
returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtext('ai:' || p_person::text));
  if core.ai_left(p_person, p_allowance, p_task = 'chat') < 1 then
    return false;
  end if;
  insert into ops.events (source, kind, message, details, person_id)
  values ('edge', 'ai', left(p_task, 200),
    case when jsonb_typeof(p_details) = 'object' and pg_column_size(p_details) <= 4000 then p_details else '{}' end,
    p_person);
  return true;
end
$$;

revoke all on function core.ai_left(uuid, integer, boolean) from public;
revoke all on function core.ai_take(uuid, integer, text, jsonb) from public;
grant execute on function core.ai_left(uuid, integer, boolean) to service_role;
grant execute on function core.ai_take(uuid, integer, text, jsonb) to service_role;

-- ---------------------------------------------------------------------------
-- A Variation written for me (CHT-013): my own Draft of a Recipe I can see,
-- with its lines and steps, all together or not at all; sent twice, once.
-- The Variation it started from isn't touched.
create function food.write_variation(p_id uuid, p_recipe uuid, p_draft jsonb)
returns core.items
language plpgsql set search_path = '' as $$
declare
  r core.items;
  e jsonb;
begin
  perform food_private.check_keys(p_draft, array['name', 'servings', 'prep_min', 'cook_min', 'notes',
    'sources', 'steps', 'lines']);
  select * into r from core.items where id = p_id;
  if r.id is not null then
    return r;
  end if;
  perform food.add_variation(p_id, p_recipe, p_draft ->> 'name');
  perform food.update_variation(p_id, jsonb_build_object(
    'servings', p_draft -> 'servings', 'prep_min', p_draft -> 'prep_min', 'cook_min', p_draft -> 'cook_min',
    'notes', p_draft -> 'notes', 'sources', coalesce(p_draft -> 'sources', '[]')));
  for e in select x from jsonb_array_elements(coalesce(p_draft -> 'lines', '[]')) x loop
    perform food.add_line(core_private.uuidv7(), p_id, jsonb_strip_nulls(e));
  end loop;
  for e in select x from jsonb_array_elements(coalesce(p_draft -> 'steps', '[]')) x loop
    perform food.add_step(core_private.uuidv7(), p_id, e ->> 'text', e ->> 'position');
  end loop;
  update core.items set status = 'active' where id = p_id;
  select * into r from core.items where id = p_id;
  return r;
end
$$;
revoke all on function food.write_variation(uuid, uuid, jsonb) from public;
grant execute on function food.write_variation(uuid, uuid, jsonb) to authenticated;
