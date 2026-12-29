import { GraduationCap } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Logo({ light = false, large = false }) {
  return (
    <Link to="/" className={`inline-flex items-center ${large ? 'gap-3' : 'gap-2.5'}`} aria-label="NOVAPREP home">
      <span className={`grid place-items-center rounded-xl ${large ? 'h-11 w-11 rounded-2xl' : 'h-9 w-9'} ${light ? 'bg-white/10 text-cyan-300' : 'bg-ink text-cyan-300'}`}>
        <GraduationCap size={large ? 25 : 20} strokeWidth={2.2} />
      </span>
      <span className={`font-display font-bold tracking-tight ${large ? 'text-2xl' : 'text-lg'} ${light ? 'text-white' : 'text-ink'}`}>NOVA<span className={light ? 'text-cyan-300' : 'text-royal'}>PREP</span></span>
    </Link>
  )
}
