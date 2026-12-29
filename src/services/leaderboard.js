import { supabase } from '../lib/supabase'

function mapRanking(row) { return { rank: Number(row.rank || 0), displayName: row.display_name || row.displayName || 'Novarian', score: Number(row.score || 0), attempts: Number(row.attempts || 0), course: row.course || 'Overall' } }

export async function fetchLeaderboard(courseId = null) {
  if (!supabase) return { data: [], error: null, source: 'demo' }
  // A production leaderboard should use an aggregate view/RPC, not expose raw student identity.
  const { data, error } = await supabase.rpc('get_leaderboard', { requested_course_id: courseId })
  if (error || !data) return { data: [], error, source: 'supabase' }
  return { data: data.map(mapRanking), error: null, source: 'supabase' }
}
