import { CheckCircle2, FileUp, Plus, Search, UploadCloud, XCircle } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import AdminShell from '../../components/layout/AdminShell'
import QuestionEditor from '../../components/admin/QuestionEditor'
import Button from '../../components/common/Button'
import { useAuth } from '../../context/useAuth'
import { fetchCourses } from '../../services/courses'
import { createQuestion, deleteQuestion, fetchAdminQuestions, setQuestionReviewStatus, updateQuestion } from '../../services/adminQuestions'
import { importQuestions } from '../../services/questionImport'
import { parseQuestionsCsv } from '../../utils/csv'
import { generateQuestions } from '../../services/questionAssistant'

export default function AdminQuestionsPage() {
  const { user } = useAuth()
  const inputRef = useRef(null)
  const [query, setQuery] = useState('')
  const [csvStatus, setCsvStatus] = useState(null)
  const [questions, setQuestions] = useState([])
  const [courses, setCourses] = useState([])
  const [courseId, setCourseId] = useState('')
  const [source, setSource] = useState('demo')
  const [importing, setImporting] = useState(false)
  const [importMessage, setImportMessage] = useState('')
  const [editorOpen, setEditorOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [aiOpen, setAiOpen] = useState(false)
  const [aiGenerating, setAiGenerating] = useState(false)
  const [aiForm, setAiForm] = useState({ courseId: '', topic: '', subtopic: '', difficulty: 'Starter', count: 5, questionType: 'multiple_choice' })
  const [reviewFilter, setReviewFilter] = useState('All')
  const [aiPreview, setAiPreview] = useState([])

  useEffect(() => {
    fetchAdminQuestions().then((result) => { if (result.data) setQuestions(result.data); setSource(result.source) })
    fetchCourses().then((result) => setCourses(result.data))
  }, [])

  const filtered = useMemo(() => questions.filter((item) => {
    const matchesQuery = `${item.course} ${item.question} ${item.topic || ''} ${item.subtopic || ''}`.toLowerCase().includes(query.toLowerCase())
    const status = item.verificationStatus || item.status || 'Draft'
    const normalizedStatus = status === 'Published' ? 'published' : String(status).toLowerCase()
    const matchesReview = reviewFilter === 'All' || normalizedStatus === reviewFilter
    return matchesQuery && matchesReview
  }), [questions, query, reviewFilter])

  const onFile = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    setImportMessage('')
    const reader = new FileReader()
    reader.onload = () => setCsvStatus({ ...parseQuestionsCsv(String(reader.result)), file: file.name })
    reader.readAsText(file)
  }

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
      const record = { id: editing?.id || Date.now(), course: course?.code || 'Unassigned', question: form.prompt, difficulty: form.difficulty, status: 'Draft', verificationStatus: 'draft', explanation: form.explanation, options: form.options, correctOption: form.correctOption, courseId: form.courseId, topic: form.topic, subtopic: form.subtopic, questionType: form.questionType, distractorType: form.distractorType, source: form.source }
      setQuestions((value) => editing ? value.map((item) => item.id === editing.id ? record : item) : [record, ...value])
    }
    setEditorOpen(false)
    setEditing(null)
  }

  const removeQuestion = async (item) => {
    if (!window.confirm('Delete this question?')) return
    try {
      if (source === 'supabase') await deleteQuestion(item.id)
      setQuestions((value) => value.filter((question) => question.id !== item.id))
    } catch (deleteError) {
      setImportMessage(deleteError.message || 'Unable to delete the question.')
    }
  }

  const runImport = async () => {
    if (!csvStatus?.rows?.length || !courseId) {
      setImportMessage('Choose a course before importing.')
      return
    }
    setImporting(true)
    setImportMessage('')
    const result = await importQuestions({ courseId, rows: csvStatus.rows, createdBy: user?.id })
    setImporting(false)
    if (result.error) setImportMessage(result.error.message || 'Import failed.')
    else {
      setImportMessage(`${result.data.length} question(s) saved as drafts for review.`)
      setCsvStatus(null)
      const next = await fetchAdminQuestions()
      if (next.data) setQuestions(next.data)
    }
  }

  const changeReviewStatus = async (item, status) => {
    try {
      await setQuestionReviewStatus(item.id, status, user?.id)
      const next = await fetchAdminQuestions()
      if (next.data) setQuestions(next.data)
      setImportMessage(status === 'published' ? 'Question approved and published.' : `Question moved to ${status.replace('_', ' ')}.`)
    } catch (reviewError) {
      setImportMessage(reviewError.message || 'Unable to update question review status.')
    }
  }

  const generateDrafts = async (event) => {
    event.preventDefault()
    const course = courses.find((item) => item.id === aiForm.courseId)
    if (!course || !aiForm.topic.trim()) {
      setImportMessage('Choose a course and enter a topic before generating questions.')
      return
    }
    setAiGenerating(true)
    setImportMessage('')
    try {
      const generated = await generateQuestions({
        courseCode: course.code,
        topic: aiForm.topic.trim(),
        subtopic: aiForm.subtopic.trim(),
        difficulty: aiForm.difficulty.toLowerCase(),
        count: aiForm.count,
        questionType: aiForm.questionType,
      })
      setAiPreview(generated)
      setAiGenerating(false)
      setImportMessage(`${generated.length} AI-generated question(s) ready for preview. Nothing has been published.`)
      return
    } catch (generationError) {
      setImportMessage(generationError.message || 'Unable to generate questions.')
    } finally {
      setAiGenerating(false)
    }
  }

  const saveGeneratedDrafts = async () => {
    if (!aiPreview.length) return
    setAiGenerating(true)
    setImportMessage('')
    try {
      for (const question of aiPreview) {
        await createQuestion({
          courseId: aiForm.courseId,
          prompt: question.prompt,
          difficulty: aiForm.difficulty,
          explanation: question.explanation,
          options: question.options,
          correctOption: question.correctOption,
          createdBy: user?.id,
          topic: question.topic,
          subtopic: question.subtopic,
          questionType: question.questionType,
          distractorType: question.distractorType,
          source: question.source,
          aiGenerated: true,
        })
      }
      const next = await fetchAdminQuestions()
      if (next.data) setQuestions(next.data)
      setAiOpen(false)
      setAiPreview([])
      setImportMessage(`${aiPreview.length} AI-generated question(s) saved as drafts. Human review is required before publication.`)
    } catch (saveError) {
      setImportMessage(saveError.message || 'Unable to save generated drafts.')
    } finally {
      setAiGenerating(false)
    }
  }

  return <AdminShell>
    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
      <div><p className="text-sm font-semibold text-royal">Question management</p><h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink">Build a reliable question bank.</h1><p className="mt-2 text-slate-600">Create, review, import and explain questions before they reach students.</p></div>
      <div className="flex flex-col gap-2 sm:flex-row"><Button variant="secondary" onClick={() => setAiOpen((value) => !value)}>AI generate</Button><Button onClick={openNew}><Plus size={16} /> New question</Button></div>
    </div>

    {editorOpen && <QuestionEditor courses={courses} editing={editing} onCancel={() => { setEditorOpen(false); setEditing(null) }} onSave={saveQuestion} />}

    {aiOpen && <form onSubmit={generateDrafts} className="mt-6 rounded-2xl border border-violet-100 bg-violet-50/60 p-5 sm:p-6">
      <div><p className="text-sm font-semibold text-violet-700">NovaPrep AI generation</p><h2 className="mt-1 font-display text-xl font-bold text-ink">Generate draft questions</h2><p className="mt-2 text-sm text-slate-600">Every generated question remains a draft until an administrator reviews and publishes it.</p></div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold text-slate-700">Course<select required value={aiForm.courseId} onChange={(event) => setAiForm({ ...aiForm, courseId: event.target.value })} className="mt-2 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 font-normal"><option value="">Choose a course</option>{courses.map((course) => <option key={course.id || course.code} value={course.id}>{course.code} · {course.title}</option>)}</select></label>
        <label className="text-sm font-semibold text-slate-700">Topic<input required value={aiForm.topic} onChange={(event) => setAiForm({ ...aiForm, topic: event.target.value })} placeholder="e.g. Quadratic equations" className="mt-2 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 font-normal" /></label>
        <label className="text-sm font-semibold text-slate-700">Subtopic<input value={aiForm.subtopic} onChange={(event) => setAiForm({ ...aiForm, subtopic: event.target.value })} placeholder="Optional" className="mt-2 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 font-normal" /></label>
        <label className="text-sm font-semibold text-slate-700">Difficulty<select value={aiForm.difficulty} onChange={(event) => setAiForm({ ...aiForm, difficulty: event.target.value })} className="mt-2 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 font-normal"><option>Starter</option><option>Intermediate</option><option>Advanced</option></select></label>
        <label className="text-sm font-semibold text-slate-700">Question count<input type="number" min="1" max="20" value={aiForm.count} onChange={(event) => setAiForm({ ...aiForm, count: event.target.value })} className="mt-2 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 font-normal" /></label>
        <label className="text-sm font-semibold text-slate-700">Question type<select value={aiForm.questionType} onChange={(event) => setAiForm({ ...aiForm, questionType: event.target.value })} className="mt-2 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 font-normal"><option value="multiple_choice">Multiple choice</option><option value="true_false">True / false</option></select></label>
      </div>
      <div className="mt-5 flex justify-end gap-3"><Button type="button" variant="secondary" onClick={() => setAiOpen(false)}>Cancel</Button><Button type="submit" loading={aiGenerating}>Generate drafts</Button></div>
    </form>}

    {aiPreview.length > 0 && <section className="mt-5 rounded-2xl border border-violet-200 bg-white p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><p className="text-sm font-semibold text-violet-700">Human review preview</p><h2 className="mt-1 font-display text-xl font-bold text-ink">{aiPreview.length} generated questions</h2></div><div className="flex gap-2"><Button variant="secondary" onClick={() => setAiPreview([])}>Discard preview</Button><Button onClick={saveGeneratedDrafts} loading={aiGenerating}>Save all as drafts</Button></div></div>
      <div className="mt-5 grid gap-3 lg:grid-cols-2">{aiPreview.map((question, index) => <article key={`${question.prompt}-${index}`} className="rounded-xl border border-slate-200 p-4"><div className="flex items-center justify-between gap-3"><p className="text-xs font-bold uppercase text-violet-700">AI draft {index + 1}</p><span className="text-xs text-slate-500">{question.correctOption}</span></div><p className="mt-2 text-sm font-semibold text-ink">{question.prompt}</p><div className="mt-3 grid gap-2">{question.options.map((option, optionIndex) => <p key={option} className={`rounded-lg px-3 py-2 text-xs ${String.fromCharCode(65 + optionIndex) === question.correctOption ? 'bg-emerald-50 text-emerald-700' : 'bg-mist text-slate-600'}`}>{String.fromCharCode(65 + optionIndex)}. {option}</p>)}</div><p className="mt-3 text-xs leading-5 text-slate-500">{question.explanation}</p></article>)}</div>
    </section>}

    <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_.7fr]">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex items-start gap-4"><div className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-royal"><UploadCloud size={20} /></div><div><h2 className="font-display text-lg font-bold text-ink">Upload questions from CSV</h2><p className="mt-1 text-sm leading-6 text-slate-500">Validate a CSV, assign it to a course, then save every question as a draft for human review.</p></div></div>
        <input ref={inputRef} type="file" accept=".csv,text/csv" onChange={onFile} className="hidden" />
        <div className="mt-5 flex flex-col gap-3 sm:flex-row"><Button variant="secondary" onClick={() => inputRef.current?.click()}><FileUp size={16} /> Choose CSV file</Button><select value={courseId} onChange={(event) => setCourseId(event.target.value)} className="min-h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none focus:border-royal focus:ring-4 focus:ring-blue-100"><option value="">Assign to course</option>{courses.map((course) => <option key={course.id || course.code} value={course.id}>{course.code} · {course.title}</option>)}</select></div>
        {csvStatus && <div className="mt-5 rounded-xl border border-slate-200 bg-mist p-4">
          <p className="text-sm font-semibold text-ink">{csvStatus.file}</p>
          {csvStatus.errors.length > 0 ? <div className="mt-3 space-y-2 text-sm text-rose-700">{csvStatus.errors.map((error) => <p key={error} className="flex gap-2"><XCircle size={16} className="mt-0.5 shrink-0" />{error}</p>)}</div> :
            <><p className="mt-3 flex gap-2 text-sm text-emerald-700"><CheckCircle2 size={16} /> {csvStatus.rows.length} valid question(s) ready.</p><div className="mt-4"><Button onClick={runImport} loading={importing} disabled={!courseId}><UploadCloud size={16} /> Upload as drafts</Button></div></>}
        </div>}
        {importMessage && <p role="status" className="mt-4 text-sm font-semibold text-slate-600">{importMessage}</p>}
      </section>
      <section className="rounded-2xl border border-blue-100 bg-blue-50 p-5 sm:p-6"><h2 className="font-display text-lg font-bold text-ink">CSV template</h2><p className="mt-2 text-sm leading-6 text-blue-900/70">Use one row per question. Correct answers must be A, B, C or D.</p><code className="mt-4 block overflow-x-auto rounded-xl bg-ink p-3 text-xs leading-6 text-cyan-200">question,option_a,option_b,option_c,option_d,correct_answer</code><p className="mt-4 text-xs leading-5 text-blue-900/70">Optional metadata: topic, subtopic, difficulty, question_type, distractor_type, explanation, source.</p></section>
    </div>

    <div className="mt-8 flex flex-col gap-3 sm:flex-row"><label className="relative flex-1"><span className="sr-only">Search questions</span><Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search question bank" className="min-h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none focus:border-royal focus:ring-4 focus:ring-blue-100" /></label><select value={reviewFilter} onChange={(event) => setReviewFilter(event.target.value)} className="min-h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-600"><option>All</option><option value="draft">Draft</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="published">Published</option></select><span className="inline-flex min-h-11 items-center rounded-xl bg-white px-4 text-sm text-slate-500 ring-1 ring-slate-200">{filtered.length} {source === 'supabase' ? 'live' : 'demo'} questions shown</span></div>

    <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white"><div className="divide-y divide-slate-100">
      {filtered.map((item) => <div key={item.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="text-xs font-bold uppercase tracking-wider text-royal">{item.course}</span><span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${item.status === 'Published' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{item.verificationStatus || item.status}</span>{item.topic && <span className="text-xs text-slate-500">{item.topic}{item.subtopic ? ` · ${item.subtopic}` : ''}</span>}</div><p className="mt-2 text-sm font-semibold text-ink">{item.question}</p></div>
        <div className="flex flex-wrap items-center gap-2"><span className="text-xs font-semibold text-slate-500">{item.difficulty}</span>{item.verificationStatus !== 'published' && <button onClick={() => changeReviewStatus(item, 'approved')} className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">Approve</button>}<button onClick={() => changeReviewStatus(item, 'published')} className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-royal">Publish</button><button onClick={() => openEdit(item)} className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700">Edit</button><button onClick={() => changeReviewStatus(item, 'rejected')} className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-bold text-amber-700">Reject</button><button onClick={() => removeQuestion(item)} className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600">Delete</button></div>
      </div>)}
    </div>{!filtered.length && <div className="px-6 py-12 text-center"><p className="text-sm font-semibold text-ink">No questions found</p><p className="mt-2 text-xs text-slate-500">Upload a CSV or create the first question.</p></div>}</div>
    <p className="mt-5 text-xs text-slate-400">{source === 'supabase' ? 'Live question bank' : 'Demonstration question bank'} · AI explanations require the secured Supabase assistant function.</p>
  </AdminShell>
}
