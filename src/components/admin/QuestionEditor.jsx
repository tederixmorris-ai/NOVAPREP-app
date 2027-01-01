import { Save, Sparkles, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import Button from '../common/Button'
import TextField from '../forms/TextField'
import { generateQuestionExplanation } from '../../services/questionAssistant'

const blank = { courseId: '', prompt: '', difficulty: 'Starter', explanation: '', options: ['', '', '', ''], correctOption: 'A', topic: '', subtopic: '', questionType: 'multiple_choice', distractorType: '', source: '' }

export default function QuestionEditor({ courses, editing, onCancel, onSave }) {
  const [form, setForm] = useState(blank)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [assistantLoading, setAssistantLoading] = useState(false)

  useEffect(() => {
    setForm(editing ? {
      courseId: editing.courseId || '',
      prompt: editing.question || '',
      difficulty: editing.difficulty || 'Starter',
      explanation: editing.explanation || '',
      options: editing.options?.length === 4 ? editing.options : ['', '', '', ''],
      correctOption: editing.correctOption || 'A',
      topic: editing.topic || '',
      subtopic: editing.subtopic || '',
      questionType: editing.questionType || 'multiple_choice',
      distractorType: editing.distractorType || '',
      source: editing.source || '',
    } : blank)
  }, [editing])

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  const updateOption = (index, value) => setForm((current) => ({ ...current, options: current.options.map((option, optionIndex) => optionIndex === index ? value : option) }))

  const explainWithAI = async () => {
    setError(''); setAssistantLoading(true)
    try { const explanation = await generateQuestionExplanation({ prompt: form.prompt, options: form.options, correctOption: form.correctOption }); update('explanation', explanation) } catch (assistantError) { setError(assistantError.message || 'Unable to generate an AI explanation.') } finally { setAssistantLoading(false) }
  }

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (!form.courseId || !form.prompt.trim() || form.options.some((option) => !option.trim())) {
      setError('Choose a course and complete the question and all four options.')
      return
    }
    setSaving(true)
    try {
      await onSave({ ...form, prompt: form.prompt.trim(), options: form.options.map((option) => option.trim()) })
      setSaving(false)
      onCancel()
    } catch (saveError) {
      setSaving(false)
      setError(saveError.message || 'Unable to save the question.')
    }
  }

  return <section className="mt-6 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6">
    <div className="flex items-start justify-between gap-4">
      <div><p className="text-sm font-semibold text-royal">Mobile question editor</p><h2 className="mt-1 font-display text-xl font-bold text-ink">{editing ? 'Edit question' : 'Add a question'}</h2></div>
      <button onClick={onCancel} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-ink" aria-label="Close question editor"><X size={20} /></button>
    </div>
    <form onSubmit={submit} className="mt-5 space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label htmlFor="question-course" className="mb-2 block text-sm font-semibold text-slate-700">Course</label><select id="question-course" value={form.courseId} onChange={(event) => update('courseId', event.target.value)} className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none focus:border-royal focus:ring-4 focus:ring-blue-100"><option value="">Choose a course</option>{courses.map((course) => <option key={course.id || course.code} value={course.id}>{course.code} · {course.title}</option>)}</select></div>
        <div><label htmlFor="question-difficulty" className="mb-2 block text-sm font-semibold text-slate-700">Difficulty</label><select id="question-difficulty" value={form.difficulty} onChange={(event) => update('difficulty', event.target.value)} className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none focus:border-royal focus:ring-4 focus:ring-blue-100"><option>Starter</option><option>Intermediate</option><option>Advanced</option></select></div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField id="question-topic" label="Topic" placeholder="e.g. Algebra" value={form.topic} onChange={(event) => update('topic', event.target.value)} />
        <TextField id="question-subtopic" label="Subtopic" placeholder="e.g. Quadratic equations" value={form.subtopic} onChange={(event) => update('subtopic', event.target.value)} />
        <div><label htmlFor="question-type" className="mb-2 block text-sm font-semibold text-slate-700">Question type</label><select id="question-type" value={form.questionType} onChange={(event) => update('questionType', event.target.value)} className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none focus:border-royal focus:ring-4 focus:ring-blue-100"><option value="multiple_choice">Multiple choice</option><option value="true_false">True / false</option><option value="short_answer">Short answer</option></select></div>
        <TextField id="question-distractor" label="Distractor type" placeholder="e.g. misconception-based" value={form.distractorType} onChange={(event) => update('distractorType', event.target.value)} />
        <TextField id="question-source" label="Source" placeholder="Textbook, syllabus or exam board" value={form.source} onChange={(event) => update('source', event.target.value)} />
      </div>
      <TextField id="question-prompt" label="Question" placeholder="Type the question here" required value={form.prompt} onChange={(event) => update('prompt', event.target.value)} />
      <div className="grid gap-4 sm:grid-cols-2">
        {form.options.map((option, index) => <TextField key={index} id={`option-${index}`} label={`Option ${String.fromCharCode(65 + index)}`} placeholder={`Option ${String.fromCharCode(65 + index)}`} required value={option} onChange={(event) => updateOption(index, event.target.value)} />)}
      </div>
      <div><label htmlFor="correct-option" className="mb-2 block text-sm font-semibold text-slate-700">Correct answer</label><select id="correct-option" value={form.correctOption} onChange={(event) => update('correctOption', event.target.value)} className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none focus:border-royal focus:ring-4 focus:ring-blue-100"><option>A</option><option>B</option><option>C</option><option>D</option></select></div>
      <div><div className="flex items-center justify-between gap-3"><label htmlFor="question-explanation" className="mb-2 block text-sm font-semibold text-slate-700">Detailed explanation (optional)</label><button type="button" onClick={explainWithAI} disabled={assistantLoading || !form.prompt.trim() || form.options.some((option) => !option.trim())} className="mb-2 inline-flex items-center gap-1.5 rounded-lg bg-violet-50 px-3 py-2 text-xs font-bold text-violet-700 hover:bg-violet-100 disabled:cursor-not-allowed disabled:opacity-50"><Sparkles size={14} /> {assistantLoading ? 'Generating…' : 'Explain with AI'}</button></div><textarea id="question-explanation" rows="6" placeholder="Explain why the answer is correct" value={form.explanation} onChange={(event) => update('explanation', event.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-royal focus:ring-4 focus:ring-blue-100" /></div>
      {error && <p role="alert" className="text-sm font-semibold text-rose-600">{error}</p>}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button><Button type="submit" loading={saving}><Save size={16} /> Save question</Button></div>
    </form>
  </section>
}
