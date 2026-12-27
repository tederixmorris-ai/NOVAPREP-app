import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'

export default function AdminRoute({ children }) {
  const [access, setAccess] = useState({ checking: true, signedIn: false, isAdmin: false })

  useEffect(() => {
    let active = true
    if (!supabase) {
      setAccess({ checking: false, signedIn: false, isAdmin: false })
      return undefined
    }
    supabase.auth.getUser().then(({ data }) => {
      const userId = data.user?.id
      if (!userId) {
        if (active) setAccess({ checking: false, signedIn: false, isAdmin: false })
        return
      }
      supabase.from('profiles').select('role').eq('id', userId).maybeSingle().then(({ data: profile }) => {
        if (active) setAccess({ checking: false, signedIn: true, isAdmin: profile?.role === 'admin' })
      })
    })
    return () => { active = false }
  }, [])

  if (access.checking) return <div className="grid min-h-screen place-items-center bg-mist text-sm text-slate-500">Checking administrator access…</div>
  if (!access.signedIn) return <Navigate to="/login" replace />
  if (!access.isAdmin) return <Navigate to="/student" replace />
  return children
}

