import { supabase } from '../lib/supabase'

function mapStudent(row) {
  return {
    id: row.id,
    name: row.full_name,
    email: row.email || 'No email recorded',
    department: row.departments?.name || 'Unassigned',
    level: row.academic_levels?.name || 'Unassigned',
    attempts: row.examination_attempts?.[0]?.count || 0,
    status: row.is_active ? 'Active' : 'Suspended',
  }
}

const studentSelect = 'id, full_name, email, is_active, departments(name), academic_levels(name), examination_attempts(count)'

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
