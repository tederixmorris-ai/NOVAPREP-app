begin;

alter table public.examinations
  add column if not exists pass_mark numeric(5,2) check (pass_mark is null or pass_mark between 0 and 100),
  add column if not exists randomize_questions boolean not null default true,
  add column if not exists randomize_options boolean not null default true,
  add column if not exists show_answers_after_submission boolean not null default true;

create or replace function public.create_student_examination(
  p_course_id uuid,
  p_topic text default null,
  p_difficulty text default null,
  p_count integer default 20,
  p_mode text default 'practice',
  p_duration_minutes integer default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  exam_id uuid;
  safe_count integer;
  selected_mode public.exam_mode;
  safe_duration integer;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if p_count is null or p_count < 1 or p_count > 100 then
    raise exception 'Question count must be between 1 and 100';
  end if;
  if p_mode not in ('practice', 'examination') then
    raise exception 'Invalid examination mode';
  end if;
  safe_count := p_count;
  selected_mode := p_mode::public.exam_mode;
  safe_duration := case
    when selected_mode = 'examination' then greatest(1, least(coalesce(p_duration_minutes, 90), 600))
    else null
  end;

  insert into public.examinations (
    course_id, title, mode, duration_minutes, total_marks,
    status, allow_review, randomize_questions, randomize_options,
    show_answers_after_submission, created_by
  )
  values (
    p_course_id,
    case when selected_mode = 'examination' then 'Custom examination' else 'Topic practice' end,
    selected_mode,
    safe_duration,
    safe_count,
    'published',
    true,
    true,
    true,
    true,
    auth.uid()
  )
  returning id into exam_id;

  insert into public.examination_questions (examination_id, question_id, position, marks)
  select
    exam_id,
    q.id,
    row_number() over (order by random()),
    1
  from public.questions q
  where q.course_id = p_course_id
    and q.is_published
    and q.verification_status in ('approved', 'published')
    and (p_topic is null or nullif(trim(p_topic), '') is null or q.topic = p_topic)
    and (p_difficulty is null or nullif(trim(p_difficulty), '') is null or q.difficulty = lower(p_difficulty))
  order by random()
  limit safe_count;

  if not exists (select 1 from public.examination_questions where examination_id = exam_id) then
    delete from public.examinations where id = exam_id;
    raise exception 'No approved questions match this configuration';
  end if;

  update public.examinations
  set total_marks = (select count(*) from public.examination_questions where examination_id = exam_id)
  where id = exam_id;

  return exam_id;
end;
$$;

revoke all on function public.create_student_examination(uuid, text, text, integer, text, integer) from public;
grant execute on function public.create_student_examination(uuid, text, text, integer, text, integer) to authenticated;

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
  select
    p_attempt_id,
    eq.question_id,
    case
      when exists (
        select 1
        from public.question_options qo
        where qo.id = nullif(item.value, '')::uuid
          and qo.question_id = eq.question_id
      ) then nullif(item.value, '')::uuid
      else null
    end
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
