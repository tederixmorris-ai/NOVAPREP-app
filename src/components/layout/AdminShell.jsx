import { BarChart3, BookOpen, Building2, ClipboardList, FileText, GraduationCap, Image, LayoutDashboard, LogOut, Menu, Settings, Users, X } from 'lucide-react'
import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import Logo from '../common/Logo'
import { useAuth } from '../../context/useAuth'

const links = [
  ['/admin', LayoutDashboard, 'Overview'],
  ['/admin/courses', BookOpen, 'Courses'],
  ['/admin/questions', ClipboardList, 'Questions'],
  ['/admin/exams', GraduationCap, 'Examinations'],
  ['/admin/students', Users, 'Students'],
  ['/admin/academic', Building2, 'Academic hierarchy'],
  ['/admin/materials', FileText, 'Study materials'],
  ['/admin/media', Image, 'Class media'],
]

export default function AdminShell({ children }) {
  const [open, setOpen] = useState(false)
  const { signOut, profile, user } = useAuth()
  const navigate = useNavigate()
  const logout = async () => { await signOut(); navigate('/login') }
  const name = profile?.full_name || user?.user_metadata?.fullName || 'Administrator'

  return <div className="min-h-screen bg-mist"><aside className={`fixed inset-y-0 left-0 z-40 w-72 border-r border-slate-200 bg-white px-5 py-6 transition-transform lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}><div className="flex items-center justify-between"><Logo /><button className="rounded-lg p-2 text-slate-500 lg:hidden" onClick={() => setOpen(false)} aria-label="Close administration navigation"><X size={20} /></button></div><div className="mt-8 rounded-2xl bg-ink p-4 text-white"><p className="text-xs font-bold uppercase tracking-wider text-cyan-300">Admin console</p><p className="mt-2 text-sm font-semibold">Manage NOVAPREP with confidence.</p></div><nav className="mt-8 space-y-1" aria-label="Administration navigation">{links.map(([to, Icon, label]) => <NavLink key={to} to={to} end={to === '/admin'} onClick={() => setOpen(false)} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${isActive ? 'bg-blue-50 text-royal' : 'text-slate-500 hover:bg-slate-50 hover:text-ink'}`}><Icon size={18} />{label}</NavLink>)}<div className="my-6 border-t border-slate-100" /><button type="button" onClick={() => { setOpen(false); navigate('/admin/settings') }} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-500 hover:bg-slate-50 hover:text-ink"><Settings size={18} />Settings</button></nav><div className="absolute inset-x-5 bottom-6"><button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-500 hover:bg-rose-50 hover:text-rose-600"><LogOut size={18} />Sign out</button></div></aside>{open && <button onClick={() => setOpen(false)} className="fixed inset-0 z-30 bg-ink/30 lg:hidden" aria-label="Close administration overlay" />}<div className="lg:pl-72"><header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur"><div className="flex h-20 items-center justify-between px-5 lg:px-10"><button className="rounded-lg p-2 text-slate-500 lg:hidden" onClick={() => setOpen(true)} aria-label="Open administration navigation"><Menu size={22} /></button><div className="hidden lg:block"><p className="text-sm text-slate-500">Administration</p><p className="font-semibold text-ink">{name}</p></div><div className="flex items-center gap-2 rounded-full bg-blue-50 px-3 py-2 text-xs font-bold text-royal"><BarChart3 size={15} /> Platform control</div></div></header><main className="mx-auto max-w-7xl px-5 py-8 lg:px-10 lg:py-10">{children}</main></div></div>
}
