import { AlertTriangle, Calculator as CalculatorIcon, CheckCircle2, ChevronLeft, ChevronRight, Clock3, Flag, RotateCcw, Send } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import Button from '../../components/common/Button'
import Calculator from '../../components/common/Calculator'
import ConceptAssistant from '../../components/examination/ConceptAssistant'
import QuestionPalette from '../../components/examination/QuestionPalette'
import StudentShell from '../../components/layout/StudentShell'
import { useAuth } from '../../context/useAuth'
import { getExam } from '../../data/exams'
import { saveExamResult } from '../../data/results'
import { createAttempt, fetchExamination, submitAttempt } from '../../services/examinations'
import { fetchAttemptReview } from '../../services/results'
import { formatTime, getScore } from '../../utils/exam'

function draftKey(testId) { return `novaprep-exam-draft:${testId}` }

function shuffleQuestions(questions) {
  const shuffled = [...questions]
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1))
    ;[shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]]
  }
  return shuffled
}

function shuffleOptions(question) {
  const options = question.optionIds.map((id, index) => ({
    id,
    text: question.options[index],
  }))
  for (let index = options.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1))
    ;[options[index], options[randomIndex]] = [options[randomIndex], options[index]]
  }
  return { ...question, options: options.map((option) => option.text), optionIds: options.map((option) => option.id) }
}

function preserveDraftOptionOrder(exam, optionOrder) {
  if (!optionOrder) return exam
  return {
    ...exam,
    questions: exam.questions.map((question) => {
      const ids = optionOrder[question.id]
      if (!Array.isArray(ids) || ids.length !== question.optionIds?.length) return question
      const byId = new Map(question.optionIds.map((id, index) => [id, question.options[index]]))
      if (ids.some((id) => !byId.has(id))) return question
      return { ...question, optionIds: ids, options: ids.map((id) => byId.get(id)) }
    }),
  }
}

function prepareExam(exam, testId) {
  if (!exam?.questions?.length) return exam
  try {
    const saved = JSON.parse(localStorage.getItem(draftKey(testId)))
    if (Array.isArray(saved?.questionOrder) && saved.questionOrder.length === exam.questions.length) {
      const questionsById = new Map(exam.questions.map((question) => [question.id, question]))
      const ordered = saved.questionOrder.map((id) => questionsById.get(id)).filter(Boolean)
      if (ordered.length === exam.questions.length) return preserveDraftOptionOrder({ ...exam, questions: ordered }, saved.optionOrder)
    }
  } catch { /* Start with a new randomized order when the draft is unreadable. */ }
  return { ...exam, questions: shuffleQuestions(exam.questions).map((question) => question.optionIds ? shuffleOptions(question) : question) }
}

function filterSelectedCourses(exam, selectedCourses) {
  if (!exam || !Array.isArray(selectedCourses) || !selectedCourses.length || !exam.questions?.some((question) => question.subject)) return exam
  const questions = exam.questions.filter((question) => selectedCourses.includes(question.subject))
  return questions.length ? { ...exam, questions } : exam
}

function ResultView({ exam, answers, live, serverResult, serverReview, onRetry }) {
  if (live && !serverResult) return <StudentShell><div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-10 text-center"><div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-royal" /><h1 className="mt-5 font-display text-2xl font-bold text-ink">Submitting your attempt</h1><p className="mt-2 text-sm text-slate-500">Your answers are being scored securely.</p></div></StudentShell>
  const score = serverResult ? Number(serverResult.correct_count || 0) : getScore(exam.questions, answers)
  const percentage = serverResult ? Number(serverResult.percentage || 0) : Math.round((score / exam.questions.length) * 100)
  const unanswered = serverResult ? Number(serverResult.unanswered_count || 0) : exam.questions.length - Object.keys(answers).length
  return <StudentShell><div className="mx-auto max-w-3xl"><div className="rounded-3xl bg-ink p-8 text-center text-white sm:p-12"><div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-cyan-300/15 text-cyan-300"><CheckCircle2 size={32} /></div><p className="mt-6 text-sm font-semibold text-cyan-300">{exam.courseCode} · {exam.mode} complete</p><h1 className="mt-2 font-display text-4xl font-bold">{percentage}%</h1><p className="mt-2 text-blue-100/70">You answered {score} of {exam.questions.length} questions correctly.</p><div className="mx-auto mt-8 grid max-w-md grid-cols-3 gap-3 text-left"><div className="rounded-xl bg-white/10 p-3"><p className="text-xs text-blue-100/60">Correct</p><p className="mt-1 text-lg font-bold text-emerald-300">{score}</p></div><div className="rounded-xl bg-white/10 p-3"><p className="text-xs text-blue-100/60">Incorrect</p><p className="mt-1 text-lg font-bold text-rose-300">{exam.questions.length - score - unanswered}</p></div><div className="rounded-xl bg-white/10 p-3"><p className="text-xs text-blue-100/60">Unanswered</p><p className="mt-1 text-lg font-bold text-amber-300">{unanswered}</p></div></div></div><div className="mt-6 flex flex-col gap-3 sm:flex-row"><Button onClick={onRetry} variant="secondary" className="flex-1"><RotateCcw size={16} /> Try again</Button><Button to={exam.courseCode === 'Mixed subjects' ? '/student/courses' : `/student/courses/${encodeURIComponent(exam.courseCode)}`} className="flex-1">Back to course</Button></div>{(serverReview.length > 0 || (!live && exam.mode === 'Practice')) && <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-display text-lg font-bold text-ink">Answer review</h2><div className="mt-4 space-y-4">{serverReview.length ? serverReview.map((item, index) => <div key={item.question_id} className="border-b border-slate-100 pb-4 last:border-0 last:pb-0"><p className="text-sm font-semibold text-ink">{index + 1}. {item.prompt}</p><p className={`mt-2 text-sm ${item.is_correct ? 'text-emerald-600' : 'text-rose-600'}`}>{item.is_correct ? 'Correct' : `Correct answer: ${item.correct_option_text}`}</p>{!item.is_correct && item.selected_option_text && <p className="mt-1 text-xs text-slate-500">Your answer: {item.selected_option_text}</p>}<p className="mt-1 text-xs leading-5 text-slate-500">{item.explanation || 'No explanation has been added for this question.'}</p></div>) : exam.questions.map((question, index) => <div key={question.id} className="border-b border-slate-100 pb-4 last:border-0 last:pb-0"><p className="text-sm font-semibold text-ink">{index + 1}. {question.prompt}</p><p className={`mt-2 text-sm ${answers[question.id] === question.answer ? 'text-emerald-600' : 'text-rose-600'}`}>{answers[question.id] === question.answer ? 'Correct' : `Correct answer: ${question.options[question.answer]}`}</p><p className="mt-1 text-xs leading-5 text-slate-500">{question.explanation}</p>{answers[question.id] !== question.answer && <ConceptAssistant question={question} />}</div>)}</div></div>} </div></StudentShell>
}

export default function ExamPage() {
  const { testId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const selectedSessionMinutes = Number(location.state?.sessionMinutes || location.state?.practiceMinutes) || null
  const selectedCourses = Array.isArray(location.state?.selectedCourses) ? location.state.selectedCourses : null
  const demoExam = prepareExam(filterSelectedCourses(getExam(testId), selectedCourses), testId)
  const { user } = useAuth()
  const [exam, setExam] = useState(demoExam)
  const [live, setLive] = useState(false)
  const [attemptId, setAttemptId] = useState(null)
  const [serverResult, setServerResult] = useState(null)
  const [serverReview, setServerReview] = useState([])
  const attemptStarted = useRef(false)
  const submissionStarted = useRef(false)
  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState({})
  const [flagged, setFlagged] = useState({})
  const [secondsLeft, setSecondsLeft] = useState(selectedSessionMinutes ? selectedSessionMinutes * 60 : demoExam?.durationMinutes ? demoExam.durationMinutes * 60 : null)
  const [submitted, setSubmitted] = useState(false)
  const [calculatorOpen, setCalculatorOpen] = useState(false)
  const [confirmation, setConfirmation] = useState(null)

  useEffect(() => {
    document.body.classList.toggle('exam-immersive', !submitted)
    return () => document.body.classList.remove('exam-immersive')
  }, [submitted])

  useEffect(() => { let mounted = true; fetchExamination(testId).then((result) => { if (mounted && result.data) { const preparedExam = prepareExam(filterSelectedCourses(result.data, selectedCourses), testId); setExam(preparedExam); setLive(true); const minutes = selectedSessionMinutes || preparedExam.durationMinutes; setSecondsLeft(minutes ? minutes * 60 : null) } }); return () => { mounted = false } }, [testId, selectedSessionMinutes, selectedCourses])
  useEffect(() => { if (!live || !exam?.id || !user?.id || attemptStarted.current) return; attemptStarted.current = true; createAttempt(exam.id, user.id).then(({ data }) => { if (data) setAttemptId(data.id) }) }, [exam, live, user])
  useEffect(() => { if (!submitted || !exam || submissionStarted.current) return; if (!live) { saveExamResult(testId, exam, answers); return }; if (!attemptId) return; submissionStarted.current = true; const payload = Object.fromEntries(Object.entries(answers).map(([questionId, optionIndex]) => [questionId, exam.questions.find((question) => question.id === questionId)?.optionIds?.[optionIndex] || ''])); const sessionSeconds = (selectedSessionMinutes || exam.durationMinutes) * 60; submitAttempt(attemptId, payload, sessionSeconds ? sessionSeconds - (secondsLeft || 0) : null).then(({ data }) => { if (data) setServerResult(data) }) }, [submitted, exam, answers, live, attemptId, secondsLeft, testId, selectedSessionMinutes])
  useEffect(() => { if (!submitted || !live || !attemptId || !serverResult) return; let mounted = true; fetchAttemptReview(attemptId).then((result) => { if (mounted) setServerReview(result.data || []) }); return () => { mounted = false } }, [submitted, live, attemptId, serverResult])
  useEffect(() => { if (!exam) return; try { const saved = JSON.parse(localStorage.getItem(draftKey(testId))); if (saved) { setCurrent(saved.current || 0); setAnswers(saved.answers || {}); setFlagged(saved.flagged || {}); if (typeof saved.secondsLeft === 'number') setSecondsLeft(saved.secondsLeft) } } catch { localStorage.removeItem(draftKey(testId)) } }, [exam, testId])
  useEffect(() => { if (!exam || submitted) return; const optionOrder = Object.fromEntries(exam.questions.map((item) => [item.id, item.optionIds || []]).filter(([, ids]) => ids.length)); localStorage.setItem(draftKey(testId), JSON.stringify({ current, answers, flagged, secondsLeft, questionOrder: exam.questions.map((item) => item.id), optionOrder })) }, [exam, testId, current, answers, flagged, secondsLeft, submitted])
  useEffect(() => { if (!exam || submitted || secondsLeft === null) return; if (secondsLeft <= 0) { setSubmitted(true); localStorage.removeItem(draftKey(testId)); return }; const interval = window.setInterval(() => setSecondsLeft((value) => value - 1), 1000); return () => window.clearInterval(interval) }, [exam, submitted, secondsLeft, testId])

  const question = exam?.questions[current]
  const answeredCount = Object.keys(answers).length
  const skippedCount = (exam?.questions.length || 0) - answeredCount
  const progress = useMemo(() => Math.round((answeredCount / (exam?.questions.length || 1)) * 100), [answeredCount, exam])
  const skippedProgress = useMemo(() => Math.round((skippedCount / (exam?.questions.length || 1)) * 100), [skippedCount, exam])
  if (!exam) return <StudentShell><div className="rounded-2xl bg-white p-10 text-center"><h1 className="font-display text-2xl font-bold text-ink">Test not found</h1><Button to="/student/courses" variant="secondary" className="mt-5">Return to courses</Button></div></StudentShell>
  if (submitted) return <ResultView exam={exam} answers={answers} live={live} serverResult={serverResult} serverReview={serverReview} onRetry={() => { submissionStarted.current = false; attemptStarted.current = false; setAnswers({}); setFlagged({}); setCurrent(0); setServerResult(null); setServerReview([]); setSecondsLeft(selectedSessionMinutes ? selectedSessionMinutes * 60 : exam.durationMinutes ? exam.durationMinutes * 60 : null); setSubmitted(false) }} />
  const coursePath = exam.courseCode === 'Mixed subjects' ? '/student/courses' : `/student/courses/${encodeURIComponent(exam.courseCode)}`
  const manualSubmit = () => setConfirmation({ type: 'submit', title: 'Submit this attempt?', body: answeredCount < exam.questions.length ? `You still have ${exam.questions.length - answeredCount} unanswered question${exam.questions.length - answeredCount === 1 ? '' : 's'}. Your answers cannot be changed after submission.` : 'You will not be able to change your answers after submission.' })
  const quitExam = () => setConfirmation({ type: 'quit', title: 'Quit this exam?', body: 'Your current answers and saved progress will be discarded. You can start the session again later.' })
  const confirmAction = () => { localStorage.removeItem(draftKey(testId)); if (confirmation?.type === 'submit') setSubmitted(true); else navigate(coursePath) }
  return <StudentShell>{confirmation && <div className="fixed inset-0 z-[80] grid place-items-center bg-ink/60 p-4"><section role="alertdialog" aria-modal="true" aria-labelledby="exam-confirm-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"><h2 id="exam-confirm-title" className="font-display text-2xl font-bold text-ink">{confirmation.title}</h2><p className="mt-3 text-sm leading-6 text-slate-600">{confirmation.body}</p><div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><Button type="button" variant="secondary" onClick={() => setConfirmation(null)}>Continue exam</Button><Button type="button" variant={confirmation.type === 'quit' ? 'dark' : 'primary'} onClick={confirmAction}>{confirmation.type === 'quit' ? 'Quit exam' : 'Submit attempt'}</Button></div></section></div>}{calculatorOpen && <Calculator onClose={() => setCalculatorOpen(false)} />}<button type="button" onClick={() => setCalculatorOpen((value) => !value)} className="fixed bottom-4 left-4 z-40 flex items-center gap-2 rounded-full bg-ink px-4 py-3 text-sm font-bold text-white shadow-xl sm:left-72" aria-label="Toggle calculator"><CalculatorIcon size={18} /> Calculator</button><div className="mx-auto max-w-6xl"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><button type="button" onClick={quitExam} className="text-sm font-semibold text-slate-500 hover:text-ink">← Leave exam</button><h1 className="mt-2 font-display text-2xl font-bold text-ink">{exam.title}</h1><p className="mt-1 text-sm text-slate-500">{exam.mode} mode · {exam.questions.length} questions</p></div><div className={`inline-flex items-center gap-2 self-start rounded-xl px-4 py-2 text-sm font-bold ${secondsLeft !== null && secondsLeft < 300 ? 'bg-rose-50 text-rose-600' : 'bg-white text-ink shadow-sm ring-1 ring-slate-200'}`}><Clock3 size={17} />{secondsLeft === null ? 'No time limit' : formatTime(secondsLeft)}</div></div><div className="mt-6 grid gap-3 sm:grid-cols-2"><div><div className="mb-2 flex justify-between text-xs font-semibold text-slate-500"><span>Questions answered</span><span>{answeredCount} · {progress}%</span></div><div className="h-2 rounded-full bg-slate-200"><div className="h-2 rounded-full bg-royal transition-all" style={{ width: `${progress}%` }} /></div></div><div><div className="mb-2 flex justify-between text-xs font-semibold text-slate-500"><span>Questions skipped</span><span>{skippedCount} · {skippedProgress}%</span></div><div className="h-2 rounded-full bg-slate-200"><div className="h-2 rounded-full bg-amber-400 transition-all" style={{ width: `${skippedProgress}%` }} /></div></div></div><div className="mt-8 grid gap-6 lg:grid-cols-[1fr_280px]"><main className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-royal">Question {current + 1} of {exam.questions.length}</p><h2 className="mt-5 font-display text-2xl font-bold leading-snug text-ink">{question.prompt}</h2></div><button type="button" onClick={() => setFlagged((value) => ({ ...value, [question.id]: !value[question.id] }))} className={`rounded-xl border p-2.5 transition ${flagged[question.id] ? 'border-orange-200 bg-orange-50 text-orange-600' : 'border-slate-200 text-slate-400 hover:border-orange-200 hover:text-orange-500'}`} aria-label={flagged[question.id] ? 'Remove review flag' : 'Flag question'}><Flag size={18} fill={flagged[question.id] ? 'currentColor' : 'none'} /></button></div><div className="mt-8 space-y-3">{question.options.map((option, index) => { const selected = answers[question.id] === index; return <button type="button" key={option} onClick={() => setAnswers((value) => ({ ...value, [question.id]: index }))} className={`flex w-full items-center gap-4 rounded-xl border p-4 text-left transition ${selected ? 'border-royal bg-blue-50' : 'border-slate-200 hover:border-blue-200 hover:bg-blue-50/50'}`}><span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm font-bold ${selected ? 'bg-royal text-white' : 'bg-slate-100 text-slate-500'}`}>{String.fromCharCode(65 + index)}</span><span className="flex-1 text-sm font-medium text-ink">{option}</span></button> })}</div><div className="mt-8 flex flex-col-reverse justify-between gap-3 border-t border-slate-100 pt-5 sm:flex-row"><Button variant="secondary" onClick={() => setCurrent((value) => Math.max(value - 1, 0))} disabled={current === 0}><ChevronLeft size={17} /> Previous</Button>{current === exam.questions.length - 1 ? <Button onClick={manualSubmit}><Send size={16} /> Submit attempt</Button> : <Button onClick={() => setCurrent((value) => Math.min(value + 1, exam.questions.length - 1))}>Next question <ChevronRight size={17} /></Button>}</div></main><aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-center justify-between"><h2 className="font-display font-bold text-ink">Question map</h2><button type="button" onClick={manualSubmit} className="text-xs font-bold text-royal hover:underline">Submit</button></div><p className="mt-2 text-xs leading-5 text-slate-500">Blue numbers are answered. Flags mark questions to revisit.</p><div className="mt-5"><QuestionPalette questions={exam.questions} answers={answers} flagged={flagged} current={current} onSelect={setCurrent} /></div></aside></div><div className="mt-6 flex items-start gap-2 text-xs leading-5 text-slate-500"><AlertTriangle size={15} className="mt-0.5 shrink-0 text-amber-500" /> {live ? 'Your attempt is being validated and scored server-side.' : 'Your progress is saved on this device while the attempt is open.'}</div></div></StudentShell>
}

