import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Logo from '../common/Logo'
import Button from '../common/Button'

export default function PublicHeader() {
  const [open, setOpen] = useState(false)
  return (
    <header className="absolute inset-x-0 top-0 z-20">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">
        <Logo light large />
        <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
          <a href="#features" className="text-sm font-medium text-blue-100 transition hover:text-white">Features</a>
          <a href="#how-it-works" className="text-sm font-medium text-blue-100 transition hover:text-white">How it works</a>
          <a href="#about" className="text-sm font-medium text-blue-100 transition hover:text-white">About</a>
          <Link to="/login" className="text-sm font-semibold text-white hover:text-cyan-200">Student login</Link>
          <Button to="/register" variant="secondary" className="border-white/20 bg-white/10 text-white hover:bg-white/20">Get started</Button>
        </nav>
        <button type="button" className="rounded-lg p-2 text-white md:hidden" onClick={() => setOpen(!open)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      {open && <div className="mx-5 rounded-2xl border border-white/10 bg-ink/95 p-4 shadow-xl md:hidden">
        <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
          <a href="#features" onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 text-sm text-blue-100">Features</a>
          <a href="#how-it-works" onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 text-sm text-blue-100">How it works</a>
          <a href="#about" onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 text-sm text-blue-100">About</a>
          <Link to="/login" onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 text-sm font-semibold text-white">Student login</Link>
          <Button to="/register" className="mt-2">Get started</Button>
        </nav>
      </div>}
    </header>
  )
}
