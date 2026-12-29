import { supabase } from '../lib/supabase'

function mapStudent(row) {
  const submitted = (row.examination_attempts || []).filter((attempt) => attempt.status === 'submitted' && Number.isFinite(Number(attempt.percentage)))
  const scores = submitted.map((attempt) => Number(attempt.percentage))
  return {
    id: row.id,
    name: row.full_name,
    email: row.email || 'No email recorded',
    department: row.departments?.name || 'Unassigned',
    level: row.academic_levels?.name || 'Unassigned',
    attempts: submitted.length,
    average: scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : null,
    highest: scores.length ? Math.max(...scores) : null,
    status: row.is_active ? 'Active' : 'Suspended',
  }
}

const studentSelect = 'id, full_name, email, is_active, departments(name), academic_levels(name), examination_attempts(percentage,status,submitted_at)'

export async function fetchAdminStudents() {
  if (!supabase) return { data: [], error: null, source: 'demo' }
  const { data, error } = await supabase.from('profiles').select(studentSelect).eq('role', 'student').order('full_name')
  if (error) return { data: [], error, source: 'supabase' }
  return { data: (data || []).map(mapStudent), error: null, source: 'supabase' }
}

export async function setStudentActive(id, isActive) {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { error } = await supabase.from('profiles').update({ is_active: isActive }).eq('id', id).eq('role', 'student')
  if (error) throw error
  return { error: null, source: 'supabase' }
}
