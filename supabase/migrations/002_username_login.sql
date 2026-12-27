-- Allow login with a profile's full name or unique student ID.
-- The function resolves that identifier to the email required by Supabase Auth.
create or replace function public.resolve_login_email(p_username text)
returns text
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  normalized_username text := lower(trim(coalesce(p_username, '')));
  resolved_email text;
  name_matches bigint;
begin
  if normalized_username = '' then
    raise exception 'Enter your name or username.';
  end if;

  -- Student IDs are unique, so prefer an exact student ID match.
  select p.email
    into resolved_email
    from public.profiles p
   where p.is_active
     and lower(trim(p.student_id)) = normalized_username
   limit 1;

  if resolved_email is not null then
    return resolved_email;
  end if;

  -- Full names are not unique. Only resolve them when exactly one active profile matches.
  select count(*), min(p.email)
    into name_matches, resolved_email
    from public.profiles p
   where p.is_active
     and lower(trim(p.full_name)) = normalized_username;

  if name_matches = 1 and resolved_email is not null then
    return resolved_email;
  end if;

  if name_matches > 1 then
    raise exception 'This name is shared by multiple accounts. Use your username instead.';
  end if;

  raise exception 'Name or username not found.';
end;
$$;

revoke all on function public.resolve_login_email(text) from public;
grant execute on function public.resolve_login_email(text) to anon, authenticated;
