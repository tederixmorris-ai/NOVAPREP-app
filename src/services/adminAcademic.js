import { supabase } from '../lib/supabase'
import { fetchAcademicHierarchy } from './academic'

export async function fetchAdminAcademicHierarchy() {
  if (!supabase) return { data: { universities: [], faculties: [], levels: [], semesters: [] }, error: null }
  return fetchAcademicHierarchy()
}

export async function createFaculty({ universityId, name, code }) {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { data, error } = await supabase.from('faculties').insert({ university_id: universityId, name: name.trim(), code: code?.trim() || null, is_active: true }).select().single()
  if (error) throw error
  return data
}

export async function deleteFaculty(id) {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { error } = await supabase.from('faculties').delete().eq('id', id)
  if (error) throw error
}

export async function createSemester({ name, code, sortOrder }) {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { data, error } = await supabase.from('semesters').insert({ name: name.trim(), code: code?.trim() || null, sort_order: Number(sortOrder) || 0, is_active: true }).select().single()
  if (error) throw error
  return data
}

export async function deleteSemester(id) {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { error } = await supabase.from('semesters').delete().eq('id', id)
  if (error) throw error
}
