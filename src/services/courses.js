import { supabase } from '../lib/supabase'
import { courses as demoCourses, getCourse as getDemoCourse, normalizeCourseCode } from '../data/courses'

function mapCourse(row) {
  return {
    id: row.id,
    code: normalizeCourseCode(row.code),
    title: row.title,
    department: row.departments?.name || 'General Studies',
    lecturer: row.lecturer_name || 'Course lecturer',
    description: row.description || 'Course details will be available here.',
    progress: 0,
    questions: row.questions?.[0]?.count || 0,
    tests: row.examinations?.[0]?.count || 0,
    color: 'blue',
    testsAvailable: [],
  }
}

export async function fetchCourses() {
  if (!supabase) return { data: demoCourses, error: null, source: 'demo' }
  const { data, error } = await supabase.from('courses').select('id, code, title, description, lecturer_name, departments(name), questions(count), examinations(count)').eq('is_active', true).order('code')
  if (error) return { data: [], error, source: 'supabase' }
  const uniqueMap = new Map()
  for (const row of data || []) { const code = normalizeCourseCode(row.code); if (!uniqueMap.has(code)) uniqueMap.set(code, row) }
  const uniqueCourses = [...uniqueMap.values()]
  return { data: uniqueCourses.map(mapCourse), error: null, source: 'supabase' }
}

export async function fetchCourseByCode(code) {
  if (!supabase) return { data: getDemoCourse(code), error: null, source: 'demo' }
  const normalizedCode = normalizeCourseCode(code)
  const lookupCodes = normalizedCode.startsWith('CHEM ') ? [normalizedCode, normalizedCode.replace('CHEM ', 'CHM ')] : [normalizedCode]
  const { data: rows, error } = await supabase.from('courses').select('id, code, title, description, lecturer_name, departments(name), questions(count), examinations(id, title, mode, duration_minutes)').in('code', lookupCodes).eq('is_active', true).order('code').limit(1)
  const data = rows?.[0]
  if (error || !data) return { data: null, error, source: 'supabase' }
  const course = mapCourse(data)
  course.testsAvailable = (data.examinations || []).map((exam) => ({ id: exam.id, title: exam.title, questions: 0, duration: exam.duration_minutes ? `${exam.duration_minutes} min` : 'No limit', mode: exam.mode === 'examination' ? 'Examination' : 'Practice', difficulty: 'Mixed' }))
  return { data: course, error: null, source: 'supabase' }
}
