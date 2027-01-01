import { Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import AdminShell from '../../components/layout/AdminShell'
import Button from '../../components/common/Button'
import { useAuth } from '../../context/useAuth'
import { fetchCourses } from '../../services/courses'
import { createAdminExamination, fetchAdminExaminations, setAdminExaminationStatus } from '../../services/adminExaminations'

export default function AdminExamsPage() {
  const { user } = useAuth()
  const [exams, setExams] = useState([])
  const [courses, setCourses] = useState([])
  const [source, setSource] = useState('demo')
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ title: '', courseId: '', mode: 'Practice', duration: 90 })
  useEffect(() => { fetchAdminExaminations().then((result) => { if (result.data) setExams(result.data); setSource(result.source) }); fetchCourses().then((result) => setCourses(result.data)) }, [])
  const create = async (event) => { event.preventDefault(); if (!form.courseId) { setError('Select a course before creating an examination.'); return }; setSaving(true); setError(''); try { const exam = await createAdminExamination({ ...form, createdBy: user?.id }); setExams((value) => [exam, ...value]); setShowForm(false); setForm({ title: '', courseId: '', mode: 'Practice', duration: 90 }) } catch (saveError) { setError(saveError.message || 'Unable to create examination.') } finally { setSaving(false) } }
  const changeStatus = async (exam, status) => {
    setError('')
    try {
      await setAdminExaminationStatus(exam.id, status)
      setExams((current) => current.map((item) => item.id === exam.id ? { ...item, status: status === 'published' ? 'Published' : 'Draft' } : item))
    } catch (statusError) {
      setError(statusError.message || 'Unable to update examination status.')
    }
  }
  return <AdminShell>
    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="text-sm font-semibold text-royal">Examination management</p><h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink">Configure fair, focused assessments.</h1><p className="mt-2 text-slate-600">Set the questions, timing and availability for every test.</p></div><Button onClick={() => { setError(''); setShowForm(true) }}><Plus size={16} /> New examination</Button></div>
    {showForm && <form onSubmit={create} className="mt-8 rounded-2xl border border-blue-100 bg-blue-50/60 p-5 sm:p-6"><h2 className="font-display text-lg font-bold text-ink">Create examination draft</h2><div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold text-slate-700">Title<input required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="MTH 101 revision test" className="mt-2 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 font-normal" /></label><label className="text-sm font-semibold text-slate-700">Course<select required value={form.courseId} onChange={(event) => setForm({ ...form, courseId: event.target.value })} className="mt-2 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 font-normal"><option value="">Select course</option>{courses.map((course) => <option key={course.id || course.code} value={course.id}>{course.code} · {course.title}</option>)}</select></label><label className="text-sm font-semibold text-slate-700">Mode<select value={form.mode} onChange={(event) => setForm({ ...form, mode: event.target.value })} className="mt-2 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 font-normal"><option>Practice</option><option>Examination</option></select></label><label className="text-sm font-semibold text-slate-700">Duration in minutes<input type="number" min="1" max="600" required={form.mode === 'Examination'} disabled={form.mode !== 'Examination'} value={form.duration} onChange={(event) => setForm({ ...form, duration: event.target.value })} className="mt-2 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 font-normal disabled:bg-slate-100" /></label></div>{error && <p role="alert" className="mt-4 text-sm text-rose-700">{error}</p>}<div className="mt-5 flex justify-end gap-3"><Button type="button" variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button><Button type="submit" loading={saving}>Create draft</Button></div></form>}
    <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white"><div className="divide-y divide-slate-100">{exams.map((exam) => <div key={exam.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="font-semibold text-ink">{exam.title}</h2><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${exam.mode === 'Examination' ? 'bg-violet-50 text-violet-700' : 'bg-emerald-50 text-emerald-700'}`}>{exam.mode}</span><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${exam.status === 'Published' ? 'bg-blue-50 text-royal' : 'bg-amber-50 text-amber-700'}`}>{exam.status}</span></div><p className="mt-2 text-xs text-slate-500">{exam.course} · {exam.questions} questions · {exam.duration || 'No'} minutes · {exam.availability}</p></div><div className="flex gap-2">{exam.status === 'Published' ? <Button variant="secondary" className="min-h-9 px-3 text-xs" onClick={() => changeStatus(exam, 'draft')}>Unpublish</Button> : <Button className="min-h-9 px-3 text-xs" onClick={() => changeStatus(exam, 'published')}>Publish</Button>}</div></div>)}</div></div>
    {error && <p role="alert" className="mt-4 text-sm text-rose-700">{error}</p>}
    <p className="mt-5 text-xs text-slate-400">{source === 'supabase' ? 'Live examination catalogue' : 'Demonstration examination catalogue'} · Published examinations require at least one assigned question.</p>
  </AdminShell>
}

