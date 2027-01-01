import { Clock3, Shuffle, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import Button from '../common/Button'

export default function CustomExamPicker({ courses, onClose, onCreate }) {
  const [courseId, setCourseId] = useState('')
  const [topic, setTopic] = useState('')
  const [difficulty, setDifficulty] = useState('')
  const [count, setCount] = useState(20)
  const [mode, setMode] = useState('Practice')
  const [duration, setDuration] = useState(90)

  useEffect(() => {
    if (!courseId && courses.length) setCourseId(courses[0].id || '')
  }, [courses, courseId])

  const submit = (event) => {
    event.preventDefault()
    onCreate({ courseId, topic, difficulty, count: mode === 'Examination' && Number(count) > 100 ? 100 : Number(count), mode, durationMinutes: mode === 'Examination' ? Number(duration) : null })
  }

  return <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4">
    <section role="dialog" aria-modal="true" aria-labelledby="custom-exam-title" className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div><p className="text-sm font-semibold text-royal">Custom CBT</p><h2 id="custom-exam-title" className="mt-1 font-display text-2xl font-bold text-ink">Build your session</h2><p className="mt-2 text-sm text-slate-500">Only approved, published questions can enter an examination.</p></div>
        <button type="button" onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-ink" aria-label="Close custom CBT setup"><X size={19} /></button>
      </div>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <label className="block text-sm font-semibold text-slate-700">Course<select required value={courseId} onChange={(event) => setCourseId(event.target.value)} className="mt-2 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 font-normal"><option value="">Choose a course</option>{courses.map((course) => <option key={course.id || course.code} value={course.id}>{course.code} · {course.title}</option>)}</select></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold text-slate-700">Topic<input value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="Optional topic" className="mt-2 min-h-11 w-full rounded-xl border border-slate-200 px-3.5 font-normal" /></label>
          <label className="block text-sm font-semibold text-slate-700">Difficulty<select value={difficulty} onChange={(event) => setDifficulty(event.target.value)} className="mt-2 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 font-normal"><option value="">Mixed</option><option value="starter">Starter</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></select></label>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block text-sm font-semibold text-slate-700">Mode<select value={mode} onChange={(event) => setMode(event.target.value)} className="mt-2 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 font-normal"><option>Practice</option><option>Examination</option></select></label>
          <label className="block text-sm font-semibold text-slate-700">Questions<input type="number" min="1" max="100" required value={count} onChange={(event) => setCount(event.target.value)} className="mt-2 min-h-11 w-full rounded-xl border border-slate-200 px-3.5 font-normal" /></label>
          <label className="block text-sm font-semibold text-slate-700">Duration<input type="number" min="1" max="600" disabled={mode !== 'Examination'} required={mode === 'Examination'} value={duration} onChange={(event) => setDuration(event.target.value)} className="mt-2 min-h-11 w-full rounded-xl border border-slate-200 px-3.5 font-normal disabled:bg-slate-100" /></label>
        </div>
        <div className="grid grid-cols-2 gap-3 rounded-xl bg-mist p-4 text-xs text-slate-600"><span className="flex items-center gap-2"><Shuffle size={15} /> Questions and options are randomized.</span><span className="flex items-center gap-2"><Clock3 size={15} /> Official mode is limited to 600 minutes.</span></div>
        <div className="flex justify-end gap-3"><Button type="button" variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit">Create session</Button></div>
      </form>
    </section>
  </div>
}
