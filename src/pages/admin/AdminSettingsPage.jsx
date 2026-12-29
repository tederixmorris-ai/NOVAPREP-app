import { useState } from 'react'
import { CheckCircle2, LockKeyhole, Save, Settings2, UserRound } from 'lucide-react'
import AdminShell from '../../components/layout/AdminShell'
import Button from '../../components/common/Button'
import TextField from '../../components/forms/TextField'
import AuthAlert from '../../components/auth/AuthAlert'
import { useAuth } from '../../context/useAuth'
import { supabase } from '../../lib/supabase'

export default function AdminSettingsPage() {
  const { user, profile, updatePassword, isSupabaseConfigured } = useAuth()
  const [name, setName] = useState(profile?.full_name || user?.user_metadata?.fullName || '')
  const [password, setPassword] = useState('')
  const [status, setStatus] = useState({ error: '', success: '', loading: false })
  const saveProfile = async (event) => {
    event.preventDefault(); setStatus({ error: '', success: '', loading: true })
    try { if (!supabase || !user) throw new Error('Supabase is not configured. Profile changes are unavailable.'); const { error } = await supabase.from('profiles').update({ full_name: name.trim() }).eq('id', user.id).eq('role', 'admin'); if (error) throw error; setStatus({ error: '', success: 'Administrator profile saved.', loading: false }) } catch (error) { setStatus({ error: error.message, success: '', loading: false }) }
  }
  const savePassword = async (event) => {
    event.preventDefault(); setStatus({ error: '', success: '', loading: true })
    try { if (password.length < 8) throw new Error('Password must be at least 8 characters.'); await updatePassword(password); setPassword(''); setStatus({ error: '', success: 'Password updated successfully.', loading: false }) } catch (error) { setStatus({ error: error.message, success: '', loading: false }) }
  }
  return <AdminShell><div><p className="text-sm font-semibold text-royal">Administration settings</p><h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">Account settings</h1><p className="mt-2 text-slate-600">Manage the administrator profile and account security.</p></div>{!isSupabaseConfigured && <div className="mt-6"><AuthAlert>Settings changes are available after Supabase is configured.</AuthAlert></div>}{status.error && <div className="mt-6"><AuthAlert>{status.error}</AuthAlert></div>}{status.success && <div className="mt-6"><AuthAlert tone="success"><span className="inline-flex items-center gap-2"><CheckCircle2 size={16} />{status.success}</span></AuthAlert></div>}<div className="mt-8 grid gap-6 lg:grid-cols-[1fr_.8fr]"><form onSubmit={saveProfile} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-royal"><UserRound size={19} /></div><div><h2 className="font-display text-lg font-bold text-ink">Administrator profile</h2><p className="text-xs text-slate-500">Only the account name can be changed here.</p></div></div><div className="mt-6 space-y-5"><TextField id="admin-name" label="Full name" value={name} onChange={(event) => setName(event.target.value)} required /><TextField id="admin-username" label="Username" value={user?.user_metadata?.username || 'tederix'} disabled hint="The administrator username is fixed for this account." /><Button type="submit" loading={status.loading}><Save size={16} /> Save profile</Button></div></form><form onSubmit={savePassword} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-50 text-cyan-700"><LockKeyhole size={19} /></div><div><h2 className="font-display text-lg font-bold text-ink">Account security</h2><p className="text-xs text-slate-500">Use a strong, unique password.</p></div></div><div className="mt-6 space-y-5"><TextField id="admin-new-password" label="New password" type="password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" required /><Button type="submit" variant="secondary" loading={status.loading}>Update password</Button></div></form></div><div className="mt-6 flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-5 text-sm text-blue-900"><Settings2 size={18} className="mt-0.5 shrink-0" /><p>Platform-wide course, question, examination and student controls remain available from the administration navigation.</p></div></AdminShell>
}
