import { Clock3, X } from 'lucide-react'
import { useState } from 'react'
import Button from '../common/Button'

const quickTimes = [20, 30, 50, 60]

function durationLimit(test) {
  if (test.mode !== 'Examination') return 600
  const match = String(test.duration || '').match(/\d+/)
  return Math.min(Number(match?.[0]) || 600, 600)
}

export default function SessionTimePicker({ test, onClose, onStart }) {
  const maxMinutes = durationLimit(test)
  const defaultMinutes = test.mode === 'Examination' ? Math.min(50, maxMinutes) : 50
  const [minutes, setMinutes] = useState(defaultMinutes)
  const [custom, setCustom] = useState('')
  const chosenMinutes = custom ? Number(custom) : minutes
  const isOfficial = test.mode === 'Examination'
  const availableQuickTimes = quickTimes.filter((time) => time <= maxMinutes)

  return <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4"><section role="dialog" aria-modal="true" aria-labelledby="session-time-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"><div className="flex items-start justify-between gap-4"><div><p className="text-sm font-semibold text-royal">Session setup</p><h2 id="session-time-title" className="mt-1 font-display text-2xl font-bold text-ink">Choose your completion time</h2><p className="mt-2 text-sm text-slate-500">{test.title} · {isOfficial ? `${maxMinutes} minutes is the official maximum.` : '50 minutes is the recommended single-course session.'}</p></div><button type="button" onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-ink" aria-label="Close session setup"><X size={19} /></button></div><div className="mt-6 grid grid-cols-2 gap-3">{availableQuickTimes.map((time) => <button type="button" key={time} onClick={() => { setMinutes(time); setCustom('') }} className={`rounded-xl border px-4 py-4 text-left transition ${!custom && minutes === time ? 'border-royal bg-blue-50 text-royal ring-2 ring-blue-100' : 'border-slate-200 text-slate-700 hover:border-blue-200 hover:bg-blue-50/50'}`}><span className="block text-lg font-bold">{time} min</span><span className="mt-1 block text-xs text-slate-500">{time === 50 && !isOfficial ? 'Recommended' : 'Timed session'}</span></button>)}</div><label className="mt-4 block text-sm font-semibold text-slate-700">Custom minutes<input type="number" min="1" max={maxMinutes} value={custom} onChange={(event) => setCustom(event.target.value)} placeholder={`Enter 1–${maxMinutes} minutes`} className="mt-2 min-h-11 w-full rounded-xl border border-slate-200 px-3.5 outline-none focus:border-royal focus:ring-4 focus:ring-blue-100" /></label>{isOfficial && <p className="mt-3 text-xs leading-5 text-slate-500">You can finish earlier by choosing a shorter duration. The official maximum cannot be exceeded.</p>}<div className="mt-6 flex justify-end gap-3"><Button type="button" variant="secondary" onClick={onClose}>Cancel</Button><Button type="button" disabled={!Number.isInteger(chosenMinutes) || chosenMinutes < 1 || chosenMinutes > maxMinutes} onClick={() => onStart(chosenMinutes)}><Clock3 size={16} /> Start {chosenMinutes || defaultMinutes}-minute session</Button></div></section></div>
}
