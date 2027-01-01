begin;

create table if not exists public.student_question_bookmarks (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (student_id, question_id)
);

create table if not exists public.student_notes (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid references public.courses(id) on delete set null,
  question_id uuid references public.questions(id) on delete cascade,
  title text,
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.student_flashcards (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  front text not null,
  back text not null,
  is_active boolean not null default true,
  next_review_at timestamptz not null default now(),
  review_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, question_id)
);

create table if not exists public.student_question_progress (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  attempted_count integer not null default 0,
  correct_count integer not null default 0,
  missed_count integer not null default 0,
  last_attempt_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (student_id, question_id)
);

create table if not exists public.study_materials (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  description text,
  file_path text not null,
  file_name text,
  mime_type text,
  uploaded_by uuid references public.profiles(id) on delete set null,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.daily_challenges (
  id uuid primary key default gen_random_uuid(),
  challenge_date date not null unique,
  question_id uuid not null references public.questions(id) on delete cascade,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.student_daily_attempts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  challenge_id uuid not null references public.daily_challenges(id) on delete cascade,
  selected_option_id uuid references public.question_options(id) on delete restrict,
  is_correct boolean,
  attempted_at timestamptz not null default now(),
  unique (student_id, challenge_id)
);

alter table public.student_question_progress enable row level security;
alter table public.student_question_bookmarks enable row level security;
alter table public.student_notes enable row level security;
alter table public.student_flashcards enable row level security;
alter table public.study_materials enable row level security;
alter table public.daily_challenges enable row level security;
alter table public.student_daily_attempts enable row level security;

create policy bookmarks_owner_all on public.student_question_bookmarks
for all to authenticated
using (student_id = auth.uid())
with check (student_id = auth.uid());

create policy notes_owner_all on public.student_notes
for all to authenticated
using (student_id = auth.uid())
with check (student_id = auth.uid());

create policy flashcards_owner_all on public.student_flashcards
for all to authenticated
using (student_id = auth.uid())
with check (student_id = auth.uid());

create policy progress_owner_all on public.student_question_progress
for all to authenticated
using (student_id = auth.uid())
with check (student_id = auth.uid());

create policy materials_read_published on public.study_materials
for select to authenticated
using (is_published or public.is_admin());

create policy materials_admin_write on public.study_materials
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy daily_challenge_read on public.daily_challenges
for select to authenticated
using (true);

create policy daily_challenge_admin_write on public.daily_challenges
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy daily_attempt_owner_all on public.student_daily_attempts
for all to authenticated
using (student_id = auth.uid())
with check (student_id = auth.uid());

create or replace function public.toggle_question_bookmark(p_question_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  exists_bookmark boolean;
begin
  exists_bookmark := exists (
    select 1
    from public.student_question_bookmarks
    where student_id = auth.uid() and question_id = p_question_id
  );
  if exists_bookmark then
    delete from public.student_question_bookmarks
    where student_id = auth.uid() and question_id = p_question_id;
    return false;
  end if;
  insert into public.student_question_bookmarks (student_id, question_id)
  values (auth.uid(), p_question_id);
  return true;
end;
$$;

revoke all on function public.toggle_question_bookmark(uuid) from public;
grant execute on function public.toggle_question_bookmark(uuid) to authenticated;

create or replace function public.record_question_attempt(
  p_question_id uuid,
  p_was_correct boolean
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.student_question_progress (
    student_id, question_id, attempted_count, correct_count, missed_count, last_attempt_at
  )
  values (
    auth.uid(), p_question_id, 1,
    case when p_was_correct then 1 else 0 end,
    case when p_was_correct then 0 else 1 end,
    now()
  )
  on conflict (student_id, question_id) do update
  set attempted_count = public.student_question_progress.attempted_count + 1,
      correct_count = public.student_question_progress.correct_count + case when p_was_correct then 1 else 0 end,
      missed_count = public.student_question_progress.missed_count + case when p_was_correct then 0 else 1 end,
      last_attempt_at = now(),
      updated_at = now();
end;
$$;

revoke all on function public.record_question_attempt(uuid, boolean) from public;
grant execute on function public.record_question_attempt(uuid, boolean) to authenticated;

create index if not exists bookmarks_student_idx on public.student_question_bookmarks(student_id, created_at desc);
create index if not exists notes_student_idx on public.student_notes(student_id, updated_at desc);
create index if not exists flashcards_student_review_idx on public.student_flashcards(student_id, next_review_at);
create index if not exists progress_student_missed_idx on public.student_question_progress(student_id, missed_count desc);
create index if not exists materials_course_idx on public.study_materials(course_id, is_published);

commit;
