import { supabase } from '../lib/supabase'

export async function fetchAcademicHierarchy() {
  if (!supabase) return { data: { universities: [], faculties: [], levels: [], semesters: [] }, error: null, source: 'demo' }
  const [universities, faculties, levels, semesters] = await Promise.all([
    supabase.from('universities').select('id,name,code').eq('is_active', true).order('name'),
    supabase.from('faculties').select('id,university_id,name,code').eq('is_active', true).order('name'),
    supabase.from('academic_levels').select('id,name,sort_order').order('sort_order'),
    supabase.from('semesters').select('id,name,code,sort_order').eq('is_active', true).order('sort_order'),
  ])
  const error = universities.error || faculties.error || levels.error || semesters.error
  return {
    data: {
      universities: universities.data || [],
      faculties: faculties.data || [],
      levels: levels.data || [],
      semesters: semesters.data || [],
    },
    error,
    source: 'supabase',
  }
}
