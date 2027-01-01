begin;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'study-materials',
  'study-materials',
  true,
  52428800,
  array['application/pdf','text/plain','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.ms-powerpoint','application/vnd.openxmlformats-officedocument.presentationml.presentation','image/jpeg','image/png','image/webp']
)
on conflict (id) do update
set public = true,
    file_size_limit = 52428800,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists study_materials_storage_admin_insert on storage.objects;
create policy study_materials_storage_admin_insert
on storage.objects for insert to authenticated
with check (
  bucket_id = 'study-materials'
  and public.is_admin()
);

drop policy if exists study_materials_storage_admin_update on storage.objects;
create policy study_materials_storage_admin_update
on storage.objects for update to authenticated
using (bucket_id = 'study-materials' and public.is_admin())
with check (bucket_id = 'study-materials' and public.is_admin());

drop policy if exists study_materials_storage_admin_delete on storage.objects;
create policy study_materials_storage_admin_delete
on storage.objects for delete to authenticated
using (bucket_id = 'study-materials' and public.is_admin());

commit;
