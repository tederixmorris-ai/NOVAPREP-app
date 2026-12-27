import { ArrowLeft, Compass } from 'lucide-react'
import Button from '../components/common/Button'
import Logo from '../components/common/Logo'

export default function PlaceholderPage({ eyebrow, title, description, action }) {
  return <main className="flex min-h-screen flex-col bg-mist"><header className="border-b border-slate-200 bg-white"><div className="mx-auto flex max-w-7xl px-5 py-5 lg:px-8"><Logo /></div></header><div className="mx-auto flex w-full max-w-2xl flex-1 items-center justify-center px-5 py-20 text-center"><div><div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-blue-50 text-royal"><Compass size={28} /></div><p className="mt-7 text-xs font-bold uppercase tracking-[0.18em] text-royal">{eyebrow}</p><h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-ink">{title}</h1><p className="mx-auto mt-4 max-w-lg leading-7 text-slate-600">{description}</p><Button to="/" variant="secondary" className="mt-8" icon><ArrowLeft size={16} /> {action}</Button></div></div></main>
}
