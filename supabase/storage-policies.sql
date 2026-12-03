-- ============================================================================
-- Image-O-Mania — Storage access rules for the "designs" bucket
--
-- Anyone may VIEW designs (the site is public). Only the admin account may
-- upload, overwrite or delete anything. This is what actually protects the
-- site: the admin login page only hides buttons, and the publishable key in
-- the browser can do nothing these policies do not allow.
--
-- Before running:
--   1. Supabase Dashboard → Authentication → Users → "Add user": create the
--      admin account (email + strong password). Copy its User UID.
--   2. Authentication → Sign In / Providers: turn OFF "Allow new users to
--      sign up", so nobody else can create an account.
--   3. Replace ADMIN_USER_ID below with that UID (keep the quotes).
-- Then run this whole file in Dashboard → SQL Editor.
-- ============================================================================

-- 1. Bucket: public reads, 10 MB limit, images (+ the two JSON index files) only
insert into storage.buckets (id, name, public)
values ('designs', 'designs', true)
on conflict (id) do update set public = true;

update storage.buckets
set file_size_limit    = 10485760,  -- 10 MB, same as MAX_UPLOAD_BYTES in admin.html
    allowed_mime_types = array[
      'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml',
      'application/json'          -- carousel-posts/meta.json and categories.json
    ]
where id = 'designs';

-- 2. Remove every existing policy on this bucket (including any that let
--    anonymous visitors insert, update or delete), then recreate them below.
do $$
declare p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and (coalesce(qual, '') ilike '%designs%' or coalesce(with_check, '') ilike '%designs%')
  loop
    execute format('drop policy %I on storage.objects', p.policyname);
  end loop;
end $$;

-- 3. Everyone can list and read designs
create policy "designs: public read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'designs');

-- 4. Only the admin can write
create policy "designs: admin insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'designs' and (select auth.uid()) = 'ADMIN_USER_ID'::uuid);

create policy "designs: admin update"
  on storage.objects for update
  to authenticated
  using      (bucket_id = 'designs' and (select auth.uid()) = 'ADMIN_USER_ID'::uuid)
  with check (bucket_id = 'designs' and (select auth.uid()) = 'ADMIN_USER_ID'::uuid);

create policy "designs: admin delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'designs' and (select auth.uid()) = 'ADMIN_USER_ID'::uuid);

-- 5. Check: should list exactly the four policies above
select policyname, cmd, roles from pg_policies
where schemaname = 'storage' and tablename = 'objects' and policyname like 'designs:%';
