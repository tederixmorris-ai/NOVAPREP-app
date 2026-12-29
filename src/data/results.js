import { getScore } from '../utils/exam'

const demoResults = [
  { id: 'demo-mth-1', title: 'Algebra basics', courseCode: 'MTH 101', date: '2026-12-18T09:20:00.000Z', score: 17, total: 20, percentage: 85, duration: '18 min', mode: 'Practice' },
  { id: 'demo-phy-1', title: 'Motion and forces', courseCode: 'PHY 101', date: '2026-12-15T11:05:00.000Z', score: 14, total: 20, percentage: 70, duration: '24 min', mode: 'Practice' },
  { id: 'demo-chm-1', title: 'Atomic structure', courseCode: 'CHEM 101', date: '2026-12-12T14:40:00.000Z', score: 13, total: 20, percentage: 65, duration: '21 min', mode: 'Practice' },
  { id: 'demo-mth-2', title: 'Functions and graphs', courseCode: 'MTH 101', date: '2026-12-08T08:50:00.000Z', score: 15, total: 20, percentage: 75, duration: '25 min', mode: 'Practice' },
  { id: 'demo-gst-1', title: 'Comprehension and usage', courseCode: 'GST 101', date: '2026-12-04T10:15:00.000Z', score: 16, total: 20, percentage: 80, duration: '22 min', mode: 'Practice' },
]

const storageKey = 'novaprep-results'
export function getResults() { try { const saved = JSON.parse(localStorage.getItem(storageKey)); return Array.isArray(saved) ? saved : demoResults } catch { return demoResults } }
export function getLocalResults() { return getResults().filter((item) => !item.id.startsWith('demo-')) }
export function saveExamResult(testId, exam, answers) { const score = getScore(exam.questions, answers); const result = { id: `${testId}-${Date.now()}`, title: exam.title, courseCode: exam.courseCode, date: new Date().toISOString(), score, total: exam.questions.length, percentage: Math.round((score / exam.questions.length) * 100), duration: exam.durationMinutes ? `${exam.durationMinutes} min limit` : 'Practice', mode: exam.mode }; const current = getResults().filter((item) => !item.id.startsWith('demo-')); localStorage.setItem(storageKey, JSON.stringify([result, ...current])); return result }
