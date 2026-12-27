-- Add a dedicated username for account creation and login.
alter table public.profiles
  add column if not exists username text;

-- Preserve existing student IDs as usernames for accounts that already exist.
update public.profiles
set username = lower(trim(student_id))
where username is null
  and nullif(trim(student_id), '') is not null;

-- Usernames are case-insensitive and unique.
create unique index if not exists profiles_username_unique_idx
  on public.profiles (lower(username))
  where username is not null;

-- Store username metadata when a new account is created.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  account_username text := lower(trim(coalesce(new.raw_user_meta_data ->> 'username', new.raw_user_meta_data ->> 'studentId', '')));
begin
  insert into public.profiles (id, full_name, email, student_id, username, display_name)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'fullName'), ''), split_part(new.email, '@', 1)),
    new.email,
    nullif(account_username, ''),
    nullif(account_username, ''),
    nullif(trim(new.raw_user_meta_data ->> 'fullName'), '')
  );
  return new;
end;
$$;

-- Resolve a full name or username to the internal auth email.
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

  select p.email
    into resolved_email
    from public.profiles p
   where p.is_active
     and (lower(trim(p.username)) = normalized_username
          or lower(trim(p.student_id)) = normalized_username)
   limit 1;

  if resolved_email is not null then
    return resolved_email;
  end if;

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
