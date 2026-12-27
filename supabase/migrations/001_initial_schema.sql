-- NOVAPREP initial schema
-- Apply with Supabase CLI or the Supabase SQL editor.
-- The frontend must never use a service-role key.

create extension if not exists pgcrypto;

create type public.user_role as enum ('student', 'admin');
create type public.exam_mode as enum ('practice', 'examination');
create type public.exam_status as enum ('draft', 'published', 'archived');
create type public.attempt_status as enum ('in_progress', 'submitted', 'expired', 'abandoned');

create table public.departments (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  code text unique,
  created_at timestamptz not null default now()
);

create table public.academic_levels (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  sort_order smallint not null default 0 check (sort_order >= 0),
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(trim(full_name)) >= 2),
  email text,
  student_id text unique,
  department_id uuid references public.departments(id) on delete set null,
  academic_level_id uuid references public.academic_levels(id) on delete set null,
  role public.user_role not null default 'student',
  is_active boolean not null default true,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  title text not null,
  description text,
  department_id uuid references public.departments(id) on delete set null,
  academic_level_id uuid references public.academic_levels(id) on delete set null,
  lecturer_name text,
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.course_enrollments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  enrolled_at timestamptz not null default now(),
  unique (course_id, student_id)
);

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  topic text,
  prompt text not null,
  explanation text,
  difficulty text not null default 'starter' check (difficulty in ('starter', 'intermediate', 'advanced')),
  is_published boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.question_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  option_label char(1) not null check (option_label in ('A', 'B', 'C', 'D')),
  option_text text not null,
  unique (question_id, option_label)
);

-- Correct answers are intentionally isolated from the student-readable options table.
create table public.question_answer_keys (
  question_id uuid primary key references public.questions(id) on delete cascade,
  option_id uuid not null references public.question_options(id) on delete restrict,
  updated_at timestamptz not null default now()
);

create table public.examinations (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  instructions text,
  mode public.exam_mode not null default 'practice',
  duration_minutes integer check (duration_minutes is null or duration_minutes between 1 and 600),
  total_marks integer not null default 0 check (total_marks >= 0),
  status public.exam_status not null default 'draft',
  starts_at timestamptz,
  ends_at timestamptz,
  allow_review boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at is null or starts_at is null or ends_at > starts_at),
  check (mode = 'practice' or duration_minutes is not null)
);

create table public.examination_questions (
  examination_id uuid not null references public.examinations(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete restrict,
  position integer not null check (position > 0),
  marks numeric(6, 2) not null default 1 check (marks > 0),
  primary key (examination_id, question_id),
  unique (examination_id, position)
);

create table public.examination_attempts (
  id uuid primary key default gen_random_uuid(),
  examination_id uuid not null references public.examinations(id) on delete restrict,
  student_id uuid not null references public.profiles(id) on delete restrict,
  status public.attempt_status not null default 'in_progress',
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  time_spent_seconds integer check (time_spent_seconds is null or time_spent_seconds >= 0),
  score numeric(8, 2),
  percentage numeric(5, 2) check (percentage is null or percentage between 0 and 100),
  correct_count integer,
  incorrect_count integer,
  unanswered_count integer,
  unique (id, student_id)
);

create table public.student_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.examination_attempts(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete restrict,
  selected_option_id uuid references public.question_options(id) on delete restrict,
  answered_at timestamptz not null default now(),
  unique (attempt_id, question_id)
);

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  audience text not null default 'all' check (audience in ('all', 'students', 'admins')),
  is_published boolean not null default false,
  published_at timestamptz,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index profiles_department_idx on public.profiles(department_id);
create index profiles_level_idx on public.profiles(academic_level_id);
create index courses_department_level_idx on public.courses(department_id, academic_level_id);
create index enrollments_student_idx on public.course_enrollments(student_id);
create index questions_course_published_idx on public.questions(course_id, is_published);
create index question_options_question_idx on public.question_options(question_id);
create index exams_course_status_idx on public.examinations(course_id, status);
create index exam_questions_exam_position_idx on public.examination_questions(examination_id, position);
create index attempts_student_date_idx on public.examination_attempts(student_id, started_at desc);
create index attempts_exam_status_idx on public.examination_attempts(examination_id, status);
create index answers_attempt_idx on public.student_answers(attempt_id);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin' and is_active);
$$;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_touch_updated_at before update on public.profiles for each row execute function public.touch_updated_at();
create trigger courses_touch_updated_at before update on public.courses for each row execute function public.touch_updated_at();
create trigger questions_touch_updated_at before update on public.questions for each row execute function public.touch_updated_at();
create trigger examinations_touch_updated_at before update on public.examinations for each row execute function public.touch_updated_at();

create or replace function public.prevent_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    raise exception 'Only an administrator can change account roles';
  end if;
  return new;
end;
$$;
create trigger profiles_prevent_role_escalation before update on public.profiles for each row execute function public.prevent_role_escalation();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, student_id, display_name)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'fullName'), ''), split_part(new.email, '@', 1)),
    new.email,
    nullif(trim(new.raw_user_meta_data ->> 'studentId'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'fullName'), '')
  );
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

alter table public.departments enable row level security;
alter table public.academic_levels enable row level security;
alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.course_enrollments enable row level security;
alter table public.questions enable row level security;
alter table public.question_options enable row level security;
alter table public.question_answer_keys enable row level security;
alter table public.examinations enable row level security;
alter table public.examination_questions enable row level security;
alter table public.examination_attempts enable row level security;
alter table public.student_answers enable row level security;
alter table public.announcements enable row level security;

create policy departments_read on public.departments for select to authenticated using (true);
create policy levels_read on public.academic_levels for select to authenticated using (true);
create policy profiles_read_own_or_admin on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
create policy profiles_update_own_safe on public.profiles for update to authenticated using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());

create policy courses_read_active_or_admin on public.courses for select to authenticated using (is_active or public.is_admin());
create policy courses_admin_insert on public.courses for insert to authenticated with check (public.is_admin());
create policy courses_admin_update on public.courses for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy courses_admin_delete on public.courses for delete to authenticated using (public.is_admin());

create policy enrollments_read_own_or_admin on public.course_enrollments for select to authenticated using (student_id = auth.uid() or public.is_admin());
create policy enrollments_admin_write on public.course_enrollments for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy questions_read_published_or_admin on public.questions for select to authenticated using (is_published or public.is_admin());
create policy questions_admin_write on public.questions for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy options_read_published_or_admin on public.question_options for select to authenticated using (exists (select 1 from public.questions q where q.id = question_id and (q.is_published or public.is_admin())));
create policy options_admin_write on public.question_options for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy answer_keys_admin_only on public.question_answer_keys for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy exams_read_available_or_admin on public.examinations for select to authenticated using (public.is_admin() or (status = 'published' and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at >= now())));
create policy exams_admin_write on public.examinations for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy exam_questions_read_available_or_admin on public.examination_questions for select to authenticated using (public.is_admin() or exists (select 1 from public.examinations e where e.id = examination_id and e.status = 'published' and (e.starts_at is null or e.starts_at <= now()) and (e.ends_at is null or e.ends_at >= now())));
create policy exam_questions_admin_write on public.examination_questions for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy attempts_read_own_or_admin on public.examination_attempts for select to authenticated using (student_id = auth.uid() or public.is_admin());
create policy attempts_insert_own on public.examination_attempts for insert to authenticated with check (student_id = auth.uid() and status = 'in_progress');
create policy attempts_admin_update on public.examination_attempts for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy answers_read_own_or_admin on public.student_answers for select to authenticated using (exists (select 1 from public.examination_attempts a where a.id = attempt_id and (a.student_id = auth.uid() or public.is_admin())));
create policy answers_insert_own_in_progress on public.student_answers for insert to authenticated with check (exists (select 1 from public.examination_attempts a where a.id = attempt_id and a.student_id = auth.uid() and a.status = 'in_progress'));
create policy answers_update_own_in_progress on public.student_answers for update to authenticated using (exists (select 1 from public.examination_attempts a where a.id = attempt_id and a.student_id = auth.uid() and a.status = 'in_progress')) with check (exists (select 1 from public.examination_attempts a where a.id = attempt_id and a.student_id = auth.uid() and a.status = 'in_progress'));

create policy announcements_read_published on public.announcements for select to authenticated using (is_published and (audience = 'all' or audience = 'students' or (audience = 'admins' and public.is_admin())));
create policy announcements_admin_write on public.announcements for all to authenticated using (public.is_admin()) with check (public.is_admin());

create or replace function public.submit_exam_attempt(p_attempt_id uuid, p_answers jsonb, p_time_spent_seconds integer default null)
returns public.examination_attempts
language plpgsql
security definer
set search_path = public
as $$
declare
  attempt public.examination_attempts;
  total_questions integer;
  answered_count integer;
  correct_count integer;
  total_marks numeric;
  earned_marks numeric;
begin
  select * into attempt from public.examination_attempts where id = p_attempt_id and student_id = auth.uid() for update;
  if attempt.id is null then raise exception 'Attempt not found'; end if;
  if attempt.status <> 'in_progress' then raise exception 'This attempt has already been submitted'; end if;

  insert into public.student_answers (attempt_id, question_id, selected_option_id)
  select p_attempt_id, eq.question_id, nullif(item.value, '')::uuid
  from jsonb_each_text(coalesce(p_answers, '{}'::jsonb)) item
  join public.examination_questions eq on eq.examination_id = attempt.examination_id and eq.question_id = item.key::uuid
  on conflict (attempt_id, question_id) do update set selected_option_id = excluded.selected_option_id, answered_at = now();

  select count(*) into total_questions from public.examination_questions where examination_id = attempt.examination_id;
  select count(*) into answered_count from public.student_answers where attempt_id = p_attempt_id and selected_option_id is not null;
  select count(*) into correct_count from public.student_answers sa join public.question_answer_keys ak on ak.question_id = sa.question_id and ak.option_id = sa.selected_option_id where sa.attempt_id = p_attempt_id;
  select coalesce(sum(eq.marks), 0) into total_marks from public.examination_questions eq where eq.examination_id = attempt.examination_id;
  select coalesce(sum(eq.marks), 0) into earned_marks from public.examination_questions eq join public.student_answers sa on sa.question_id = eq.question_id and sa.attempt_id = p_attempt_id join public.question_answer_keys ak on ak.question_id = sa.question_id and ak.option_id = sa.selected_option_id where eq.examination_id = attempt.examination_id;

  update public.examination_attempts set status = 'submitted', submitted_at = now(), time_spent_seconds = greatest(coalesce(p_time_spent_seconds, 0), 0), score = earned_marks, percentage = case when total_marks > 0 then round((earned_marks / total_marks) * 100, 2) else 0 end, correct_count = correct_count, incorrect_count = greatest(answered_count - correct_count, 0), unanswered_count = greatest(total_questions - answered_count, 0) where id = p_attempt_id returning * into attempt;
  return attempt;
end;
$$;

revoke all on function public.submit_exam_attempt(uuid, jsonb, integer) from public;
grant execute on function public.submit_exam_attempt(uuid, jsonb, integer) to authenticated;

create or replace function public.get_leaderboard(requested_course_id uuid default null)
returns table (rank bigint, display_name text, score numeric, attempts bigint, course text)
language sql
stable
security definer
set search_path = public
as $$
  with aggregated as (
    select
      ea.student_id,
      coalesce(nullif(trim(p.display_name), ''), 'Novarian') as display_name,
      round(avg(ea.percentage), 2) as score,
      count(*) as attempts
    from public.examination_attempts ea
    join public.profiles p on p.id = ea.student_id
    join public.examinations e on e.id = ea.examination_id
    where ea.status = 'submitted'
      and ea.percentage is not null
      and (requested_course_id is null or e.course_id = requested_course_id)
    group by ea.student_id, p.display_name
  ), ranked as (
    select row_number() over (order by score desc, attempts desc, display_name) as rank, display_name, score, attempts
    from aggregated
  )
  select rank, display_name, score, attempts,
    case when requested_course_id is null then 'Overall' else (select c.code from public.courses c where c.id = requested_course_id) end
  from ranked
  order by rank
  limit 100;
$$;

revoke all on function public.get_leaderboard(uuid) from public;
grant execute on function public.get_leaderboard(uuid) to authenticated;

insert into public.academic_levels (name, sort_order) values ('100L', 100), ('200L', 200), ('300L', 300), ('400L', 400), ('500L', 500) on conflict (name) do nothing;
insert into public.departments (name, code) values ('General Studies', 'GST'), ('Physical Sciences', 'PHS'), ('Life Sciences', 'LFS') on conflict (name) do nothing;
