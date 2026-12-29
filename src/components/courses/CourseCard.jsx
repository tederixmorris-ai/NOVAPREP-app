import { ArrowRight, Atom, BookOpen, Clock3, FlaskConical, Languages, Leaf, Sigma } from 'lucide-react'
import { Link } from 'react-router-dom'

const visual = {
  'BIO 101': { Icon: Leaf, label: 'BIO', caption: 'Living things · nature', background: 'from-emerald-700 via-green-600 to-lime-500' },
  'PHY 101': { Icon: Atom, label: 'PHY', caption: 'Matter · energy · motion', background: 'from-cyan-700 via-blue-700 to-indigo-700' },
  'CHEM 101': { Icon: FlaskConical, label: 'CHEM', caption: 'Matter · reactions · bonds', background: 'from-violet-700 via-fuchsia-700 to-purple-600' },
  'GST 102': { Icon: Languages, label: 'GST', caption: 'Writing · vocabulary · meaning', background: 'from-orange-600 via-amber-500 to-yellow-400' },
  'GST 103': { Icon: Languages, label: 'GST', caption: 'Reading · analysis · expression', background: 'from-orange-600 via-amber-500 to-yellow-400' },
  'MTH 101': { Icon: Sigma, label: 'MTH', caption: 'Numbers · patterns · logic', background: 'from-blue-700 via-royal to-indigo-700' },
  'GST 101': { Icon: Languages, label: 'GST', caption: 'Language · reading · expression', background: 'from-orange-600 via-amber-500 to-yellow-400' },
}

export default function CourseCard({ course }) {
  const cover = visual[course.code] || visual['MTH 101']
  const CoverIcon = cover.Icon
  return <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-soft"><div className={`relative h-32 overflow-hidden bg-gradient-to-br ${cover.background} p-5 text-white`}><div className="absolute -right-5 -top-8 h-32 w-32 rounded-full border-[18px] border-white/10" /><div className="absolute -bottom-12 -left-5 h-28 w-28 rounded-full border-[12px] border-white/10" /><div className="relative flex h-full items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-white/75">{cover.label}</p><p className="mt-2 text-sm font-semibold text-white/90">{cover.caption}</p></div><CoverIcon size={64} strokeWidth={1.4} className="text-white/90 drop-shadow-lg" aria-hidden="true" /></div></div><div className="p-5 sm:p-6"><div className="flex items-start justify-between gap-4"><p className="text-xs font-bold uppercase tracking-wider text-slate-400">{course.code}</p><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-500">{course.department}</span></div><h2 className="mt-1 font-display text-xl font-bold text-ink">{course.title}</h2><p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-600">{course.description}</p><div className="mt-6 flex items-center gap-3"><div className="h-2 flex-1 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-royal transition-all" style={{ width: `${course.progress || 0}%` }} /></div><span className="text-xs font-bold text-slate-500">{course.progress || 0}%</span></div><div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500"><span className="inline-flex items-center gap-1.5"><BookOpen size={14} /> {course.questions} questions</span><span className="inline-flex items-center gap-1.5"><Clock3 size={14} /> {course.tests} tests</span></div><Link to={`/student/courses/${encodeURIComponent(course.code)}`} className="mt-6 flex items-center justify-between rounded-xl bg-mist px-4 py-3 text-sm font-semibold text-ink transition group-hover:bg-blue-50 group-hover:text-royal"><span>{course.progress ? 'Continue course' : 'Explore course'}</span><ArrowRight size={16} /></Link></div></article>
}
