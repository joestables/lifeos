-- Chat's conversation, its allowance, and a Variation written for me.
-- CHT-005, CHT-009, CHT-013; ADR-0073.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public;
select plan(17);

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-00000000000a', 'ann@example.com'),
  ('00000000-0000-4000-8000-00000000000b', 'ben@example.com');
create function pg_temp.sign_in(p_person uuid) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_person, 'role', 'authenticated')::text, true),
    set_config('request.jwt.claim.sub', p_person::text, true)
$$;
grant execute on function pg_temp.sign_in(uuid) to authenticated;

-- The allowances are apart (ADR-0073 9).
set local role service_role;
select is(core.ai_take('00000000-0000-4000-8000-00000000000a', 1, 'chat'), true, 'ADR-0073: a message is taken');
select is(core.ai_take('00000000-0000-4000-8000-00000000000a', 1, 'chat'), false, 'ADR-0073: none left of Chat''s');
select is(core.ai_take('00000000-0000-4000-8000-00000000000a', 1, 'recipe.import'), true,
  'ADR-0073: Chat uses up none of the recipes'' allowance');
select is(core.ai_left(p_person => '00000000-0000-4000-8000-00000000000a', p_allowance => 5), 4,
  'ADR-0054: asked as before, Chat isn''t counted');
reset role;

set local role authenticated;
select pg_temp.sign_in('00000000-0000-4000-8000-00000000000a');
select core.say_in_chat('[{"id": "00000000-0000-7000-8000-0000000000a1", "role": "me", "text": "Hi"},
  {"id": "00000000-0000-7000-8000-0000000000a2", "role": "chat", "text": "Hello", "reply_to": "00000000-0000-7000-8000-0000000000a1"}]');
select core.say_in_chat('[{"id": "00000000-0000-7000-8000-0000000000a1", "role": "me", "text": "Hi again"}]');
select is((select string_agg(text, ',' order by seq) from core.chat_messages), 'Hi,Hello',
  'CHT-005 5: a message sent twice is there once, in order');
select core.say_in_chat('[{"id": "00000000-0000-7000-8000-0000000000a3", "role": "chat", "text": "Twice", "reply_to": "00000000-0000-7000-8000-0000000000a1"}]');
select is((select count(*)::int from core.chat_messages), 2, 'CHT-005 5: one answer to a message');
select core.set_chat_cards('00000000-0000-7000-8000-0000000000a2', '[{"kind": "made"}]');
select is((select cards from core.chat_messages where role = 'chat'), '[{"kind": "made"}]'::jsonb, 'CHT-005 4: cards change');
select throws_ok($$update core.chat_messages set text = 'x'$$, '42501', null, 'CHT-009: words don''t change');

select pg_temp.sign_in('00000000-0000-4000-8000-00000000000b');
select is((select count(*)::int from core.chat_messages), 0, 'CHT-009 5: nobody else sees it');
select core.set_chat_cards('00000000-0000-7000-8000-0000000000a2', '[]');
select core.clear_chat();
select pg_temp.sign_in('00000000-0000-4000-8000-00000000000a');
select is((select count(*)::int from core.chat_messages where cards = '[{"kind": "made"}]' or role = 'me'), 2,
  'CHT-009 5: nor changes or clears it');

reset role;
update core.chat_messages set created_at = now() - interval '25 hours';
set local role authenticated;
select core.say_in_chat('[{"id": "00000000-0000-7000-8000-0000000000a4", "role": "me", "text": "Next day"}]');
select is((select string_agg(text, ',') from core.chat_messages), 'Next day', 'CHT-009 3: a new conversation after 24 hours');
select core.clear_chat();
select throws_ok(
  $$select core.say_in_chat('[{"id": "00000000-0000-7000-8000-0000000000a5", "role": "chat", "reply_to": "00000000-0000-7000-8000-0000000000a4"}]')$$,
  '23503', null, 'CHT-009 2: an answer that comes after New chat isn''t kept');

-- A Variation written for me.
select food.create_recipe('00000000-0000-7000-8000-000000000001', '00000000-0000-7000-8000-000000000002', 'Katsu curry', 'active');
select food.add_line('00000000-0000-7000-8000-0000000000d1', '00000000-0000-7000-8000-000000000002', '{"position": "a", "text": "Rice"}');
select food.write_variation('00000000-0000-7000-8000-000000000003', '00000000-0000-7000-8000-000000000001',
  '{"name": "Spicier", "servings": 2, "prep_min": 10, "cook_min": 20, "notes": "", "lines": [
     {"position": "a", "text": "Rice", "qty": 200, "unit": "g"}, {"position": "b", "text": "Chilli", "qty": 2, "unit": null}],
    "steps": [{"position": "a", "text": "Cook."}]}');
select food.write_variation('00000000-0000-7000-8000-000000000003', '00000000-0000-7000-8000-000000000001', '{"name": "Spicier"}');
select is((select title || ':' || status || ':' || type from core.items where id = '00000000-0000-7000-8000-000000000003'),
  'Spicier:active:variation', 'CHT-013: it is a Draft Variation');
select is((select count(*)::int from food.variation_lines where variation_id = '00000000-0000-7000-8000-000000000003'), 2,
  'CHT-013: with its lines, once');
select is((select count(*)::int from food.variation_steps where variation_id = '00000000-0000-7000-8000-000000000003'), 1,
  'CHT-013: and its steps');
select is((select count(*)::int from food.variation_lines where variation_id = '00000000-0000-7000-8000-000000000002'), 1,
  'CHT-013: the one it started from is as it was');
select pg_temp.sign_in('00000000-0000-4000-8000-00000000000b');
select throws_ok(
  $$select food.write_variation('00000000-0000-7000-8000-000000000004', '00000000-0000-7000-8000-000000000001', '{"name": "Mine"}')$$,
  'P0002', null, 'CHT-013: not of a Recipe I can''t see');
select * from finish();
rollback;
