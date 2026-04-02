-- Public bucket for nugget images. Paths: {auth.uid()}/{filename}

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'nugget-images',
  'nugget-images',
  true,
  5242880,
  array['image/png', 'image/jpeg']::text[]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Policies on storage.objects (RLS is enabled by default)

drop policy if exists "Public read nugget images" on storage.objects;
create policy "Public read nugget images"
  on storage.objects for select
  using (bucket_id = 'nugget-images');

drop policy if exists "Users upload to own nugget folder" on storage.objects;
create policy "Users upload to own nugget folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'nugget-images'
    and split_part(name, '/', 1) = auth.uid()::text
  );

drop policy if exists "Users update own nugget images" on storage.objects;
create policy "Users update own nugget images"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'nugget-images'
    and split_part(name, '/', 1) = auth.uid()::text
  );

drop policy if exists "Users delete own nugget images" on storage.objects;
create policy "Users delete own nugget images"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'nugget-images'
    and split_part(name, '/', 1) = auth.uid()::text
  );
