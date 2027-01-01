begin;

alter table public.questions
  add column if not exists topic text,
  add column if not exists subtopic text,
  add column if not exists question_type text not null default 'multiple_choice',
  add column if not exists distractor_type text,
  add column if not exists source text,
  add column if not exists ai_generated boolean not null default false,
  add column if not exists verification_status text not null default 'draft',
  add column if not exists verified_by uuid references public.profiles(id) on delete set null,
  add column if not exists verified_at timestamptz,
  add column if not exists import_fingerprint text;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'questions_question_type_check'
      and conrelid = 'public.questions'::regclass
  ) then
    alter table public.questions add constraint questions_question_type_check
      check (question_type in ('multiple_choice', 'true_false', 'short_answer'));
  end if;
  if not exists (
    select 1 from pg_constraint
    where conname = 'questions_verification_status_check'
      and conrelid = 'public.questions'::regclass
  ) then
    alter table public.questions add constraint questions_verification_status_check
      check (verification_status in ('draft', 'pending_review', 'approved', 'rejected', 'published'));
  end if;
end $$;

update public.questions
set verification_status = case
      when is_published then 'published'
      else 'draft'
    end
where verification_status = 'draft';

create unique index if not exists questions_course_import_fingerprint_idx
  on public.questions(course_id, import_fingerprint)
  where import_fingerprint is not null;

create index if not exists questions_review_lookup_idx
  on public.questions(course_id, verification_status, is_published);

create or replace function public.generate_question_fingerprint(
  p_course_id uuid,
  p_prompt text,
  p_option_a text,
  p_option_b text,
  p_option_c text,
  p_option_d text
) returns text
language sql
immutable
as $$
  select p_course_id::text || ':' || encode(
    digest(
      lower(regexp_replace(trim(coalesce(p_prompt, '')), '\s+', ' ', 'g'))
      || '|'
      || lower(regexp_replace(trim(coalesce(p_option_a, '')), '\s+', ' ', 'g'))
      || '|'
      || lower(regexp_replace(trim(coalesce(p_option_b, '')), '\s+', ' ', 'g'))
      || '|'
      || lower(regexp_replace(trim(coalesce(p_option_c, '')), '\s+', ' ', 'g'))
      || '|'
      || lower(regexp_replace(trim(coalesce(p_option_d, '')), '\s+', ' ', 'g')),
      'sha256'
    ),
    'hex'
  );
$$;

revoke all on function public.generate_question_fingerprint(uuid, text, text, text, text, text) from public;
grant execute on function public.generate_question_fingerprint(uuid, text, text, text, text, text) to authenticated;

create or replace function public.guard_question_publication()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'UPDATE' then
    if new.is_published and new.verification_status not in ('approved', 'published') then
      raise exception 'Only approved questions may be published';
    end if;
  end if;

  if new.is_published and new.verification_status = 'approved' then
    new.verification_status := 'published';
  end if;
  if not new.is_published and new.verification_status = 'published' then
    new.verification_status := 'approved';
  end if;
  return new;
end;
$$;

drop trigger if exists questions_guard_publication on public.questions;
create trigger questions_guard_publication
before insert or update on public.questions
for each row execute function public.guard_question_publication();

create or replace function public.guard_exam_question_publication()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1
    from public.questions
    where id = new.question_id
      and is_published
      and verification_status in ('approved', 'published')
  ) then
    raise exception 'Examinations may only include approved and published questions';
  end if;
  return new;
end;
$$;

drop trigger if exists examination_questions_guard_publication on public.examination_questions;
create trigger examination_questions_guard_publication
before insert or update on public.examination_questions
for each row execute function public.guard_exam_question_publication();

commit;
