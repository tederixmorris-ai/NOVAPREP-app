import { BarChart3, BookOpenCheck, CheckCircle2, Clock3, ShieldCheck, Sparkles, Target } from 'lucide-react'
import { useEffect, useState } from 'react'
import Button from '../../components/common/Button'
import ClassGallery from '../../components/common/ClassGallery'
import SectionHeading from '../../components/common/SectionHeading'
import PublicFooter from '../../components/layout/PublicFooter'
import PublicHeader from '../../components/layout/PublicHeader'
import Logo from '../../components/common/Logo'

function WelcomeSplash({ onDone }) {
  useEffect(() => {
    const timer = window.setTimeout(onDone, 2600)
    return () => window.clearTimeout(timer)
  }, [onDone])
  return <div className="welcome-splash fixed inset-0 z-[100] grid place-items-center bg-ink px-6 text-center text-white" role="status" aria-label="Welcome to NOVA on campus"><div className="welcome-splash-content"><div className="mx-auto mb-8 w-fit rounded-2xl bg-white/10 p-3"><Logo light large /></div><p className="text-xs font-bold uppercase tracking-[0.28em] text-cyan-300">NOVAPREP</p><h1 className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-6xl">Welcome to NOVA<br /><span className="text-cyan-300">on campus.</span></h1><p className="mx-auto mt-5 max-w-md text-sm leading-6 text-blue-100/75">Your focused space to prepare, practise and perform with confidence.</p><button type="button" onClick={onDone} className="mt-8 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20">Skip intro</button></div></div>
}

const features = [
  { icon: BookOpenCheck, title: 'Practice with purpose', text: 'Move through organized question sets built around the courses you are currently taking.' },
  { icon: Clock3, title: 'Experience the real thing', text: 'Build confidence with timed CBT sessions that feel clear, focused and reliable.' },
  { icon: BarChart3, title: 'See your progress', text: 'Understand your strengths, spot gaps early and make every study session count.' },
]

const steps = [
  ['01', 'Choose your course', 'Find your active courses and select a practice set that matches your next goal.'],
  ['02', 'Practise and test', 'Answer at your pace or start a timed examination when you are ready to simulate the real thing.'],
  ['03', 'Learn from your result', 'Review your performance, revisit explanations and return stronger next time.'],
]

export default function LandingPage() {
  const [showWelcome, setShowWelcome] = useState(() => { try { return !sessionStorage.getItem('novaprep-welcome-seen') } catch { return false } })
  const dismissWelcome = () => { try { sessionStorage.setItem('novaprep-welcome-seen', 'true') } catch { /* Storage may be unavailable. */ } setShowWelcome(false) }
  return <div className="overflow-hidden bg-mist text-slate-900">
    {showWelcome && <WelcomeSplash onDone={dismissWelcome} />}
    <section className="relative bg-ink">
      <PublicHeader />
      <div className="pointer-events-none absolute -right-40 top-20 h-96 w-96 rounded-full bg-royal/25 blur-3xl" />
      <div className="mx-auto grid min-h-[720px] max-w-7xl items-center gap-14 px-5 pb-20 pt-36 lg:grid-cols-[1.05fr_.95fr] lg:px-8 lg:pb-24 lg:pt-40">
        <div className="relative z-10">
          <div className="hero-badge mb-7 inline-flex items-center gap-2 rounded-full border border-cyan-300/40 bg-cyan-300/20 px-4 py-2 text-sm font-semibold text-white"><Sparkles size={16} className="text-cyan-200" /> Built for the Novarian learning journey</div>
          <h1 className="max-w-3xl font-display text-5xl font-bold leading-[1.04] tracking-tight text-white sm:text-6xl lg:text-7xl">Prepare with clarity.<br /><span className="text-cyan-300">Perform with confidence.</span></h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-blue-100/80">NOVAPREP gives you a simple, structured space to practise examination questions, sharpen your timing and know exactly where you stand.</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row"><Button to="/register" icon>Get started</Button><Button href="#how-it-works" variant="secondary" className="border-white/20 bg-white/5 text-white hover:bg-white/10">See how it works</Button></div>
          <div className="mt-12 grid gap-3 text-sm text-blue-100/80 sm:grid-cols-3"><span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] px-3 py-3 font-semibold"><CheckCircle2 size={18} className="shrink-0 text-cyan-300" /> Course-focused</span><span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] px-3 py-3 font-semibold"><CheckCircle2 size={18} className="shrink-0 text-cyan-300" /> Mobile ready</span><span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] px-3 py-3 font-semibold"><CheckCircle2 size={18} className="shrink-0 text-cyan-300" /> Built to scale</span></div>
        </div>
        <div className="relative z-10 mx-auto w-full max-w-md lg:justify-self-end">
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.07] p-3 shadow-2xl backdrop-blur-sm">
            <div className="rounded-[1.5rem] bg-white p-5 shadow-xl sm:p-6">
              <div className="flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Today&apos;s focus</p><h2 className="mt-1 font-display text-xl font-bold text-ink">MTH 101 Practice</h2></div><span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-600">In progress</span></div>
              <div className="mt-6 rounded-2xl bg-mist p-4"><div className="flex items-center justify-between text-sm"><span className="font-semibold text-slate-600">Your study streak</span><span className="font-bold text-royal">4 days</span></div><div className="mt-4 h-2 rounded-full bg-slate-200"><div className="h-2 w-[68%] rounded-full bg-royal" /></div><p className="mt-3 text-xs text-slate-500">You&apos;re building a strong rhythm. Keep going.</p></div>
              <div className="mt-4 grid grid-cols-2 gap-3"><div className="rounded-2xl border border-slate-100 p-4"><p className="text-xs text-slate-400">Questions tried</p><p className="mt-1 font-display text-2xl font-bold text-ink">128</p></div><div className="rounded-2xl border border-slate-100 p-4"><p className="text-xs text-slate-400">Average score</p><p className="mt-1 font-display text-2xl font-bold text-ink">74%</p></div></div>
              <div className="mt-4 flex items-center gap-3 rounded-2xl bg-royal p-4 text-white"><div className="grid h-9 w-9 place-items-center rounded-xl bg-white/15"><Target size={18} /></div><div><p className="text-xs text-blue-100">Next recommended</p><p className="text-sm font-semibold">Start PHY 101 revision</p></div></div>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-mist to-transparent" />
    </section>

    <section id="features" className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28"><SectionHeading eyebrow="A better way to prepare" title="Everything you need to make your practice count." description="NOVAPREP is designed to feel calm when the pressure is high, with the essentials organized around the way students actually prepare." centered /><div className="mt-14 grid gap-5 md:grid-cols-3">{features.map(({ icon: Icon, title, text }) => <article key={title} className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-soft"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-blue-50 text-royal"><Icon size={22} /></div><h3 className="mt-6 font-display text-xl font-bold text-ink">{title}</h3><p className="mt-3 text-sm leading-6 text-slate-600">{text}</p></article>)}</div></section>

    <ClassGallery />

    <section id="how-it-works" className="border-y border-slate-200 bg-white"><div className="mx-auto grid max-w-7xl gap-14 px-5 py-20 lg:grid-cols-[.8fr_1.2fr] lg:px-8 lg:py-28"><SectionHeading eyebrow="How it works" title="A focused loop for steady improvement." description="No clutter, no guesswork. Pick a course, take a set and use the feedback to decide what comes next." /><div className="grid gap-4">{steps.map(([number, title, text]) => <div key={number} className="flex gap-5 rounded-2xl border border-slate-100 bg-mist p-5 sm:p-6"><span className="font-display text-sm font-bold text-royal">{number}</span><div><h3 className="font-display text-lg font-bold text-ink">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{text}</p></div></div>)}</div></div></section>

    <section id="about" className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28"><div className="relative overflow-hidden rounded-[2rem] bg-royal px-6 py-12 text-center sm:px-12 lg:px-20 lg:py-16"><div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border-[40px] border-white/10" /><ShieldCheck className="relative mx-auto text-cyan-200" size={30} /><h2 className="relative mx-auto mt-5 max-w-2xl font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">Your next level starts with one focused session.</h2><p className="relative mx-auto mt-4 max-w-xl text-blue-100">Build the confidence that comes from knowing what you know — and what to work on next.</p><Button to="/register" variant="secondary" className="relative mt-8 border-white/20 bg-white text-royal hover:bg-blue-50" icon>Join NOVAPREP</Button></div></section>
    <PublicFooter />
  </div>
}
