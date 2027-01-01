import { supabase } from '../lib/supabase'

export async function fetchExamination(examinationId) {
  if (!supabase) return { data: null, error: null, source: 'demo' }
  const { data, error } = await supabase.from('examinations').select('id, title, mode, duration_minutes, courses(code), examination_questions(position, marks, questions(id, prompt, explanation, courses(code), question_options(id, option_label, option_text)))').eq('id', examinationId).eq('status', 'published').maybeSingle()
  if (error || !data) return { data: null, error, source: 'demo' }
  const questions = (data.examination_questions || []).sort((a, b) => a.position - b.position).map((item) => {
    const options = (item.questions.question_options || []).sort((a, b) => a.option_label.localeCompare(b.option_label))
    return { id: item.questions.id, prompt: item.questions.prompt, explanation: item.questions.explanation || '', subject: item.questions.courses?.code || null, options: options.map((option) => option.option_text), optionIds: options.map((option) => option.id) }
  })
  return { data: { id: data.id, title: data.title, courseCode: data.courses?.code || '', mode: data.mode === 'examination' ? 'Examination' : 'Practice', durationMinutes: data.duration_minutes, questions }, error: null, source: 'supabase' }
}

export async function createAttempt(examinationId, studentId) {
  if (!supabase) return { data: null, error: new Error('Supabase is not configured.') }
  return supabase.from('examination_attempts').insert({ examination_id: examinationId, student_id: studentId }).select().single()
}

export async function submitAttempt(attemptId, answers, timeSpentSeconds) {
  if (!supabase) return { data: null, error: new Error('Supabase is not configured.') }
  return supabase.rpc('submit_exam_attempt', { p_attempt_id: attemptId, p_answers: answers, p_time_spent_seconds: timeSpentSeconds })
}

export async function getAvailableExaminations(courseId) {
  if (!supabase) return { data: [], error: new Error('Supabase is not configured.') }
  return supabase.from('examinations').select('id, course_id, title, instructions, mode, duration_minutes, total_marks, starts_at, ends_at').eq('course_id', courseId).eq('status', 'published').order('created_at', { ascending: false })
}

export async function createStudentExamination({ courseId, topic, difficulty, count, mode, durationMinutes }) {
  if (!supabase) return { data: null, error: new Error('Supabase is not configured.') }
  const { data, error } = await supabase.rpc('create_student_examination', {
    p_course_id: courseId,
    p_topic: topic || null,
    p_difficulty: difficulty || null,
    p_count: Number(count) || 20,
    p_mode: mode === 'Examination' ? 'examination' : 'practice',
    p_duration_minutes: mode === 'Examination' ? Number(durationMinutes) || 90 : null,
  })
  return { data: data || null, error }
}
