import { AlertTriangle, BarChart3, Bookmark, BookOpen, FileText, Home, Layers3, LogOut, Menu, Settings, StickyNote, Trophy, X } from 'lucide-react'
import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { NavLink, useNavigate } from 'react-router-dom'
import Logo from '../common/Logo'
import { useAuth } from '../../context/useAuth'

const links = [
  ['/student', Home, 'Overview'],
  ['/student/courses', BookOpen, 'My courses'],
  ['/student/results', BarChart3, 'Results'],
  ['/student/flashcards', Layers3, 'Flashcards'],
  ['/student/bookmarks', Bookmark, 'Bookmarks'],
  ['/student/notes', StickyNote, 'Notes'],
  ['/student/materials', FileText, 'Materials'],
  ['/student/weak-areas', AlertTriangle, 'Weak areas'],
  ['/student/leaderboard', Trophy, 'Leaderboard'],
]

export default function StudentShell({ children }) {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const isExamRoute = location.pathname.startsWith('/student/exam/')
  const { profile, user, signOut } = useAuth()
  const navigate = useNavigate()
  const name = profile?.full_name || user?.user_metadata?.fullName || 'Student'
  const avatarUrl = profile?.avatar_url || user?.user_metadata?.avatarUrl || ''
  const logout = async () => { await signOut(); navigate('/login') }

  const mobileLinks = [
    ['/student', Home, 'Home'],
    ['/student/courses', BookOpen, 'Subjects'],
    ['/student/results', BarChart3, 'Results'],
    ['/student/bookmarks', Bookmark, 'Library'],
    ['/student/profile', Settings, 'Profile'],
  ]

  return <div className="min-h-screen bg-mist">
    <aside className={`fixed inset-y-0 left-0 z-40 w-72 border-r border-slate-200 bg-white px-5 py-6 transition-transform lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="flex items-center justify-between"><Logo /><button type="button" className="rounded-lg p-2 text-slate-500 lg:hidden" onClick={() => setOpen(false)} aria-label="Close navigation"><X size={20} /></button></div>
      <nav className="mt-10 space-y-1" aria-label="Student navigation">
        {links.map(([to, Icon, label]) => <NavLink key={to} to={to} end={to === '/student'} onClick={() => setOpen(false)} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${isActive ? 'bg-blue-50 text-royal' : 'text-slate-500 hover:bg-slate-50 hover:text-ink'}`}><Icon size={18} />{label}</NavLink>)}
        <div className="my-6 border-t border-slate-100" />
        <NavLink to="/student/profile" className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold ${isActive ? 'bg-blue-50 text-royal' : 'text-slate-500 hover:bg-slate-50 hover:text-ink'}`}><Settings size={18} />Profile settings</NavLink>
      </nav>
      <div className="absolute inset-x-5 bottom-6"><button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-500 hover:bg-rose-50 hover:text-rose-600"><LogOut size={18} />Sign out</button></div>
    </aside>
    {open && <button type="button" onClick={() => setOpen(false)} className="fixed inset-0 z-30 bg-ink/30 lg:hidden" aria-label="Close menu overlay" />}
    <div className="lg:pl-72">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="flex h-16 items-center justify-between px-4 sm:h-20 lg:px-10">
          <button type="button" className="rounded-lg p-2 text-slate-500 lg:hidden" onClick={() => setOpen(true)} aria-label="Open navigation"><Menu size={22} /></button>
          <div className="hidden lg:block"><p className="text-sm text-slate-500">Student workspace</p><p className="font-semibold text-ink">Keep the momentum going.</p></div>
          <div className="lg:hidden"><Logo /></div>
          <div className="flex items-center gap-3"><div className="hidden text-right sm:block"><p className="text-sm font-semibold text-ink">{name}</p><p className="text-xs text-slate-500">{profile?.academic_level || user?.user_metadata?.level || '100L student'}</p></div>{avatarUrl ? <img src={avatarUrl} alt="Profile" className="h-9 w-9 rounded-full object-cover ring-2 ring-slate-200" /> : <div className="grid h-9 w-9 place-items-center rounded-full bg-ink font-display font-bold text-white">{name.charAt(0).toUpperCase()}</div>}</div>
        </div>
      </header>
      <main className={`student-shell-main mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-10 lg:pt-10 ${isExamRoute ? 'pb-6 lg:pb-10' : 'pb-24 lg:pb-10'}`}>{children}</main>
      {!isExamRoute && <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden" aria-label="Mobile student navigation"><div className="grid grid-cols-5">{mobileLinks.map(([to, Icon, label]) => <NavLink key={to} to={to} end={to === '/student'} className={({ isActive }) => `flex min-h-16 flex-col items-center justify-center gap-1 text-[10px] font-bold ${isActive ? 'text-royal' : 'text-slate-400'}`}><Icon size={19} />{label}</NavLink>)}</div></nav>}
    </div>
  </div>
}
