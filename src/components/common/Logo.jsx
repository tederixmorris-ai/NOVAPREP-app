import { GraduationCap } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Logo({ light = false }) {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5" aria-label="NOVAPREP home">
      <span className={`grid h-9 w-9 place-items-center rounded-xl ${light ? 'bg-white/10 text-cyan-300' : 'bg-ink text-cyan-300'}`}>
        <GraduationCap size={20} strokeWidth={2.2} />
      </span>
      <span className={`font-display text-lg font-bold tracking-tight ${light ? 'text-white' : 'text-ink'}`}>NOVA<span className={light ? 'text-cyan-300' : 'text-royal'}>PREP</span></span>
    </Link>
  )
}
