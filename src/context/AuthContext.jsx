import { useEffect, useMemo, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { AuthContext } from './authContextStore'

function unavailable() { throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local.') }

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null); const [profile, setProfile] = useState(null); const [loading, setLoading] = useState(true); const [profileLoading, setProfileLoading] = useState(false)
  useEffect(() => { if (!supabase) { setLoading(false); return undefined }; let mounted = true; supabase.auth.getSession().then(({ data }) => { if (mounted) { setSession(data.session); setLoading(false) } }); const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => { setSession(nextSession); setLoading(false) }); return () => { mounted = false; listener.subscription.unsubscribe() } }, [])
  useEffect(() => { if (!supabase || !session?.user?.id) { setProfile(null); setProfileLoading(false); return }; setProfileLoading(true); supabase.from('profiles').select('*').eq('id', session.user.id).single().then(({ data }) => { setProfile(data); setProfileLoading(false) }) }, [session])
  const value = useMemo(() => ({ session, user: session?.user ?? null, profile, loading, profileLoading, isSupabaseConfigured,
    async signIn(username, password) { if (!supabase) return unavailable(); const { data: email, error: lookupError } = await supabase.rpc('resolve_login_email', { p_username: username }); if (lookupError) throw lookupError; if (!email) throw new Error('Name or username not found.'); const { data, error } = await supabase.auth.signInWithPassword({ email, password }); if (error) throw error; const { data: profile } = await supabase.from('profiles').select('role').eq('id', data.user.id).maybeSingle(); return { ...data, role: profile?.role || 'student' } },
    async signUp({ username, password, fullName, department, level }) { if (!supabase) return unavailable(); const normalizedUsername = username.trim().toLowerCase(); if (!/^[a-z0-9_.-]+$/.test(normalizedUsername)) throw new Error('Username can only contain letters, numbers, dots, hyphens and underscores.'); const internalEmail = `novaprep-${normalizedUsername}@novaprep.invalid`; const { data, error } = await supabase.auth.signUp({ email: internalEmail, password, options: { data: { fullName, username: normalizedUsername, studentId: normalizedUsername, department, level } } }); if (error) throw error; return data },
    async updatePassword(password) { if (!supabase) return unavailable(); const { error } = await supabase.auth.updateUser({ password }); if (error) throw error },
    async resetPassword(username) { if (!supabase) return unavailable(); const { data: email, error: lookupError } = await supabase.rpc('resolve_login_email', { p_username: username }); if (lookupError) throw lookupError; if (!email) throw new Error('Name or username not found.'); const redirectUrl = `${window.location.origin}/reset-password`; const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: redirectUrl }); if (error) throw error },
    async signOut() { if (!supabase) return unavailable(); const { error } = await supabase.auth.signOut(); if (error) throw error },
  }), [session, profile, loading, profileLoading])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
