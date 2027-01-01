import { supabase } from '../lib/supabase'

async function countRows(table, filter) {
  let query = supabase.from(table).select('*', { count: 'exact', head: true })
  if (filter) query = query.eq(filter.column, filter.value)
  const { count, error } = await query
  if (error) throw error
  return count || 0
}

export async function fetchAdminOverview() {
  if (!supabase) return { data: null, error: null, source: 'demo' }
  try {
    const [students, activeCourses, publishedQuestions, draftQuestions, attempts] = await Promise.all([
      countRows('profiles'),
      countRows('courses', { column: 'is_active', value: true }),
      countRows('questions', { column: 'is_published', value: true }),
      countRows('questions', { column: 'is_published', value: false }),
      countRows('examination_attempts'),
    ])
    return { data: { students, activeCourses, publishedQuestions, draftQuestions, attempts }, error: null, source: 'supabase' }
  } catch (error) {
    return { data: null, error, source: 'demo' }
  }
}
