begin;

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
  if not exists (select 1 from public.profiles where id = auth.uid() and is_active) then
    raise exception 'This account is inactive';
  end if;
  if not exists (select 1 from public.courses where id = p_course_id and is_active) then
    raise exception 'This course is not available';
  end if;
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
  select exam_id, q.id, row_number() over (order by random()), 1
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

create or replace function public.guard_daily_attempt()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  challenge_question_id uuid;
begin
  if new.student_id <> auth.uid() then
    raise exception 'You can only submit your own daily challenge';
  end if;

  select dc.question_id into challenge_question_id
  from public.daily_challenges dc
  where dc.id = new.challenge_id;

  if challenge_question_id is null then
    raise exception 'Daily challenge not found';
  end if;

  if new.selected_option_id is not null then
    if not exists (
      select 1
      from public.question_options qo
      where qo.id = new.selected_option_id
        and qo.question_id = challenge_question_id
    ) then
      raise exception 'Selected option does not belong to this daily challenge';
    end if;
  end if;

  new.is_correct := (
    new.selected_option_id is not null
    and exists (
      select 1
      from public.question_answer_keys ak
      where ak.question_id = challenge_question_id
        and ak.option_id = new.selected_option_id
    )
  );

  return new;
end;
$$;

drop trigger if exists daily_attempt_guard on public.student_daily_attempts;
create trigger daily_attempt_guard
before insert or update on public.student_daily_attempts
for each row execute function public.guard_daily_attempt();

commit;
