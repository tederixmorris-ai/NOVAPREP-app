import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const dark = theme === 'dark'

  return <button
    type="button"
    onClick={toggleTheme}
    title={dark ? 'Switch to light theme' : 'Switch to dark theme'}
    aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
    className="fixed bottom-20 right-4 z-50 grid h-12 w-12 place-items-center rounded-full border border-slate-200 bg-white text-ink shadow-lg transition hover:-translate-y-0.5 hover:bg-slate-50"
  >
    {dark ? <Sun size={20} /> : <Moon size={20} />}
  </button>
}
