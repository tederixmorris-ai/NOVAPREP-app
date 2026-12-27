import { ArrowRight, LoaderCircle } from 'lucide-react'
import { Link } from 'react-router-dom'

const styles = {
  primary: 'bg-royal text-white shadow-lg shadow-blue-200 hover:bg-blue-700',
  secondary: 'border border-slate-200 bg-white text-ink hover:border-blue-200 hover:bg-blue-50',
  ghost: 'text-slate-600 hover:bg-slate-100 hover:text-ink',
  dark: 'bg-ink text-white hover:bg-slate-800',
}

export default function Button({ children, href, to, variant = 'primary', icon = false, loading = false, className = '', ...props }) {
  const classes = `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${styles[variant]} ${className}`
  const content = <>{loading && <LoaderCircle size={16} className="animate-spin" />}{children}{icon && !loading && <ArrowRight size={16} />}</>

  if (to) return <Link to={to} className={classes}>{content}</Link>
  if (href) return <a href={href} className={classes}>{content}</a>
  return <button className={classes} {...props}>{content}</button>
}
