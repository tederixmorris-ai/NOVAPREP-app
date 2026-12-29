-- Harden live examination attempts so browser-controlled values cannot bypass
-- publication, availability, duplicate-active-attempt and duration rules.

begin;

create unique index if not exists examination_attempts_one_active_idx
  on public.examination_attempts(examination_id, student_id)
  where status = 'in_progress';

drop policy if exists attempts_insert_own on public.examination_attempts;
create policy attempts_insert_own on public.examination_attempts
for insert to authenticated
with check (
  student_id = auth.uid()
  and status = 'in_progress'
  and exists (
    select 1 from public.examinations e
    where e.id = examination_id
      and e.status = 'published'
      and (e.starts_at is null or e.starts_at <= now())
      and (e.ends_at is null or e.ends_at >= now())
  )
  and not exists (
    select 1 from public.examination_attempts existing
    where existing.examination_id = examination_id
      and existing.student_id = auth.uid()
      and existing.status = 'in_progress'
  )
);

create or replace function public.submit_exam_attempt(p_attempt_id uuid, p_answers jsonb, p_time_spent_seconds integer default null)
returns public.examination_attempts
language plpgsql
security definer
set search_path = public
as $$
declare
  attempt public.examination_attempts;
  exam public.examinations;
  total_questions integer;
  answered_count integer;
  correct_count integer;
  total_marks numeric;
  earned_marks numeric;
  server_elapsed integer;
begin
  select * into attempt
  from public.examination_attempts
  where id = p_attempt_id and student_id = auth.uid()
  for update;

  if attempt.id is null then raise exception 'Attempt not found'; end if;
  if attempt.status <> 'in_progress' then raise exception 'This attempt has already been submitted'; end if;

  select * into exam from public.examinations where id = attempt.examination_id;
  server_elapsed := greatest(floor(extract(epoch from (now() - attempt.started_at)))::integer, 0);

  if exam.duration_minutes is not null and server_elapsed > exam.duration_minutes * 60 then
    update public.examination_attempts
    set status = 'expired', submitted_at = now(), time_spent_seconds = exam.duration_minutes * 60
    where id = p_attempt_id;
    raise exception 'This examination attempt has expired';
  end if;

  insert into public.student_answers (attempt_id, question_id, selected_option_id)
  select p_attempt_id, eq.question_id, nullif(item.value, '')::uuid
  from jsonb_each_text(coalesce(p_answers, '{}'::jsonb)) item
  join public.examination_questions eq
    on eq.examination_id = attempt.examination_id
   and eq.question_id = item.key::uuid
  on conflict (attempt_id, question_id) do update
    set selected_option_id = excluded.selected_option_id, answered_at = now();

  select count(*) into total_questions
  from public.examination_questions
  where examination_id = attempt.examination_id;

  select count(*) into answered_count
  from public.student_answers
  where attempt_id = p_attempt_id and selected_option_id is not null;

  select count(*) into correct_count
  from public.student_answers sa
  join public.question_answer_keys ak
    on ak.question_id = sa.question_id and ak.option_id = sa.selected_option_id
  where sa.attempt_id = p_attempt_id;

  select coalesce(sum(eq.marks), 0) into total_marks
  from public.examination_questions eq
  where eq.examination_id = attempt.examination_id;

  select coalesce(sum(eq.marks), 0) into earned_marks
  from public.examination_questions eq
  join public.student_answers sa
    on sa.question_id = eq.question_id and sa.attempt_id = p_attempt_id
  join public.question_answer_keys ak
    on ak.question_id = sa.question_id and ak.option_id = sa.selected_option_id
  where eq.examination_id = attempt.examination_id;

  update public.examination_attempts
  set status = 'submitted',
      submitted_at = now(),
      time_spent_seconds = server_elapsed,
      score = earned_marks,
      percentage = case when total_marks > 0 then round((earned_marks / total_marks) * 100, 2) else 0 end,
      correct_count = correct_count,
      incorrect_count = greatest(answered_count - correct_count, 0),
      unanswered_count = greatest(total_questions - answered_count, 0)
  where id = p_attempt_id
  returning * into attempt;

  return attempt;
end;
$$;

revoke all on function public.submit_exam_attempt(uuid, jsonb, integer) from public;
grant execute on function public.submit_exam_attempt(uuid, jsonb, integer) to authenticated;

commit;
