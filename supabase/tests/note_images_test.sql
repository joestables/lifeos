-- A Note's photos (ADR-0072 5, NTE-012): many to a Note, each its own
-- attachment of kind `image`, its file under the Note; added and removed
-- by whoever can write the Note, never on another Type.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public;
select plan(7);

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-00000000000a', 'ann@example.com'),
  ('00000000-0000-4000-8000-00000000000b', 'ben@example.com');

create function pg_temp.sign_in(p_person uuid) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_person, 'role', 'authenticated')::text, true),
    set_config('request.jwt.claim.sub', p_person::text, true)
$$;
grant execute on function pg_temp.sign_in(uuid) to authenticated;
set local role authenticated;

select pg_temp.sign_in('00000000-0000-4000-8000-00000000000a');
select core.create_item('00000000-0000-7000-8000-000000000001', 'note', '{"title": "Hall"}');
select core.create_item('00000000-0000-7000-8000-000000000002', 'task', '{"title": "Paint the hall"}');

select core.add_image('00000000-0000-7000-8000-0000000000a1', '00000000-0000-7000-8000-000000000001', 800, 600, 51200);
select core.add_image('00000000-0000-7000-8000-0000000000a2', '00000000-0000-7000-8000-000000000001', 600, 800, 40960);
select core.add_image('00000000-0000-7000-8000-0000000000a2', '00000000-0000-7000-8000-000000000001', 600, 800, 40960);
select is(
  (select array_agg(path order by id) from core.attachments where item_id = '00000000-0000-7000-8000-000000000001' and kind = 'image'),
  array['00000000-0000-7000-8000-000000000001/00000000-0000-7000-8000-0000000000a1.webp',
        '00000000-0000-7000-8000-000000000001/00000000-0000-7000-8000-0000000000a2.webp'],
  'NTE-012: a Note has many photos, each under it; one sent twice is kept once'
);
select throws_ok(
  $$select core.add_image('00000000-0000-7000-8000-0000000000a3', '00000000-0000-7000-8000-000000000002', 800, 600, 1)$$,
  '22023', null,
  'ADR-0072 5: only a Note takes photos in its body'
);
select is(
  core.remove_image('00000000-0000-7000-8000-0000000000a1'),
  '00000000-0000-7000-8000-000000000001/00000000-0000-7000-8000-0000000000a1.webp',
  'NTE-012 3: a photo taken out goes, its path given for its file'
);
select is(
  core.remove_image('00000000-0000-7000-8000-0000000000a1'),
  null,
  'NTE-012 3: taken out again, nothing more'
);
select throws_ok(
  $$insert into core.attachments (item_id, kind, path) values
    ('00000000-0000-7000-8000-000000000001', 'file', 'x')$$,
  '23514', null,
  'ADR-0072 5: an attachment is a photo or a Note''s photo, nothing else'
);

-- Ben can't see Ann's Note, so can't add to it or take from it.
select pg_temp.sign_in('00000000-0000-4000-8000-00000000000b');
select throws_ok(
  $$select core.add_image('00000000-0000-7000-8000-0000000000a4', '00000000-0000-7000-8000-000000000001', 800, 600, 1)$$,
  '22023', null,
  'ACC-002: Ben can''t put a photo in Ann''s Note'
);
select is(
  core.remove_image('00000000-0000-7000-8000-0000000000a2'),
  null,
  'ACC-002: nor take one out'
);

select * from finish();
rollback;
