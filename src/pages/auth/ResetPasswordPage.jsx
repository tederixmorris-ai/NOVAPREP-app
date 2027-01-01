import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthAlert from '../../components/auth/AuthAlert'
import AuthLayout from '../../components/auth/AuthLayout'
import Button from '../../components/common/Button'
import TextField from '../../components/forms/TextField'
import { useAuth } from '../../context/useAuth'

export default function ResetPasswordPage() {
  const { resetPassword, updatePassword, session } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [status, setStatus] = useState({ error: '', success: '', loading: false })

  useEffect(() => {
    if (session && window.location.hash.includes('type=recovery')) setStatus((current) => ({ ...current, success: 'Recovery verified. Enter a new password.' }))
  }, [session])

  const requestReset = async (event) => {
    event.preventDefault()
    setStatus({ error: '', success: '', loading: true })
    try {
      await resetPassword(username.trim())
      setStatus({ error: '', success: 'Password reset instructions have been sent for that account.', loading: false })
    } catch (error) {
      setStatus({ error: error.message, success: '', loading: false })
    }
  }

  const savePassword = async (event) => {
    event.preventDefault()
    setStatus({ error: '', success: '', loading: true })
    try {
      await updatePassword(password)
      setStatus({ error: '', success: 'Password updated. Redirecting…', loading: false })
      window.setTimeout(() => navigate('/student', { replace: true }), 800)
    } catch (error) {
      setStatus({ error: error.message, success: '', loading: false })
    }
  }

  return <AuthLayout title={session ? 'Set a new password' : 'Reset your password'} subtitle={session ? 'Choose a strong password for your account.' : 'Enter the name or username associated with NOVAPREP.'} footer={<Link className="font-semibold text-royal hover:underline" to="/login">Back to sign in</Link>}>
    <div className="space-y-5">
      {status.error && <AuthAlert>{status.error}</AuthAlert>}
      {status.success && <AuthAlert tone="success">{status.success}</AuthAlert>}
      {session ? <form onSubmit={savePassword} className="space-y-5"><TextField id="new-password" label="New password" type="password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} /><Button type="submit" className="w-full" loading={status.loading}>Update password</Button></form> : <form onSubmit={requestReset} className="space-y-5"><TextField id="reset-username" label="Name or username" autoComplete="username" required value={username} onChange={(event) => setUsername(event.target.value)} /><Button type="submit" className="w-full" loading={status.loading}>Send reset link</Button></form>}
    </div>
  </AuthLayout>
}
