import { BookOpen, Layers3, Search, SlidersHorizontal } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import CourseCard from '../../components/courses/CourseCard'
import CustomExamPicker from '../../components/examination/CustomExamPicker'
import MixedSubjectPicker from '../../components/examination/MixedSubjectPicker'
import SessionTimePicker from '../../components/examination/SessionTimePicker'
import StudentShell from '../../components/layout/StudentShell'
import { courses } from '../../data/courses'
import { fetchCourses } from '../../services/courses'
import { createStudentExamination } from '../../services/examinations'

export default function CoursesPage() {
  const navigate = useNavigate()
  const [courseList, setCourseList] = useState(courses)
  const [source, setSource] = useState('demo')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All courses')
  const [mixedSelectionOpen, setMixedSelectionOpen] = useState(false)
  const [mixedTimeOpen, setMixedTimeOpen] = useState(false)
  const [customOpen, setCustomOpen] = useState(false)
  const [creating, setCreating] = useState(false)
  const [setupError, setSetupError] = useState('')
  const [selectedMixedCourses, setSelectedMixedCourses] = useState([])

  useEffect(() => {
    fetchCourses().then((result) => {
      setCourseList(result.data)
      setSource(result.source)
    })
  }, [])

  const visible = useMemo(() => courseList.filter((course) => {
    const matchesQuery = `${course.code} ${course.title} ${course.department}`.toLowerCase().includes(query.toLowerCase())
    const matchesFilter = filter === 'All courses'
      || (filter === 'In progress' ? course.progress > 0 && course.progress < 100 : filter === 'Not started' ? course.progress === 0 : course.progress === 100)
    return matchesQuery && matchesFilter
  }), [courseList, query, filter])

  const mixedTest = { id: 'multi-subject', title: 'Selected-subject practice', mode: 'Practice' }

  const createSession = async (setup) => {
    setCreating(true)
    setSetupError('')
    try {
      const result = await createStudentExamination(setup)
      if (result.error) throw result.error
      if (!result.data) throw new Error('The examination could not be created.')
      setCustomOpen(false)
      navigate(`/student/exam/${result.data}`)
    } catch (error) {
      setSetupError(error.message || 'Unable to create this session.')
    } finally {
      setCreating(false)
    }
  }

  return <StudentShell>
    {mixedSelectionOpen && <MixedSubjectPicker courses={courseList} onClose={() => setMixedSelectionOpen(false)} onContinue={(codes) => { setSelectedMixedCourses(codes); setMixedSelectionOpen(false); setMixedTimeOpen(true) }} />}
    {mixedTimeOpen && <SessionTimePicker test={mixedTest} onClose={() => setMixedTimeOpen(false)} onStart={(minutes) => navigate('/student/exam/multi-subject', { state: { sessionMinutes: minutes, selectedCourses: selectedMixedCourses } })} />}
    {customOpen && <CustomExamPicker courses={courseList} onClose={() => { setCustomOpen(false); setSetupError('') }} onCreate={createSession} />}

    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
      <div><p className="text-sm font-semibold text-royal">Your course library</p><h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">Study what matters next.</h1><p className="mt-2 text-slate-600">Browse courses or build a focused CBT session.</p></div>
      <div className="inline-flex items-center gap-2 self-start rounded-xl bg-blue-50 px-3 py-2 text-xs font-semibold text-royal"><BookOpen size={15} /> {courseList.length} {source === 'supabase' ? 'live' : 'demo'} courses</div>
    </div>

    <div className="mt-8 flex flex-col gap-3 sm:flex-row">
      <label className="relative flex-1"><span className="sr-only">Search courses</span><Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by course code or title" className="min-h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none focus:border-royal focus:ring-4 focus:ring-blue-100" /></label>
      <label className="relative sm:w-48"><SlidersHorizontal size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><select value={filter} onChange={(event) => setFilter(event.target.value)} className="min-h-11 w-full appearance-none rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none focus:border-royal focus:ring-4 focus:ring-blue-100"><option>All courses</option><option>In progress</option><option>Not started</option><option>Completed</option></select></label>
      <button type="button" disabled={creating} onClick={() => { setSetupError(''); setCustomOpen(true) }} className="min-h-11 rounded-xl bg-royal px-4 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-60">{creating ? 'Creating…' : 'Create CBT'}</button>
    </div>

    {setupError && <p role="alert" className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{setupError}</p>}

    <button type="button" onClick={() => setMixedSelectionOpen(true)} className="mt-6 flex w-full flex-col gap-4 rounded-2xl border border-blue-100 bg-blue-50 p-5 text-left transition hover:border-blue-200 hover:bg-blue-100 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-4"><div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-royal text-white"><Layers3 size={20} /></div><div><p className="text-xs font-bold uppercase tracking-wider text-royal">Mixed subject practice</p><h2 className="mt-1 font-display text-lg font-bold text-ink">Choose your subjects</h2><p className="mt-1 text-sm text-slate-600">Select courses and configure a timed session.</p></div></div>
      <span className="inline-flex min-h-11 items-center justify-center rounded-xl bg-white px-4 text-sm font-bold text-royal shadow-sm">Choose courses</span>
    </button>

    <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{visible.map((course) => <CourseCard key={course.code} course={course} />)}</div>
    {visible.length === 0 && <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center"><Search className="mx-auto text-slate-300" size={28} /><h2 className="mt-4 font-display text-lg font-bold text-ink">No courses found</h2><p className="mt-2 text-sm text-slate-500">Try another search or clear the filter.</p></div>}
  </StudentShell>
}
