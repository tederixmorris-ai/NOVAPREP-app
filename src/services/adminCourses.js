import { supabase } from '../lib/supabase'
import { adminCourses as demoCourses } from '../data/adminData'

const courseSelect = 'id, code, title, description, lecturer_name, is_active, departments(name), academic_levels(name), questions(count)'

function mapCourse(row) {
  return {
    id: row.id,
    code: row.code,
    title: row.title,
    description: row.description || '',
    lecturer: row.lecturer_name || '',
    department: row.departments?.name || 'General Studies',
    level: row.academic_levels?.name || '100L',
    questions: row.questions?.[0]?.count || 0,
    status: row.is_active ? 'Active' : 'Draft',
  }
}

async function lookupId(table, name) {
  const { data, error } = await supabase.from(table).select('id').eq('name', name).maybeSingle()
  if (error) throw error
  return data?.id || null
}

function toPayload(course, departmentId, levelId) {
  return {
    code: course.code.trim().toUpperCase(),
    title: course.title.trim(),
    description: course.description.trim() || null,
    lecturer_name: course.lecturer.trim() || null,
    department_id: departmentId,
    academic_level_id: levelId,
    is_active: course.status === 'Active',
  }
}

export async function fetchAdminCourses() {
  if (!supabase) return { data: demoCourses, error: null, source: 'demo' }
  const { data, error } = await supabase.from('courses').select(courseSelect).order('code')
  if (error) return { data: demoCourses, error, source: 'demo' }
  return { data: data.map(mapCourse), error: null, source: 'supabase' }
}

export async function createCourse(course) {
  if (!supabase) return { data: { ...course, code: course.code.trim().toUpperCase(), status: course.status || 'Draft', questions: 0 }, error: null, source: 'demo' }
  const [departmentId, levelId] = await Promise.all([lookupId('departments', course.department), lookupId('academic_levels', course.level)])
  const { data, error } = await supabase.from('courses').insert(toPayload(course, departmentId, levelId)).select(courseSelect).single()
  if (error) throw error
  return { data: mapCourse(data), error: null, source: 'supabase' }
}

export async function updateCourse(id, course) {
  if (!supabase) return { data: course, error: null, source: 'demo' }
  const [departmentId, levelId] = await Promise.all([lookupId('departments', course.department), lookupId('academic_levels', course.level)])
  const { data, error } = await supabase.from('courses').update(toPayload(course, departmentId, levelId)).eq('id', id).select(courseSelect).single()
  if (error) throw error
  return { data: mapCourse(data), error: null, source: 'supabase' }
}

export async function deleteCourse(id) {
  if (!supabase) return { error: null, source: 'demo' }
  const { error } = await supabase.from('courses').delete().eq('id', id)
  if (error) throw error
  return { error: null, source: 'supabase' }
}
