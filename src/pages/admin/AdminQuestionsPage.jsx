import { CheckCircle2, FileUp, Plus, Search, UploadCloud, XCircle } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import AdminShell from '../../components/layout/AdminShell'
import QuestionEditor from '../../components/admin/QuestionEditor'
import Button from '../../components/common/Button'
import { useAuth } from '../../context/useAuth'
import { fetchCourses } from '../../services/courses'
import { createQuestion, deleteQuestion, fetchAdminQuestions, updateQuestion } from '../../services/adminQuestions'
import { importQuestions } from '../../services/questionImport'
import { parseQuestionsCsv } from '../../utils/csv'

const examples = [{ id: 1, course: 'MTH 101', question: 'If 3x + 5 = 20, what is x?', difficulty: 'Starter', status: 'Published' }, { id: 2, course: 'PHY 101', question: 'Which quantity is measured in newtons?', difficulty: 'Intermediate', status: 'Published' }, { id: 3, course: 'CHM 101', question: 'What is the charge of an electron?', difficulty: 'Starter', status: 'Draft' }]

export default function AdminQuestionsPage() {
  const { user } = useAuth(); const inputRef = useRef(null); const [query, setQuery] = useState(''); const [csvStatus, setCsvStatus] = useState(null); const [questions, setQuestions] = useState(examples); const [courses, setCourses] = useState([]); const [courseId, setCourseId] = useState(''); const [source, setSource] = useState('demo'); const [importing, setImporting] = useState(false); const [importMessage, setImportMessage] = useState(''); const [editorOpen, setEditorOpen] = useState(false); const [editing, setEditing] = useState(null)
  useEffect(() => { fetchAdminQuestions().then((result) => { if (result.data) setQuestions(result.data); setSource(result.source) }); fetchCourses().then((result) => setCourses(result.data)) }, [])
  const filtered = questions.filter((item) => `${item.course} ${item.question}`.toLowerCase().includes(query.toLowerCase()))
  const onFile = (event) => { const file = event.target.files?.[0]; if (!file) return; setImportMessage(''); const reader = new FileReader(); reader.onload = () => setCsvStatus({ ...parseQuestionsCsv(String(reader.result)), file: file.name }); reader.readAsText(file) }
  const openNew = () => { setEditing(null); setEditorOpen(true) }
  const openEdit = (item) => { setEditing(item); setEditorOpen(true) }
  const saveQuestion = async (form) => {
    const course = courses.find((item) => item.id === form.courseId)
    if (source === 'supabase') {
      if (editing) await updateQuestion({ id: editing.id, ...form })
      else await createQuestion({ ...form, createdBy: user?.id })
      const next = await fetchAdminQuestions()
      if (next.data) setQuestions(next.data)
    } else {
      const record = { id: editing?.id || Date.now(), course: course?.code || editing?.course || 'Unassigned', question: form.prompt, difficulty: form.difficulty, status: form.isPublished ? 'Published' : 'Draft', explanation: form.explanation, options: form.options, correctOption: form.correctOption, courseId: form.courseId }
      setQuestions((value) => editing ? value.map((item) => item.id === editing.id ? record : item) : [record, ...value])
    }
    setEditorOpen(false)
    setEditing(null)
  }
  const removeQuestion = async (item) => {
    if (!window.confirm(`Delete this question?`)) return
    try {
      if (source === 'supabase') await deleteQuestion(item.id)
      setQuestions((value) => value.filter((question) => question.id !== item.id))
    } catch (deleteError) {
      setImportMessage(deleteError.message || 'Unable to delete the question.')
    }
  }
  const runImport = async () => { if (!csvStatus?.rows?.length || !courseId) { setImportMessage('Choose a course before importing.'); return }; setImporting(true); setImportMessage(''); const result = await importQuestions({ courseId, rows: csvStatus.rows, createdBy: user?.id }); setImporting(false); if (result.error) setImportMessage(result.error.message || 'Import failed.'); else { setImportMessage(`${result.data.length} question(s) imported as drafts.`); setCsvStatus(null); setSource('supabase'); fetchAdminQuestions().then((next) => { if (next.data) setQuestions(next.data) }) } }
  return <AdminShell><div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="text-sm font-semibold text-royal">Question management</p><h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink">Build a reliable question bank.</h1><p className="mt-2 text-slate-600">Create, review and import questions before they reach students.</p></div><Button onClick={openNew}><Plus size={16} /> New question</Button></div>{editorOpen && <QuestionEditor courses={courses} editing={editing} onCancel={() => { setEditorOpen(false); setEditing(null) }} onSave={saveQuestion} />}<div className="mt-8 grid gap-6 lg:grid-cols-[1fr_.7fr]"><section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><div className="flex items-start gap-4"><div className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-royal"><UploadCloud size={20} /></div><div><h2 className="font-display text-lg font-bold text-ink">Import questions from CSV</h2><p className="mt-1 text-sm leading-6 text-slate-500">Validate a CSV, assign it to a course and import the questions as unpublished records.</p></div></div><input ref={inputRef} type="file" accept=".csv,text/csv" onChange={onFile} className="hidden" /><div className="mt-5 flex flex-col gap-3 sm:flex-row"><Button variant="secondary" onClick={() => inputRef.current?.click()}><FileUp size={16} /> Choose CSV file</Button><select value={courseId} onChange={(event) => setCourseId(event.target.value)} className="min-h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none focus:border-royal focus:ring-4 focus:ring-blue-100"><option value="">Assign to course</option>{courses.map((course) => <option key={course.id || course.code} value={course.id}>{course.code} · {course.title}</option>)}</select></div>{csvStatus && <div className="mt-5 rounded-xl border border-slate-200 bg-mist p-4"><p className="text-sm font-semibold text-ink">{csvStatus.file}</p>{csvStatus.errors.length > 0 ? <div className="mt-3 space-y-2 text-sm text-rose-700">{csvStatus.errors.map((error) => <p key={error} className="flex gap-2"><XCircle size={16} className="mt-0.5 shrink-0" />{error}</p>)}</div> : <><p className="mt-3 flex gap-2 text-sm text-emerald-700"><CheckCircle2 size={16} /> {csvStatus.rows.length} valid question(s) ready for import.</p><Button className="mt-4" onClick={runImport} loading={importing}>Import as drafts</Button></>}</div>}{importMessage && <p role="status" className="mt-4 text-sm font-semibold text-slate-600">{importMessage}</p>}</section><section className="rounded-2xl border border-blue-100 bg-blue-50 p-5 sm:p-6"><h2 className="font-display text-lg font-bold text-ink">CSV template</h2><p className="mt-2 text-sm leading-6 text-blue-900/70">Use one row per question. Correct answers must be represented with A, B, C or D.</p><code className="mt-4 block overflow-x-auto rounded-xl bg-ink p-3 text-xs leading-6 text-cyan-200">question,option_a,option_b,option_c,option_d,correct_answer</code></section></div><div className="mt-8 flex flex-col gap-3 sm:flex-row"><label className="relative flex-1"><span className="sr-only">Search questions</span><Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search question bank" className="min-h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none focus:border-royal focus:ring-4 focus:ring-blue-100" /></label><span className="inline-flex min-h-11 items-center rounded-xl bg-white px-4 text-sm text-slate-500 ring-1 ring-slate-200">{filtered.length} {source === 'supabase' ? 'live' : 'demo'} questions shown</span></div><div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white"><div className="divide-y divide-slate-100">{filtered.map((item) => <div key={item.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center"><div className="min-w-0 flex-1"><div className="flex items-center gap-2"><span className="text-xs font-bold uppercase tracking-wider text-royal">{item.course}</span><span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${item.status === 'Published' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{item.status}</span></div><p className="mt-2 text-sm font-semibold text-ink">{item.question}</p></div><div className="flex items-center gap-3"><span className="text-xs font-semibold text-slate-500">{item.difficulty}</span><button onClick={() => openEdit(item)} className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-royal hover:bg-blue-100">Edit</button><button onClick={() => removeQuestion(item)} className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-100">Delete</button></div></div>)}</div></div><p className="mt-5 text-xs text-slate-400">{source === 'supabase' ? 'Live question bank' : 'Demonstration question bank'} · CSV imports require Supabase configuration.</p></AdminShell>
}

