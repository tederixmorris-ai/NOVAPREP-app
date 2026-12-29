import { Delete, Grip, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

function calculate(left, right, operation) {
  if (operation === '+') return left + right
  if (operation === '-') return left - right
  if (operation === '*') return left * right
  if (operation === '/') return right === 0 ? null : left / right
  return right
}

function format(value) {
  if (!Number.isFinite(value)) return 'Error'
  return String(Number(value.toPrecision(12)))
}

function formatExpression(value) { return value === 'Error' ? 'Error' : value }

export default function Calculator({ onClose }) {
  const [display, setDisplay] = useState('0')
  const [expression, setExpression] = useState('')
  const [stored, setStored] = useState(null)
  const [operation, setOperation] = useState(null)
  const [waiting, setWaiting] = useState(false)
  const [position, setPosition] = useState(null)
  const drag = useRef(null)

  useEffect(() => {
    const move = (event) => {
      if (!drag.current) return
      setPosition({ left: Math.max(8, event.clientX - drag.current.x), top: Math.max(8, event.clientY - drag.current.y) })
    }
    const stop = () => { drag.current = null }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', stop)
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', stop) }
  }, [])

  const startDrag = (event) => {
    const rect = event.currentTarget.closest('[data-calculator]')?.getBoundingClientRect()
    if (!rect) return
    drag.current = { x: event.clientX - rect.left, y: event.clientY - rect.top }
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }

  const inputDigit = (digit) => {
    setDisplay((value) => waiting || value === '0' || value === 'Error' ? digit : value + digit)
    setWaiting(false)
  }

  const inputDecimal = () => {
    setDisplay((value) => waiting || value === 'Error' ? '0.' : value.includes('.') ? value : `${value}.`)
    setWaiting(false)
  }

  const chooseOperation = (nextOperation) => {
    const current = Number(display)
    if (!Number.isFinite(current)) return
    if (stored !== null && operation && !waiting) {
      const result = calculate(stored, current, operation)
      if (result === null) { setDisplay('Error'); setExpression('Cannot divide by zero'); setStored(null); setOperation(null); setWaiting(true); return }
      const formatted = format(result)
      setDisplay(formatted); setStored(result); setExpression(`${formatted} ${nextOperation}`)
    } else {
      setStored(current); setExpression(`${format(current)} ${nextOperation}`)
    }
    setOperation(nextOperation); setWaiting(true)
  }

  const equals = () => {
    if (stored === null || !operation) return
    const current = Number(display); const result = calculate(stored, current, operation)
    if (result === null) { setDisplay('Error'); setExpression(`${format(stored)} ${operation} ${format(current)} = Error`) } else { setDisplay(format(result)); setExpression(`${format(stored)} ${operation} ${format(current)} = ${format(result)}`) }
    setStored(null); setOperation(null); setWaiting(true)
  }

  const applyUnary = (label, callback) => {
    const current = Number(display); const result = callback(current)
    if (!Number.isFinite(result)) { setDisplay('Error'); setExpression(`${label}(${display}) = Error`); setWaiting(true); return }
    const formatted = format(result); setDisplay(formatted); setExpression(`${label}(${display}) = ${formatted}`); setWaiting(true)
  }

  const clear = () => { setDisplay('0'); setExpression(''); setStored(null); setOperation(null); setWaiting(false) }
  const toggleSign = () => setDisplay((value) => value === '0' || value === 'Error' ? value : String(Number(value) * -1))
  const percent = () => setDisplay((value) => value === 'Error' ? value : format(Number(value) / 100))
  const backspace = () => setDisplay((value) => waiting || value === 'Error' ? '0' : value.length > 1 ? value.slice(0, -1) : '0')
  const buttons = [
    ['AC', clear, 'danger'], ['+/-', toggleSign, 'utility'], ['%', percent, 'utility'], ['/', () => chooseOperation('/'), 'operator'],
    ['sqrt', () => applyUnary('sqrt', Math.sqrt), 'scientific'], ['x2', () => applyUnary('x2', (value) => value ** 2), 'scientific'], ['1/x', () => applyUnary('1/x', (value) => 1 / value), 'scientific'], ['*', () => chooseOperation('*'), 'operator'],
    ['sin', () => applyUnary('sin', (value) => Math.sin(value * Math.PI / 180)), 'scientific'], ['cos', () => applyUnary('cos', (value) => Math.cos(value * Math.PI / 180)), 'scientific'], ['tan', () => applyUnary('tan', (value) => Math.tan(value * Math.PI / 180)), 'scientific'], ['-', () => chooseOperation('-'), 'operator'],
    ['log', () => applyUnary('log', Math.log10), ['scientific', 'col-span-2']], ['ln', () => applyUnary('ln', Math.log), 'scientific'], ['+', () => chooseOperation('+'), 'operator'],
    ['7', () => inputDigit('7'), 'number'], ['8', () => inputDigit('8'), 'number'], ['9', () => inputDigit('9'), 'number'], ['=', equals, 'equals'],
    ['4', () => inputDigit('4'), 'number'], ['5', () => inputDigit('5'), 'number'], ['6', () => inputDigit('6'), 'number'], ['.', inputDecimal, 'number'],
    ['1', () => inputDigit('1'), 'number'], ['2', () => inputDigit('2'), 'number'], ['3', () => inputDigit('3'), 'number'], ['0', () => inputDigit('0'), ['number', 'col-span-2']],
  ]
  const styles = { number: 'bg-slate-100 text-slate-900 hover:bg-slate-200', utility: 'bg-slate-200 text-slate-900 hover:bg-slate-300', operator: 'bg-blue-700 text-white hover:bg-blue-800', scientific: 'bg-cyan-100 text-cyan-950 hover:bg-cyan-200', danger: 'bg-rose-100 text-rose-700 hover:bg-rose-200', equals: 'bg-emerald-500 text-white hover:bg-emerald-600' }
  const calculatorStyle = position ? { left: position.left, top: position.top } : undefined

  return <section data-calculator aria-label="Scientific calculator" className={`fixed z-50 w-[min(94vw,370px)] rounded-2xl border border-slate-300 bg-white p-4 shadow-2xl ${position ? '' : 'bottom-4 right-4'}`} style={calculatorStyle}>
    <div onPointerDown={startDrag} className="mb-3 flex cursor-move items-center justify-between select-none" title="Drag calculator"><div className="flex items-center gap-2"><Grip size={17} className="text-slate-400" /><h2 className="font-display text-lg font-bold text-slate-900">Calculator</h2></div><button type="button" onPointerDown={(event) => event.stopPropagation()} onClick={onClose} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900" aria-label="Close calculator"><X size={18} /></button></div>
    <div className="mb-2 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-right"><p className="min-h-5 overflow-x-auto whitespace-nowrap text-xs font-medium text-slate-600" aria-live="polite">{formatExpression(expression) || 'Ready'}</p><div className="mt-1 flex items-center gap-2 text-2xl font-bold text-slate-950"><span className="min-w-0 flex-1 overflow-x-auto">{display}</span><button type="button" onClick={backspace} className="shrink-0 rounded-lg p-1 text-blue-700 hover:bg-blue-100" aria-label="Backspace"><Delete size={18} /></button></div></div>
    <p className="mb-2 text-[11px] text-slate-500">Angles: degrees · Drag the header to move</p>
    <div className="grid grid-cols-4 gap-2">{buttons.map(([label, action, style]) => { const styleNames = Array.isArray(style) ? style : [style]; return <button type="button" key={label} onClick={action} className={`${styleNames.map((name) => styles[name] || name).join(' ')} min-h-10 rounded-xl text-sm font-bold transition`}>{label}</button> })}</div>
  </section>
}
