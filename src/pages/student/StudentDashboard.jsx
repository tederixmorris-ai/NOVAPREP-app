import { ArrowRight, BookOpenCheck, Flame, MoreHorizontal, Play, Target, TrendingUp } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../../components/common/Button'
import StudentShell from '../../components/layout/StudentShell'
import { useAuth } from '../../context/useAuth'
import { fetchCourses } from '../../services/courses'
import { fetchStudentResults } from '../../services/results'

function Stat({ icon: Icon, label, value, detail, color = 'blue' }) {
  return <div className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-start justify-between"><div className={`grid h-10 w-10 place-items-center rounded-xl ${color === 'cyan' ? 'bg-cyan-50 text-cyan-700' : color === 'orange' ? 'bg-orange-50 text-orange-600' : 'bg-blue-50 text-royal'}`}><Icon size={19} /></div><MoreHorizontal size={18} className="text-slate-300" /></div><p className="mt-5 text-sm text-slate-500">{label}</p><p className="mt-1 font-display text-2xl font-bold text-ink">{value}</p><p className="mt-1 text-xs text-slate-500">{detail}</p></div>
}

function formatDate(date) {
  if (!date) return 'Date unavailable'
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(date))
}

function getStudyStreak(results) {
  const days = [...new Set(results.map((result) => new Date(result.date).toISOString().slice(0, 10)))].sort().reverse()
  if (!days.length) return 0
  let streak = 1
  for (let index = 1; index < days.length; index += 1) {
    const previous = new Date(`${days[index - 1]}T00:00:00Z`)
    const current = new Date(`${days[index]}T00:00:00Z`)
    if ((previous - current) / 86400000 !== 1) break
    streak += 1
  }
  return streak
}

export default function StudentDashboard() {
  const { profile, user } = useAuth()
  const [results, setResults] = useState([])
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const name = profile?.full_name || user?.user_metadata?.fullName || 'Novarian'

  useEffect(() => {
    let active = true
    Promise.all([fetchStudentResults(user?.id, { liveOnly: true }), fetchCourses()]).then(([resultResponse, courseResponse]) => {
      if (!active) return
      setResults(resultResponse.source === 'demo' ? [] : resultResponse.data)
      setCourses(courseResponse.source === 'supabase' ? courseResponse.data : [])
      setLoading(false)
    })
    return () => { active = false }
  }, [user?.id])

  const metrics = useMemo(() => {
    const scores = results.map((result) => result.percentage).filter((score) => Number.isFinite(score))
    return {
      average: scores.length ? Math.round(scores.reduce((total, score) => total + score, 0) / scores.length) : 0,
      highest: scores.length ? Math.max(...scores) : 0,
      attempts: results.length,
      streak: getStudyStreak(results),
    }
  }, [results])

  return <StudentShell><section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="text-sm font-semibold text-royal">{new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date())}</p><h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">Good morning, {name.split(' ')[0]}.</h1><p className="mt-2 text-slate-600">Here&apos;s a clear view of your preparation today.</p></div><Button to="/student/courses" icon>Browse practice tests</Button></section>
    <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Stat icon={Target} label="Average score" value={loading ? '—' : `${metrics.average}%`} detail={metrics.attempts ? 'Across submitted attempts' : 'Complete a test to begin'} /><Stat icon={BookOpenCheck} label="Exams attempted" value={loading ? '—' : metrics.attempts} detail={metrics.attempts ? 'Submitted attempts' : 'No attempts yet'} color="cyan" /><Stat icon={TrendingUp} label="Highest score" value={loading ? '—' : `${metrics.highest}%`} detail={metrics.highest ? 'Personal best' : 'No score yet'} /><Stat icon={Flame} label="Study streak" value={loading ? '—' : `${metrics.streak} ${metrics.streak === 1 ? 'day' : 'days'}`} detail={metrics.streak ? 'Consecutive activity days' : 'Start practising to build a streak'} color="orange" /></div>
    <div className="mt-8 grid gap-8 xl:grid-cols-[1.25fr_.75fr]"><section><div className="mb-4 flex items-center justify-between"><div><h2 className="font-display text-xl font-bold text-ink">Continue learning</h2><p className="mt-1 text-sm text-slate-500">Your course progress starts at zero and grows with activity.</p></div><Link to="/student/courses" className="text-sm font-semibold text-royal hover:underline">View all</Link></div>{courses.length ? <div className="space-y-3">{courses.slice(0, 3).map((course) => <article key={course.code} className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-start gap-4"><div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-50 font-display text-xs font-bold text-royal">{course.code.split(' ')[0]}</div><div className="min-w-0 flex-1"><div className="flex flex-col justify-between gap-2 sm:flex-row"><div><p className="text-xs font-bold uppercase tracking-wider text-slate-400">{course.code}</p><h3 className="mt-1 font-semibold text-ink">{course.title}</h3></div><Button to={`/student/courses/${encodeURIComponent(course.code)}`} variant="secondary" className="min-h-9 self-start px-3 text-xs"><Play size={14} /> Explore</Button></div><div className="mt-4 flex items-center gap-3"><div className="h-2 flex-1 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-royal" style={{ width: `${course.progress || 0}%` }} /></div><span className="text-xs font-bold text-slate-500">{course.progress || 0}%</span></div><p className="mt-2 text-xs text-slate-500">{course.tests} practice tests · {course.questions} questions</p></div></div></article>)}</div> : <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center"><h3 className="font-display text-lg font-bold text-ink">Your preparation starts here</h3><p className="mt-2 text-sm text-slate-500">Choose a course to begin building your progress.</p><Button to="/student/courses" className="mt-5">Browse courses</Button></div>}</section>
      <section><div className="mb-4 flex items-center justify-between"><div><h2 className="font-display text-xl font-bold text-ink">Recent results</h2><p className="mt-1 text-sm text-slate-500">Your latest submitted attempts.</p></div><Link to="/student/results" className="text-sm font-semibold text-royal hover:underline">History</Link></div><div className="rounded-2xl border border-slate-200 bg-white p-2">{results.slice(0, 3).map((result) => <div key={result.id} className="flex items-center gap-3 rounded-xl p-3 hover:bg-mist"><div className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-sm font-bold ${result.percentage >= 80 ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>{result.percentage}%</div><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-ink">{result.title}</p><p className="mt-1 text-xs text-slate-500">{formatDate(result.date)} · {result.duration}</p></div><ArrowRight size={16} className="text-slate-300" /></div>)}{!results.length && <div className="px-4 py-10 text-center"><p className="text-sm font-semibold text-ink">No results yet</p><p className="mt-2 text-xs text-slate-500">Your completed practice tests will appear here.</p></div>}</div><div className="mt-4 rounded-2xl bg-ink p-5 text-white"><div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-300/15 text-cyan-300"><TrendingUp size={19} /></div><div><p className="text-sm font-semibold">Your progress is personal</p><p className="mt-1 text-xs text-blue-100/70">Every completed attempt updates these numbers.</p></div></div></div></section></div>
  </StudentShell>
}
