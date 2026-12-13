-- ADR-0072 5: photos in a Note (NTE-012). Each is a core.attachments row of
-- the new kind `image`, many to a Note (a Recipe's or a garment's `photo`
-- stays one to an Item), its file in the private `photos` bucket at
-- `{note id}/{attachment id}.webp`, made WebP on the device as a Recipe's
-- photo is (ADR-0052). The body names it as `![](photo:<attachment id>)`.
-- Read and written as the Note is, by the policies already on the table
-- and the bucket.

alter table core.attachments drop constraint attachments_kind_check;
alter table core.attachments add constraint attachments_kind_check
  check (kind in ('photo', 'image'));

-- A photo added to a Note. Idempotent: sent again, the same one stays.
create function core.add_image(
  p_id uuid, p_item uuid, p_width integer, p_height integer, p_bytes integer
) returns core.attachments
language plpgsql set search_path = '' as $$
declare
  r core.attachments;
begin
  select * into r from core.attachments where id = p_id;
  if r.id is not null then
    return r;
  end if;
  if not exists (select 1 from core.items where id = p_item and type = 'note') then
    raise exception 'Only a Note takes photos in its body' using errcode = '22023';
  end if;
  insert into core.attachments (id, item_id, kind, path, width, height, bytes)
  values (p_id, p_item, 'image', p_item || '/' || p_id || '.webp', p_width, p_height, p_bytes)
  returning * into r;
  return r;
end
$$;

-- A Note's photo, gone from its body. Returns its file's path, for the app
-- to remove from Storage; null when it was already gone.
create function core.remove_image(p_id uuid) returns text
language sql set search_path = '' as $$
  delete from core.attachments where id = p_id and kind = 'image' returning path
$$;

grant execute on function core.add_image(uuid, uuid, integer, integer, integer) to authenticated;
grant execute on function core.remove_image(uuid) to authenticated;

-- Search reads a Note's text past what only shapes it (ADR-0072 3): the
-- line between blocks, a photo's reference and a link's address.
create or replace function core_private.item_search(p_id uuid, p_title text, p_body text)
returns tsvector
language sql stable security definer set search_path = '' as $$
  select setweight(to_tsvector('simple', coalesce(p_title, '')), 'A')
    || setweight(to_tsvector('simple', coalesce((
         select string_agg(l.name, ' ') from core.item_labels il join core.labels l on l.id = il.label_id
         where il.item_id = p_id), '')), 'B')
    || setweight(to_tsvector('simple', coalesce(regexp_replace(p_body,
         '<!--.*?-->|!\[[^\]]*\]\(photo:[^)]*\)|\]\([^)]*\)', ' ', 'g'), '')), 'C')
$$;
