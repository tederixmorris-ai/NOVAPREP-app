import { ArrowUpRight, BookOpen, ClipboardList, GraduationCap, Plus, Users } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import AdminShell from '../../components/layout/AdminShell'
import Button from '../../components/common/Button'
import { adminStats } from '../../data/adminData'
import { isSupabaseConfigured } from '../../lib/supabase'
import { fetchAdminOverview } from '../../services/adminOverview'

const icons = { 'Registered students': Users, 'Active courses': BookOpen, 'Published questions': ClipboardList, 'Exam attempts': GraduationCap }
const statusTone = { ready: 'bg-emerald-400', demo: 'bg-amber-400', unavailable: 'bg-slate-300' }

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(adminStats)
  const [overview, setOverview] = useState({ loading: true, source: 'demo', error: null })

  useEffect(() => {
    let active = true
    fetchAdminOverview().then(({ data, error, source }) => {
      if (!active) return
      setOverview({ loading: false, source, error })
      if (data) setStats([
        { ...adminStats[0], value: String(data.students), detail: 'Live registered accounts' },
        { ...adminStats[1], value: String(data.activeCourses), detail: 'Currently active' },
        { ...adminStats[2], value: String(data.publishedQuestions), detail: 'Available to students' },
        { ...adminStats[3], value: String(data.attempts), detail: 'Recorded attempts' },
      ])
      else setStats(adminStats.map((stat) => ({ ...stat, detail: `${stat.detail} · Demo data` })))
    })
    return () => { active = false }
  }, [])

  const statuses = useMemo(() => {
    const live = overview.source === 'supabase' && !overview.error
    return [
      [live ? 'Supabase connected' : 'Supabase not connected', live ? 'Live account and content data is available.' : 'Showing demonstration metrics until Supabase is configured.', live ? 'ready' : 'demo'],
      [isSupabaseConfigured ? 'Username signup enabled' : 'Username signup unavailable', isSupabaseConfigured ? 'Students can create accounts without email.' : 'Add the Supabase environment values to enable real accounts.', isSupabaseConfigured ? 'ready' : 'unavailable'],
      [isSupabaseConfigured ? 'Question publishing ready' : 'Question publishing unavailable', isSupabaseConfigured ? 'Admins can create, edit, publish and delete questions.' : 'Question changes require a configured Supabase project.', isSupabaseConfigured ? 'ready' : 'unavailable'],
      [isSupabaseConfigured ? 'Admin authorization active' : 'Admin authorization unavailable', isSupabaseConfigured ? 'Only approved administrator accounts can access this console.' : 'Admin access requires Supabase authentication and role data.', isSupabaseConfigured ? 'ready' : 'unavailable'],
    ]
  }, [overview.error, overview.source])

  return <AdminShell>
    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="text-sm font-semibold text-royal">Platform overview</p><h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">{getGreeting()}, admin.</h1><p className="mt-2 text-slate-600">Here&apos;s what&apos;s happening across NOVAPREP.</p></div><Button to="/admin/questions" icon><Plus size={16} /> Add question</Button></div>
    <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{stats.map((stat) => { const Icon = icons[stat.label]; return <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-5"><div className={`grid h-10 w-10 place-items-center rounded-xl ${stat.tone === 'cyan' ? 'bg-cyan-50 text-cyan-700' : stat.tone === 'violet' ? 'bg-violet-50 text-violet-700' : stat.tone === 'emerald' ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-royal'}`}><Icon size={19} /></div><p className="mt-5 text-sm text-slate-500">{stat.label}</p><p className="mt-1 font-display text-2xl font-bold text-ink">{overview.loading ? '—' : stat.value}</p><p className="mt-1 text-xs text-slate-500">{overview.loading ? 'Loading current data…' : stat.detail}</p></div> })}</div>
    {overview.error && <p role="status" className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">Live overview unavailable. Showing demonstration metrics instead.</p>}
    <div className="mt-8 grid gap-8 xl:grid-cols-[1.1fr_.9fr]"><section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><div><h2 className="font-display text-xl font-bold text-ink">Platform status</h2><p className="mt-1 text-sm text-slate-500">Current Supabase and account configuration.</p></div><div className="mt-6 space-y-3">{statuses.map(([title, detail, tone]) => <div key={title} className="flex items-start gap-3 rounded-xl bg-mist p-3"><div className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${statusTone[tone]}`} /><div><p className="text-sm font-semibold text-ink">{title}</p><p className="mt-1 text-xs text-slate-500">{detail}</p></div></div>)}</div></section><section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><h2 className="font-display text-xl font-bold text-ink">Quick actions</h2><p className="mt-1 text-sm text-slate-500">Common management tasks.</p><div className="mt-6 grid gap-3">{[['/admin/courses', BookOpen, 'Manage courses', 'Create and organize course catalogue'], ['/admin/questions', ClipboardList, 'Manage questions', 'Add, import and review questions'], ['/admin/exams', GraduationCap, 'Configure examinations', 'Set duration, availability and mode'], ['/admin/students', Users, 'Review students', 'Search accounts and view activity']].map(([to, Icon, title, detail]) => <Link key={to} to={to} className="group flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-blue-100 hover:bg-blue-50"><div className="grid h-9 w-9 place-items-center rounded-lg bg-mist text-royal"><Icon size={17} /></div><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-ink">{title}</p><p className="mt-1 truncate text-xs text-slate-500">{detail}</p></div><ArrowUpRight size={16} className="text-slate-300 transition group-hover:text-royal" /></Link>)}</div></section></div>
  </AdminShell>
}
