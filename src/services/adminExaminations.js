import { supabase } from '../lib/supabase'

function mapExam(row) {
  return { id: row.id, title: row.title, course: row.courses?.code || 'Unassigned', mode: row.mode === 'examination' ? 'Examination' : 'Practice', questions: row.examination_questions?.[0]?.count || 0, duration: row.duration_minutes || 0, status: row.status.charAt(0).toUpperCase() + row.status.slice(1), availability: row.starts_at && row.ends_at ? `${new Date(row.starts_at).toLocaleDateString()} – ${new Date(row.ends_at).toLocaleDateString()}` : 'Always available' }
}

export async function fetchAdminExaminations() {
  if (!supabase) return { data: null, error: null, source: 'demo' }
  const { data, error } = await supabase.from('examinations').select('id, title, mode, duration_minutes, status, starts_at, ends_at, courses(code), examination_questions(count)').order('created_at', { ascending: false })
  if (error) return { data: [], error, source: 'supabase' }
  return { data: data.map(mapExam), error: null, source: 'supabase' }
}

export async function createAdminExamination({ courseId, title, mode, duration, status = 'draft', createdBy }) {
  if (!supabase) return { id: Date.now(), title: title.trim(), course: courseId, mode, questions: 0, duration: mode === 'Examination' ? Number(duration) : 0, status: 'Draft', availability: 'Not scheduled' }
  const { data, error } = await supabase.from('examinations').insert({ course_id: courseId, title: title.trim(), mode: mode.toLowerCase(), duration_minutes: mode === 'Examination' ? Number(duration) : null, status: status.toLowerCase(), created_by: createdBy }).select('id, title, mode, duration_minutes, status, starts_at, ends_at, courses(code), examination_questions(count)').single()
  if (error) throw error
  return mapExam(data)
}

export async function setAdminExaminationStatus(id, status) {
  if (!supabase) throw new Error('Supabase is not configured.')
  const update = { status }
  if (status === 'published') {
    const { data, error: examError } = await supabase
      .from('examination_questions')
      .select('question_id')
      .eq('examination_id', id)
      .limit(1)
    if (examError) throw examError
    if (!data?.length) throw new Error('Add at least one approved question before publishing.')
  }
  const { error } = await supabase.from('examinations').update(update).eq('id', id)
  if (error) throw error
}
