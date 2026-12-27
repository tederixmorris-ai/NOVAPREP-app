import { ChevronDown, ChevronUp, Lightbulb, Sparkles } from 'lucide-react'
import { useState } from 'react'

export default function ConceptAssistant({ question }) {
  const [open, setOpen] = useState(false)

  return <div className="mt-3 rounded-xl border border-violet-100 bg-violet-50 p-3">
    <button onClick={() => setOpen((value) => !value)} className="flex w-full items-center justify-between gap-3 text-left text-sm font-bold text-violet-700">
      <span className="flex items-center gap-2"><Sparkles size={16} /> AI concept assistant</span>
      {open ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
    </button>
    {open && <div className="mt-3 border-t border-violet-100 pt-3">
      <p className="text-sm leading-6 text-slate-700">{question.explanation || 'Review the concept used in this question, then compare each option with the correct answer.'}</p>
      <div className="mt-3 flex gap-2 rounded-lg bg-white p-3 text-xs leading-5 text-slate-600"><Lightbulb size={16} className="shrink-0 text-amber-500" /><span>Study tip: explain the concept in your own words, then retry a similar question without looking at the answer.</span></div>
    </div>}
  </div>
}
