import { Building2, GraduationCap, Plus, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import AdminShell from '../../components/layout/AdminShell'
import Button from '../../components/common/Button'
import TextField from '../../components/forms/TextField'
import { createFaculty, createSemester, deleteFaculty, deleteSemester, fetchAdminAcademicHierarchy } from '../../services/adminAcademic'

export default function AdminAcademicPage() {
  const [hierarchy, setHierarchy] = useState({ universities: [], faculties: [], levels: [], semesters: [] })
  const [facultyForm, setFacultyForm] = useState({ universityId: '', name: '', code: '' })
  const [semesterForm, setSemesterForm] = useState({ name: '', code: '', sortOrder: 1 })
  const [status, setStatus] = useState({ error: '', success: '', loading: false })

  const refresh = async () => {
    const result = await fetchAdminAcademicHierarchy()
    setHierarchy(result.data)
  }

  useEffect(() => { refresh() }, [])

  const addFaculty = async (event) => {
    event.preventDefault()
    setStatus({ error: '', success: '', loading: true })
    try {
      await createFaculty(facultyForm)
      setFacultyForm({ universityId: '', name: '', code: '' })
      await refresh()
      setStatus({ error: '', success: 'Faculty created.', loading: false })
    } catch (error) {
      setStatus({ error: error.message || 'Unable to create faculty.', success: '', loading: false })
    }
  }

  const addSemester = async (event) => {
    event.preventDefault()
    setStatus({ error: '', success: '', loading: true })
    try {
      await createSemester(semesterForm)
      setSemesterForm({ name: '', code: '', sortOrder: 1 })
      await refresh()
      setStatus({ error: '', success: 'Semester created.', loading: false })
    } catch (error) {
      setStatus({ error: error.message || 'Unable to create semester.', success: '', loading: false })
    }
  }

  const removeFaculty = async (item) => {
    if (!window.confirm(`Delete ${item.name}?`)) return
    await deleteFaculty(item.id)
    await refresh()
  }

  const removeSemester = async (item) => {
    if (!window.confirm(`Delete ${item.name}?`)) return
    await deleteSemester(item.id)
    await refresh()
  }

  return <AdminShell>
    <div><p className="text-sm font-semibold text-royal">Academic organisation</p><h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink">Manage NovaPrep’s academic hierarchy.</h1><p className="mt-2 text-slate-600">Configure universities, faculties, levels and semesters for course placement.</p></div>
    {status.error && <p role="alert" className="mt-6 rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{status.error}</p>}
    {status.success && <p role="status" className="mt-6 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">{status.success}</p>}
    <div className="mt-8 grid gap-6 lg:grid-cols-2">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-royal"><Building2 size={18} /></div><div><h2 className="font-display text-lg font-bold text-ink">Faculties</h2><p className="text-xs text-slate-500">DELSU is configured as the active university.</p></div></div>
        <form onSubmit={addFaculty} className="mt-5 space-y-4">
          <label className="block text-sm font-semibold text-slate-700">University<select required value={facultyForm.universityId} onChange={(event) => setFacultyForm({ ...facultyForm, universityId: event.target.value })} className="mt-2 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 font-normal"><option value="">Choose a university</option>{hierarchy.universities.map((item) => <option key={item.id} value={item.id}>{item.code} · {item.name}</option>)}</select></label>
          <TextField id="faculty-name" label="Faculty name" required value={facultyForm.name} onChange={(event) => setFacultyForm({ ...facultyForm, name: event.target.value })} />
          <TextField id="faculty-code" label="Faculty code" value={facultyForm.code} onChange={(event) => setFacultyForm({ ...facultyForm, code: event.target.value })} />
          <Button type="submit" loading={status.loading}><Plus size={16} /> Add faculty</Button>
        </form>
        <div className="mt-6 divide-y divide-slate-100">{hierarchy.faculties.map((item) => <div key={item.id} className="flex items-center justify-between gap-3 py-3"><div><p className="text-sm font-semibold text-ink">{item.name}</p><p className="text-xs text-slate-500">{item.code || 'No code'}</p></div><button type="button" onClick={() => removeFaculty(item)} className="rounded-lg bg-rose-50 p-2 text-rose-600" aria-label={`Delete ${item.name}`}><Trash2 size={16} /></button></div>)}</div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-violet-50 text-violet-700"><GraduationCap size={18} /></div><div><h2 className="font-display text-lg font-bold text-ink">Semesters</h2><p className="text-xs text-slate-500">Levels are seeded for 100L through 500L.</p></div></div>
        <form onSubmit={addSemester} className="mt-5 space-y-4">
          <TextField id="semester-name" label="Semester name" required value={semesterForm.name} onChange={(event) => setSemesterForm({ ...semesterForm, name: event.target.value })} />
          <div className="grid grid-cols-2 gap-4"><TextField id="semester-code" label="Code" value={semesterForm.code} onChange={(event) => setSemesterForm({ ...semesterForm, code: event.target.value })} /><TextField id="semester-order" label="Sort order" type="number" min="0" value={semesterForm.sortOrder} onChange={(event) => setSemesterForm({ ...semesterForm, sortOrder: event.target.value })} /></div>
          <Button type="submit" loading={status.loading}><Plus size={16} /> Add semester</Button>
        </form>
        <div className="mt-6 divide-y divide-slate-100">{hierarchy.semesters.map((item) => <div key={item.id} className="flex items-center justify-between gap-3 py-3"><div><p className="text-sm font-semibold text-ink">{item.name}</p><p className="text-xs text-slate-500">{item.code || `Order ${item.sort_order}`}</p></div><button type="button" onClick={() => removeSemester(item)} className="rounded-lg bg-rose-50 p-2 text-rose-600" aria-label={`Delete ${item.name}`}><Trash2 size={16} /></button></div>)}</div>
      </section>
    </div>
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><h2 className="font-display text-lg font-bold text-ink">Academic levels</h2><div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">{hierarchy.levels.map((item) => <div key={item.id} className="rounded-xl bg-mist px-4 py-3 text-sm font-bold text-ink">{item.name}</div>)}</div></section>
  </AdminShell>
}
