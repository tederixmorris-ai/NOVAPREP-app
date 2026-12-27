import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'

export default function ProtectedRoute({ children }) { const { session, loading } = useAuth(); const location = useLocation(); if (loading) return <div className="grid min-h-screen place-items-center bg-mist text-sm text-slate-500">Loading your workspace…</div>; if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />; return children }

