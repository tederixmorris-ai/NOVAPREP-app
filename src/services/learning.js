import { supabase } from '../lib/supabase'

export async function fetchBookmarks(userId) {
  if (!supabase) return { data: [], error: null }
  const { data, error } = await supabase
    .from('student_question_bookmarks')
    .select('id,created_at,questions(id,prompt,explanation,difficulty,courses(code))')
    .eq('student_id', userId)
    .order('created_at', { ascending: false })
  return { data: data || [], error }
}

export async function toggleBookmark(questionId) {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { data, error } = await supabase.rpc('toggle_question_bookmark', { p_question_id: questionId })
  if (error) throw error
  return data
}

export async function fetchNotes(userId) {
  if (!supabase) return { data: [], error: null }
  const { data, error } = await supabase.from('student_notes').select('id,title,body,created_at,updated_at,courses(code)').eq('student_id', userId).order('updated_at', { ascending: false })
  return { data: data || [], error }
}

export async function saveNote({ id, title, body, courseId, questionId }) {
  if (!supabase) throw new Error('Supabase is not configured.')
  const record = { title: title || null, body, course_id: courseId || null, question_id: questionId || null }
  const query = id
    ? supabase.from('student_notes').update(record).eq('id', id).select().single()
    : supabase.from('student_notes').insert(record).select().single()
  const { data, error } = await query
  if (error) throw error
  return data
}

export async function deleteNote(id) {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { error } = await supabase.from('student_notes').delete().eq('id', id)
  if (error) throw error
}

export async function fetchFlashcards(userId) {
  if (!supabase) return { data: [], error: null }
  const { data, error } = await supabase.from('student_flashcards').select('id,front,back,next_review_at,review_count,question_id').eq('student_id', userId).eq('is_active', true).order('next_review_at').order('created_at')
  return { data: data || [], error }
}

export async function fetchStudyMaterials(courseId) {
  if (!supabase) return { data: [], error: null }
  let query = supabase.from('study_materials').select('id,title,description,file_path,file_name,mime_type,course_id,courses(code,title)').eq('is_published', true).order('created_at', { ascending: false })
  if (courseId) query = query.eq('course_id', courseId)
  const { data, error } = await query
  return { data: data || [], error }
}

export async function fetchWeakAreas(userId) {
  if (!supabase) return { data: [], error: null }
  const { data, error } = await supabase
    .from('student_question_progress')
    .select('id,attempted_count,correct_count,missed_count,questions(id,prompt,topic,difficulty,courses(code))')
    .eq('student_id', userId)
    .order('missed_count', { ascending: false })
    .limit(20)
  return { data: data || [], error }
}
