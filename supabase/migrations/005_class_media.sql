-- Public class photos and videos managed by administrators.
create table if not exists public.class_media (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  media_type text not null check (media_type in ('image', 'video')),
  media_url text not null,
  storage_path text not null,
  created_at timestamptz not null default now()
);

alter table public.class_media enable row level security;

create policy class_media_public_read on public.class_media
for select to anon, authenticated using (true);

create policy class_media_admin_insert on public.class_media
for insert to authenticated with check (public.is_admin());

create policy class_media_admin_delete on public.class_media
for delete to authenticated using (public.is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'class-media',
  'class-media',
  true,
  104857600,
  array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 104857600,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm'];

create policy class_media_read_public on storage.objects
for select to public using (bucket_id = 'class-media');

create policy class_media_admin_upload on storage.objects
for insert to authenticated
with check (bucket_id = 'class-media' and public.is_admin());

create policy class_media_admin_delete on storage.objects
for delete to authenticated
using (bucket_id = 'class-media' and public.is_admin());
