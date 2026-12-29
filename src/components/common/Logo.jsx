import { Link } from 'react-router-dom'

export default function Logo({ light = false, large = false }) {
  return (
    <Link to="/" className={`inline-flex items-center ${large ? 'gap-3' : 'gap-2.5'}`} aria-label="NOVAPREP home">
      <span className={`grid place-items-center rounded-xl ${large ? 'h-11 w-11 rounded-2xl' : 'h-9 w-9'} ${light ? 'bg-white/10 text-cyan-300' : 'bg-ink text-cyan-300'}`}>
        <span className="flex flex-col items-center justify-center leading-none"><span className={`font-display font-black ${large ? 'text-2xl' : 'text-xl'}`}>N</span><span className={`mt-0.5 font-sans font-bold tracking-[0.16em] ${large ? 'text-[5px]' : 'text-[4px]'}`}>CAMPUS</span></span>
      </span>
      <span className={`font-display font-bold tracking-tight ${large ? 'text-2xl' : 'text-lg'} ${light ? 'text-white' : 'text-ink'}`}>NOVA<span className={light ? 'text-cyan-300' : 'text-royal'}>PREP</span></span>
    </Link>
  )
}
