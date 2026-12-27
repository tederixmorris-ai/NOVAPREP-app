import { supabase } from '../lib/supabase'

const demoLeaderboard = [
  { rank: 1, displayName: 'A. Novarian', score: 92, attempts: 12, course: 'Overall' },
  { rank: 2, displayName: 'I. Musa', score: 89, attempts: 9, course: 'Overall' },
  { rank: 3, displayName: 'C. Okoro', score: 86, attempts: 7, course: 'Overall' },
  { rank: 4, displayName: 'T. Bello', score: 82, attempts: 8, course: 'Overall' },
  { rank: 5, displayName: 'You', score: 74, attempts: 12, course: 'Overall' },
]

export async function fetchLeaderboard(courseId = null) {
  if (!supabase) return { data: demoLeaderboard, error: null, source: 'demo' }
  // A production leaderboard should use an aggregate view/RPC, not expose raw student identity.
  const { data, error } = await supabase.rpc('get_leaderboard', { requested_course_id: courseId })
  if (error || !data) return { data: demoLeaderboard, error, source: 'demo' }
  return { data, error: null, source: 'supabase' }
}
