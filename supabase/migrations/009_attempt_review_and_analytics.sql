begin;

create or replace function public.get_attempt_review(p_attempt_id uuid)
returns table (
  question_id uuid,
  prompt text,
  explanation text,
  topic text,
  subtopic text,
  difficulty text,
  selected_option_id uuid,
  selected_option_text text,
  correct_option_id uuid,
  correct_option_text text,
  is_correct boolean
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  attempt_owner uuid;
begin
  select student_id into attempt_owner
  from public.examination_attempts
  where id = p_attempt_id;

  if attempt_owner is null then
    raise exception 'Attempt not found';
  end if;
  if attempt_owner <> auth.uid() and not public.is_admin() then
    raise exception 'You cannot review another student attempt';
  end if;

  return query
  select
    q.id,
    q.prompt,
    q.explanation,
    q.topic,
    q.subtopic,
    q.difficulty,
    sa.selected_option_id,
    selected.option_text,
    ak.option_id,
    correct.option_text,
    (ak.option_id = sa.selected_option_id)
  from public.examination_attempts ea
  join public.examination_questions eq on eq.examination_id = ea.examination_id
  join public.questions q on q.id = eq.question_id
  left join public.student_answers sa
    on sa.attempt_id = ea.id and sa.question_id = q.id
  left join public.question_options selected on selected.id = sa.selected_option_id
  join public.question_answer_keys ak on ak.question_id = q.id
  join public.question_options correct on correct.id = ak.option_id
  where ea.id = p_attempt_id
  order by eq.position;
end;
$$;

revoke all on function public.get_attempt_review(uuid) from public;
grant execute on function public.get_attempt_review(uuid) to authenticated;

create or replace function public.get_student_analytics(p_student_id uuid default null)
returns table (
  course_code text,
  topic text,
  difficulty text,
  attempted bigint,
  correct_count bigint,
  percentage numeric
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  target_student uuid;
begin
  target_student := coalesce(p_student_id, auth.uid());
  if target_student <> auth.uid() and not public.is_admin() then
    raise exception 'You cannot view another student analytics';
  end if;

  return query
  with answer_rows as (
    select
      c.code as course_code,
      coalesce(nullif(trim(q.topic), ''), 'Uncategorised') as topic,
      q.difficulty,
      sa.id,
      (ak.option_id = sa.selected_option_id) as is_correct
    from public.examination_attempts ea
    join public.examinations e on e.id = ea.examination_id
    join public.courses c on c.id = e.course_id
    join public.student_answers sa on sa.attempt_id = ea.id
    join public.questions q on q.id = sa.question_id
    join public.question_answer_keys ak on ak.question_id = q.id
    where ea.student_id = target_student
      and ea.status = 'submitted'
      and sa.selected_option_id is not null
  )
  select
    ar.course_code,
    ar.topic,
    ar.difficulty,
    count(*) as attempted,
    count(*) filter (where ar.is_correct) as correct_count,
    round((count(*) filter (where ar.is_correct)::numeric / count(*)::numeric) * 100, 2) as percentage
  from answer_rows ar
  group by ar.course_code, ar.topic, ar.difficulty
  order by ar.course_code, ar.topic, ar.difficulty;
end;
$$;

revoke all on function public.get_student_analytics(uuid) from public;
grant execute on function public.get_student_analytics(uuid) to authenticated;

comment on function public.get_attempt_review(uuid) is
  'Returns detailed, server-authoritative answer review for the attempt owner or an administrator.';
comment on function public.get_student_analytics(uuid) is
  'Aggregates real submitted-answer performance by course, topic and difficulty.';

commit;
