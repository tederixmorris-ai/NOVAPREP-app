import { ArrowRight, BarChart3, BookOpen, Clock3, Flame, Play, Target, Trophy } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../../components/common/Button'
import StudentShell from '../../components/layout/StudentShell'
import { useAuth } from '../../context/useAuth'
import { fetchCourses } from '../../services/courses'
import { fetchStudentResults } from '../../services/results'

function formatDate(date) {
  if (!date) return 'Date unavailable'
  return new Intl.DateTimeFormat('en-NG', { month: 'short', day: 'numeric' }).format(new Date(date))
}

function getStudyStreak(results) {
  const days = [...new Set(results.map((item) => new Date(item.date).toISOString().slice(0, 10)))].sort().reverse()
  if (!days.length) return 0
  let streak = 1
  for (let index = 1; index < days.length; index += 1) {
    const latest = new Date(`${days[index - 1]}T00:00:00Z`)
    const previous = new Date(`${days[index]}T00:00:00Z`)
    if ((latest - previous) / 86400000 !== 1) break
    streak += 1
  }
  return streak
}

function Metric({ icon: Icon, label, value, detail, tone = 'blue' }) {
  const tones = {
    blue: 'bg-blue-50 text-royal',
    emerald: 'bg-emerald-50 text-emerald-700',
    amber: 'bg-amber-50 text-amber-700',
  }
  return <article className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"><div className="flex items-center justify-between"><div className={`grid h-10 w-10 place-items-center rounded-xl ${tones[tone]}`}><Icon size={18} /></div></div><p className="mt-4 text-xs font-semibold text-slate-500">{label}</p><p className="mt-1 font-display text-2xl font-bold text-ink">{value}</p><p className="mt-1 text-xs text-slate-500">{detail}</p></article>
}

export default function StudentDashboard() {
  const { profile, user } = useAuth()
  const [results, setResults] = useState([])
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const name = profile?.full_name || user?.user_metadata?.fullName || 'Novarian'

  useEffect(() => {
    let mounted = true
    Promise.all([
      fetchStudentResults(user?.id, { liveOnly: true }),
      fetchCourses(),
    ]).then(([resultResponse, courseResponse]) => {
      if (!mounted) return
      setResults(resultResponse.data || [])
      setCourses(courseResponse.source === 'supabase' ? courseResponse.data : [])
      setLoading(false)
    })
    return () => { mounted = false }
  }, [user?.id])

  const metrics = useMemo(() => {
    const scores = results.map((item) => Number(item.percentage)).filter((score) => Number.isFinite(score))
    const average = scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : null
    const highest = scores.length ? Math.max(...scores) : null
    const questions = results.reduce((sum, item) => sum + Number(item.total || 0), 0)
    return { average, highest, attempts: results.length, questions, streak: getStudyStreak(results) }
  }, [results])

  const greeting = new Intl.DateTimeFormat('en-NG', { weekday: 'long', month: 'short', day: 'numeric' }).format(new Date())
  const academicLevel = profile?.academic_level || user?.user_metadata?.level || '100L'

  return <StudentShell>
    <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-royal">{greeting}</p><h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">Welcome back, {name.split(' ')[0]}</h1><p className="mt-2 text-sm text-slate-500">{academicLevel} · {profile?.department || 'DELSU student'}</p></div>
      <Button to="/student/courses" icon><Play size={16} /> Start practice</Button>
    </section>

    <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Metric icon={Target} label="Average score" value={loading ? '—' : metrics.average === null ? '—' : `${metrics.average}%`} detail={metrics.attempts ? `Across ${metrics.attempts} attempts` : 'No submitted attempts'} tone="blue" />
      <Metric icon={BarChart3} label="Questions answered" value={loading ? '—' : metrics.questions} detail={metrics.questions ? 'Across submitted exams' : 'Complete your first exam'} tone="emerald" />
      <Metric icon={Trophy} label="Personal best" value={loading ? '—' : metrics.highest === null ? '—' : `${metrics.highest}%`} detail={metrics.highest === null ? 'No score yet' : 'Highest submitted score'} tone="amber" />
      <Metric icon={Flame} label="Study streak" value={loading ? '—' : metrics.streak} detail={metrics.streak ? 'Consecutive activity days' : 'Start today'} tone="emerald" />
    </div>

    <div className="mt-6 grid gap-5 xl:grid-cols-[1.35fr_.65fr]">
      <section className="min-w-0">
        <div className="mb-3 flex items-end justify-between"><div><h2 className="font-display text-lg font-bold text-ink">Continue learning</h2><p className="mt-1 text-xs text-slate-500">Available published courses</p></div><Link to="/student/courses" className="text-xs font-bold text-royal">View subjects</Link></div>
        {loading ? <div className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white" /> : courses.length ? <div className="grid gap-3 sm:grid-cols-2">{courses.slice(0, 4).map((course) => <article key={course.code} className="rounded-2xl border border-slate-200 bg-white p-4"><div className="flex items-start gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-xs font-bold text-royal">{course.code.replace(' ', '')}</div><div className="min-w-0 flex-1"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{course.code}</p><h3 className="mt-1 truncate text-sm font-bold text-ink">{course.title}</h3><p className="mt-2 text-xs text-slate-500">{course.questions} questions · {course.tests} sets</p></div></div><Link to={`/student/courses/${encodeURIComponent(course.code)}`} className="mt-4 flex min-h-9 items-center justify-between rounded-lg bg-mist px-3 text-xs font-bold text-ink hover:bg-blue-50">Open course <ArrowRight size={14} /></Link></article>)}</div> : <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center"><BookOpen className="mx-auto text-slate-300" size={24} /><p className="mt-3 text-sm font-bold text-ink">No published courses yet</p><p className="mt-1 text-xs text-slate-500">Courses will appear when an administrator publishes them.</p></div>}
      </section>

      <section className="min-w-0">
        <div className="mb-3"><h2 className="font-display text-lg font-bold text-ink">Recent activity</h2><p className="mt-1 text-xs text-slate-500">Your latest submitted attempts</p></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-2">{results.length ? results.slice(0, 4).map((result) => <Link key={result.id} to="/student/results" className="flex items-center gap-3 rounded-xl p-3 hover:bg-mist"><div className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-xs font-bold ${Number(result.percentage) >= 60 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>{result.percentage}%</div><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-ink">{result.title}</p><p className="mt-1 text-[11px] text-slate-500">{formatDate(result.date)} · {result.duration}</p></div><ArrowRight size={15} className="text-slate-300" /></Link>) : <div className="px-4 py-10 text-center"><Clock3 className="mx-auto text-slate-300" size={24} /><p className="mt-3 text-sm font-bold text-ink">No activity yet</p><p className="mt-1 text-xs text-slate-500">Complete an examination to see it here.</p></div>}</div>
        <Link to="/student/courses" className="mt-3 flex min-h-11 items-center justify-center gap-2 rounded-xl bg-ink px-4 text-sm font-bold text-white"><Play size={16} /> Recommended practice</Link>
      </section>
    </div>
  </StudentShell>
}
