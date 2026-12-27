import { Delete, X } from 'lucide-react'
import { useState } from 'react'

function calculate(left, right, operation) {
  if (operation === '+') return left + right
  if (operation === '-') return left - right
  if (operation === '×') return left * right
  if (operation === '÷') return right === 0 ? null : left / right
  return right
}

function format(value) {
  if (!Number.isFinite(value)) return 'Error'
  return String(Number(value.toPrecision(12)))
}

export default function Calculator({ onClose }) {
  const [display, setDisplay] = useState('0')
  const [stored, setStored] = useState(null)
  const [operation, setOperation] = useState(null)
  const [waiting, setWaiting] = useState(false)

  const inputDigit = (digit) => {
    setDisplay((value) => waiting || value === '0' ? digit : value + digit)
    setWaiting(false)
  }

  const inputDecimal = () => {
    setDisplay((value) => waiting ? '0.' : value.includes('.') ? value : `${value}.`)
    setWaiting(false)
  }

  const chooseOperation = (nextOperation) => {
    const current = Number(display)
    if (stored !== null && operation && !waiting) {
      const result = calculate(stored, current, operation)
      if (result === null) {
        setDisplay('Error')
        setStored(null)
        setOperation(null)
        setWaiting(true)
        return
      }
      setDisplay(format(result))
      setStored(result)
    } else {
      setStored(current)
    }
    setOperation(nextOperation)
    setWaiting(true)
  }

  const equals = () => {
    if (stored === null || !operation) return
    const result = calculate(stored, Number(display), operation)
    if (result === null) {
      setDisplay('Error')
    } else {
      setDisplay(format(result))
    }
    setStored(null)
    setOperation(null)
    setWaiting(true)
  }

  const clear = () => {
    setDisplay('0')
    setStored(null)
    setOperation(null)
    setWaiting(false)
  }

  const toggleSign = () => setDisplay((value) => value === '0' || value === 'Error' ? value : String(Number(value) * -1))
  const percent = () => setDisplay((value) => value === 'Error' ? value : format(Number(value) / 100))
  const backspace = () => setDisplay((value) => waiting || value === 'Error' ? '0' : value.length > 1 ? value.slice(0, -1) : '0')

  const buttons = [
    ['AC', clear, 'text-rose-600'], ['±', toggleSign, 'text-royal'], ['%', percent, 'text-royal'], ['÷', () => chooseOperation('÷'), 'bg-royal text-white'],
    ['7', () => inputDigit('7'), ''], ['8', () => inputDigit('8'), ''], ['9', () => inputDigit('9'), ''], ['×', () => chooseOperation('×'), 'bg-royal text-white'],
    ['4', () => inputDigit('4'), ''], ['5', () => inputDigit('5'), ''], ['6', () => inputDigit('6'), ''], ['-', () => chooseOperation('-'), 'bg-royal text-white'],
    ['1', () => inputDigit('1'), ''], ['2', () => inputDigit('2'), ''], ['3', () => inputDigit('3'), ''], ['+', () => chooseOperation('+'), 'bg-royal text-white'],
    ['0', () => inputDigit('0'), 'col-span-2'], ['.', inputDecimal, ''], ['=', equals, 'bg-cyan-300 text-ink'],
  ]

  return <section aria-label="Calculator" className="fixed bottom-4 right-4 z-50 w-[min(92vw,340px)] rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl">
    <div className="mb-3 flex items-center justify-between">
      <h2 className="font-display text-lg font-bold text-ink">Calculator</h2>
      <button onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-ink" aria-label="Close calculator"><X size={18} /></button>
    </div>
    <div className="mb-3 flex items-center gap-2 rounded-xl bg-ink px-4 py-3 text-right text-2xl font-bold text-white">
      <span className="min-w-0 flex-1 overflow-x-auto">{display}</span>
      <button onClick={backspace} className="shrink-0 rounded-lg p-1 text-blue-100 hover:bg-white/10" aria-label="Backspace"><Delete size={18} /></button>
    </div>
    <div className="grid grid-cols-4 gap-2">
      {buttons.map(([label, action, style]) => <button key={label} onClick={action} className={`${style} min-h-12 rounded-xl bg-slate-100 text-base font-bold text-ink hover:bg-slate-200 ${label === '0' ? 'col-span-2' : ''}`}>{label}</button>)}
    </div>
  </section>
}
