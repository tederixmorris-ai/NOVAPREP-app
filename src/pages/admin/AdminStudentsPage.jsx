import { Search, ShieldCheck, UserCheck, UserX } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import AdminShell from '../../components/layout/AdminShell'
import { fetchAdminStudents, setStudentActive } from '../../services/adminStudents'

export default function AdminStudentsPage() {
  const [students, setStudents] = useState([])
  const [query, setQuery] = useState('')
  const [source, setSource] = useState('supabase')
  const [error, setError] = useState('')
  const [savingId, setSavingId] = useState(null)

  useEffect(() => {
    fetchAdminStudents().then((result) => {
      setStudents(result.data)
      setSource(result.source)
      if (result.error) setError(result.error.message || 'Unable to load students.')
    })
  }, [])

  const filtered = useMemo(() => students.filter((student) => `${student.name} ${student.email} ${student.department}`.toLowerCase().includes(query.toLowerCase())), [students, query])

  const toggle = async (student) => {
    setSavingId(student.id)
    setError('')
    try {
      await setStudentActive(student.id, student.status !== 'Active')
      setStudents((value) => value.map((item) => item.id === student.id ? { ...item, status: item.status === 'Active' ? 'Suspended' : 'Active' } : item))
    } catch (saveError) {
      setError(saveError.message || 'Unable to update student status.')
    } finally {
      setSavingId(null)
    }
  }

  return <AdminShell><div><p className="text-sm font-semibold text-royal">Student management</p><h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink">Support the people learning.</h1><p className="mt-2 text-slate-600">Review approved accounts and monitor academic activity.</p></div><div className="mt-8 flex flex-col gap-3 sm:flex-row"><label className="relative flex-1"><span className="sr-only">Search students</span><Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, email or department" className="min-h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none focus:border-royal focus:ring-4 focus:ring-blue-100" /></label><div className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-4 text-xs font-semibold text-slate-500 ring-1 ring-slate-200"><ShieldCheck size={15} className="text-emerald-600" /> Role-protected</div></div>{error && <p role="alert" className="mt-5 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}<div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white"><div className="hidden overflow-x-auto md:block"><table className="w-full text-left text-sm"><thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wider text-slate-400"><tr><th className="px-6 py-4">Student</th><th className="px-6 py-4">Department</th><th className="px-6 py-4">Level</th><th className="px-6 py-4">Attempts</th><th className="px-6 py-4">Status</th><th className="px-6 py-4">Action</th></tr></thead><tbody className="divide-y divide-slate-100">{filtered.map((student) => <tr key={student.id}><td className="px-6 py-4"><p className="font-semibold text-ink">{student.name}</p><p className="mt-1 text-xs text-slate-500">{student.email}</p></td><td className="px-6 py-4 text-slate-600">{student.department}</td><td className="px-6 py-4 text-slate-600">{student.level}</td><td className="px-6 py-4 text-slate-600">{student.attempts}</td><td className="px-6 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${student.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>{student.status}</span></td><td className="px-6 py-4"><button disabled={savingId === student.id} onClick={() => toggle(student)} className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50 hover:text-ink disabled:opacity-50">{student.status === 'Active' ? <UserX size={15} /> : <UserCheck size={15} />}{student.status === 'Active' ? 'Suspend' : 'Activate'}</button></td></tr>)}</tbody></table></div><div className="divide-y divide-slate-100 md:hidden">{filtered.map((student) => <div key={student.id} className="p-5"><div className="flex items-start justify-between"><div><p className="font-semibold text-ink">{student.name}</p><p className="mt-1 text-xs text-slate-500">{student.email}</p></div><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${student.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>{student.status}</span></div><div className="mt-3 flex items-center justify-between text-xs text-slate-500"><span>{student.department} · {student.level}</span><button disabled={savingId === student.id} onClick={() => toggle(student)} className="font-semibold text-royal disabled:opacity-50">{student.status === 'Active' ? 'Suspend' : 'Activate'}</button></div></div>)}</div>{!filtered.length && <div className="px-6 py-12 text-center"><p className="text-sm font-semibold text-ink">No student accounts found</p><p className="mt-2 text-xs text-slate-500">{source === 'supabase' ? 'Students will appear here after registration.' : 'Connect Supabase to load live student accounts.'}</p></div>}</div><p className="mt-5 text-xs text-slate-400">{source === 'supabase' ? 'Live student accounts' : 'Supabase is not configured.'} · Status changes are protected by database policies.</p></AdminShell>
}
