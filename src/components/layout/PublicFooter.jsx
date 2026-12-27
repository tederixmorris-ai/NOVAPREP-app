import { Instagram, Mail, Twitter } from 'lucide-react'
import Logo from '../common/Logo'

export default function PublicFooter() {
  return <footer className="bg-ink text-white">
    <div className="mx-auto flex max-w-7xl flex-col gap-10 px-5 py-12 lg:flex-row lg:items-center lg:justify-between lg:px-8">
      <div><Logo light /><p className="mt-4 max-w-xs text-sm leading-6 text-blue-100/70">A focused preparation space for students who want to show up ready.</p></div>
      <div className="flex items-center gap-4 text-blue-100/70"><Mail size={17} /><span className="text-sm">hello@novaprep.edu</span><Instagram size={17} /><Twitter size={17} /></div>
    </div>
    <div className="border-t border-white/10"><div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-5 text-xs text-blue-100/50 sm:flex-row sm:justify-between lg:px-8"><span>© 2026 NOVAPREP. Built for better preparation.</span><span>Demo content only · Not official examination material</span></div></div>
  </footer>
}
