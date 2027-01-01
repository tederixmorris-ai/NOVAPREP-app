import { supabase } from '../lib/supabase'
import { getLocalResults } from '../data/results'

function mapAttempt(row) {
  const total = Number(row.correct_count || 0) + Number(row.incorrect_count || 0) + Number(row.unanswered_count || 0)
  return { id: row.id, title: row.examinations?.title || 'Examination', courseCode: row.examinations?.courses?.code || 'Course', date: row.submitted_at || row.started_at, score: Number(row.correct_count || 0), total, percentage: Number(row.percentage || 0), duration: row.time_spent_seconds ? `${Math.round(row.time_spent_seconds / 60)} min` : 'Not recorded', mode: row.examinations?.mode === 'examination' ? 'Examination' : 'Practice' }
}

export async function fetchStudentResults(studentId, { liveOnly = false } = {}) {
  const localResults = getLocalResults()
  if (!supabase || !studentId) return { data: liveOnly ? [] : localResults, error: null, source: liveOnly ? 'supabase' : localResults.length ? 'local' : 'demo' }
  const { data, error } = await supabase.from('examination_attempts').select('id, started_at, submitted_at, time_spent_seconds, percentage, correct_count, incorrect_count, unanswered_count, examinations(title, mode, courses(code))').eq('student_id', studentId).eq('status', 'submitted').order('submitted_at', { ascending: false })
  if (error) return { data: liveOnly ? [] : localResults, error, source: liveOnly ? 'supabase' : localResults.length ? 'local' : 'supabase' }
  const liveResults = (data || []).map(mapAttempt)
  const liveIds = new Set(liveResults.map((result) => result.id))
  return { data: liveOnly ? liveResults : [...liveResults, ...localResults.filter((result) => !liveIds.has(result.id))], error: null, source: 'supabase' }
}

export async function fetchStudentAnalytics(studentId) {
  if (!supabase || !studentId) return { data: [], error: null }
  const { data, error } = await supabase.rpc('get_student_analytics', { p_student_id: studentId })
  return { data: data || [], error }
}

export async function fetchAttemptReview(attemptId) {
  if (!supabase || !attemptId) return { data: [], error: null }
  const { data, error } = await supabase.rpc('get_attempt_review', { p_attempt_id: attemptId })
  return { data: data || [], error }
}
