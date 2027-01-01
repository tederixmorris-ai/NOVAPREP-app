import { FileText, Trash2, Upload } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import AdminShell from '../../components/layout/AdminShell'
import Button from '../../components/common/Button'
import TextField from '../../components/forms/TextField'
import { useAuth } from '../../context/useAuth'
import { fetchCourses } from '../../services/courses'
import { deleteStudyMaterial, fetchAdminStudyMaterials, uploadStudyMaterial } from '../../services/adminMaterials'

export default function AdminMaterialsPage() {
  const { user } = useAuth()
  const inputRef = useRef(null)
  const [courses, setCourses] = useState([])
  const [materials, setMaterials] = useState([])
  const [form, setForm] = useState({ courseId: '', title: '', description: '' })
  const [file, setFile] = useState(null)
  const [status, setStatus] = useState({ error: '', success: '', loading: false })

  useEffect(() => {
    fetchCourses().then((result) => setCourses(result.data))
    fetchAdminStudyMaterials().then((result) => setMaterials(result.data))
  }, [])

  const upload = async (event) => {
    event.preventDefault()
    setStatus({ error: '', success: '', loading: true })
    try {
      const item = await uploadStudyMaterial({ ...form, file, uploadedBy: user?.id })
      setMaterials((current) => [item, ...current])
      setForm({ courseId: '', title: '', description: '' })
      setFile(null)
      if (inputRef.current) inputRef.current.value = ''
      setStatus({ error: '', success: 'Study material published.', loading: false })
    } catch (error) {
      setStatus({ error: error.message || 'Unable to publish this material.', success: '', loading: false })
    }
  }

  const remove = async (item) => {
    if (!window.confirm(`Delete ${item.title}?`)) return
    try {
      await deleteStudyMaterial(item)
      setMaterials((current) => current.filter((material) => material.id !== item.id))
    } catch (error) {
      setStatus({ error: error.message || 'Unable to delete this material.', success: '', loading: false })
    }
  }

  return <AdminShell>
    <div><p className="text-sm font-semibold text-royal">Study materials</p><h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink">Publish course resources.</h1><p className="mt-2 text-slate-600">Upload PDFs and documents for published student courses.</p></div>
    <form onSubmit={upload} className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold text-slate-700">Course<select required value={form.courseId} onChange={(event) => setForm({ ...form, courseId: event.target.value })} className="mt-2 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 font-normal"><option value="">Choose a course</option>{courses.map((course) => <option key={course.id || course.code} value={course.id}>{course.code} · {course.title}</option>)}</select></label>
        <TextField id="material-title" label="Title" required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
      </div>
      <label className="mt-4 block text-sm font-semibold text-slate-700">Description<textarea rows="3" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-3 font-normal outline-none focus:border-royal focus:ring-4 focus:ring-blue-100" /></label>
      <div className="mt-4"><label className="mb-2 block text-sm font-semibold text-slate-700">File</label><input ref={inputRef} type="file" accept=".pdf,.txt,.doc,.docx,.ppt,.pptx,image/jpeg,image/png,image/webp" onChange={(event) => setFile(event.target.files?.[0] || null)} className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm" /></div>
      {status.error && <p role="alert" className="mt-4 text-sm font-semibold text-rose-600">{status.error}</p>}
      {status.success && <p role="status" className="mt-4 text-sm font-semibold text-emerald-600">{status.success}</p>}
      <Button type="submit" className="mt-5" loading={status.loading}><Upload size={16} /> Publish material</Button>
    </form>
    <div className="mt-8 grid gap-4 md:grid-cols-2">
      {materials.map((item) => <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-start justify-between gap-3"><div className="flex gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-royal"><FileText size={18} /></div><div><p className="text-xs font-bold uppercase text-royal">{item.courses?.code || 'Course material'}</p><h2 className="mt-1 font-semibold text-ink">{item.title}</h2></div></div><button type="button" onClick={() => remove(item)} className="rounded-lg bg-rose-50 p-2 text-rose-600" aria-label={`Delete ${item.title}`}><Trash2 size={16} /></button></div>{item.description && <p className="mt-3 text-sm text-slate-600">{item.description}</p>}<a href={item.file_path} target="_blank" rel="noreferrer" className="mt-4 inline-flex text-sm font-bold text-royal hover:underline">Open material</a></article>)}
    </div>
  </AdminShell>
}
