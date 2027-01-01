import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AuthAlert from '../../components/auth/AuthAlert'
import AuthLayout from '../../components/auth/AuthLayout'
import Button from '../../components/common/Button'
import TextField from '../../components/forms/TextField'
import { useAuth } from '../../context/useAuth'

export default function LoginPage() {
  const { signIn, isSupabaseConfigured } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ username: '', password: '' })
  const [status, setStatus] = useState({ error: '', loading: false })
  const from = location.state?.from || '/student'

  const submit = async (event) => {
    event.preventDefault()
    setStatus({ error: '', loading: true })
    try {
      const result = await signIn(form.username, form.password)
      navigate(result.role === 'admin' ? '/admin' : from, { replace: true })
    } catch (error) {
      setStatus({ error: error.message, loading: false })
    }
  }

  return <AuthLayout
    title="Welcome back"
    subtitle="Sign in to continue your preparation."
    footer={<span>New to NOVAPREP? <Link className="font-semibold text-royal hover:underline" to="/register">Create an account</Link></span>}
  >
    <div className="space-y-5">
      {!isSupabaseConfigured && <AuthAlert>Authentication is not connected yet. Add the Supabase values to your environment to enable sign in.</AuthAlert>}
      {status.error && <AuthAlert>{status.error}</AuthAlert>}
      <form onSubmit={submit} className="space-y-5">
        <TextField id="username" label="Name or username" type="text" autoComplete="username" placeholder="Your name or student ID" required value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value })} />
        <TextField id="password" label="Password" type="password" autoComplete="current-password" placeholder="Enter your password" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
        <div className="flex justify-end"><Link to="/reset-password" className="text-sm font-semibold text-royal hover:underline">Forgot password?</Link></div>
        <Button type="submit" className="w-full" loading={status.loading}>Sign in</Button>
      </form>
    </div>
  </AuthLayout>
}
