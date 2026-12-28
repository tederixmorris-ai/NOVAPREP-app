-- Keep the first administration account limited to the Tederix username.
-- This migration never contains a password; set or reset credentials in Supabase Auth.

begin;

-- Normalize the current state before installing the guard. The trigger from the
-- initial schema blocks role changes made without an authenticated user context,
-- which includes running this migration from the SQL editor.
alter table public.profiles disable trigger profiles_prevent_role_escalation;

update public.profiles
set role = case
  when lower(trim(coalesce(username, student_id, ''))) = 'tederix' then 'admin'::public.user_role
  else 'student'::public.user_role
end;

alter table public.profiles enable trigger profiles_prevent_role_escalation;

create or replace function public.enforce_tederix_admin()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if lower(trim(coalesce(new.username, new.student_id, ''))) = 'tederix' then
    new.role := 'admin';
  elsif new.role = 'admin' then
    raise exception 'Only the Tederix account can have administrator access';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_tederix_admin_guard on public.profiles;
create trigger profiles_tederix_admin_guard
before insert or update of username, student_id, role on public.profiles
for each row execute function public.enforce_tederix_admin();

commit;
