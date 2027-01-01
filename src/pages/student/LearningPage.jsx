import { Bookmark, FileText, StickyNote, Layers3, AlertTriangle, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import StudentShell from '../../components/layout/StudentShell'
import Button from '../../components/common/Button'
import TextField from '../../components/forms/TextField'
import { useAuth } from '../../context/useAuth'
import { deleteNote, fetchBookmarks, fetchFlashcards, fetchNotes, fetchStudyMaterials, fetchWeakAreas, saveNote } from '../../services/learning'

const definitions = {
  '/student/bookmarks': { title: 'Bookmarks', subtitle: 'Your saved questions for focused review.', icon: Bookmark },
  '/student/notes': { title: 'Notes', subtitle: 'Personal notes linked to courses and questions.', icon: StickyNote },
  '/student/flashcards': { title: 'Flashcards', subtitle: 'Review active recall cards generated from your learning.', icon: Layers3 },
  '/student/materials': { title: 'Study materials', subtitle: 'Published course resources for offline review.', icon: FileText },
  '/student/weak-areas': { title: 'Weak areas', subtitle: 'Topics that need more practice based on real attempts.', icon: AlertTriangle },
}

export default function LearningPage() {
  const { user } = useAuth()
  const location = useLocation()
  const definition = definitions[location.pathname] || definitions['/student/bookmarks']
  const Icon = definition.icon
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [noteForm, setNoteForm] = useState({ title: '', body: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let mounted = true
    setLoading(true)
    const load = location.pathname === '/student/notes' ? fetchNotes(user?.id)
      : location.pathname === '/student/flashcards' ? fetchFlashcards(user?.id)
      : location.pathname === '/student/materials' ? fetchStudyMaterials()
      : location.pathname === '/student/weak-areas' ? fetchWeakAreas(user?.id)
      : fetchBookmarks(user?.id)
    Promise.resolve(load).then((result) => { if (mounted) setItems(result.data || []) }).finally(() => { if (mounted) setLoading(false) })
    return () => { mounted = false }
  }, [location.pathname, user?.id])

  const createNote = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      await saveNote({ title: noteForm.title, body: noteForm.body })
      setNoteForm({ title: '', body: '' })
      const result = await fetchNotes(user?.id)
      setItems(result.data || [])
    } catch (saveError) {
      setError(saveError.message || 'Unable to save this note.')
    } finally {
      setSaving(false)
    }
  }

  const removeNote = async (id) => {
    if (!window.confirm('Delete this note?')) return
    await deleteNote(id)
    const result = await fetchNotes(user?.id)
    setItems(result.data || [])
  }

  return <StudentShell>
    <div><p className="text-sm font-semibold text-royal">Student learning</p><h1 className="mt-2 flex items-center gap-3 font-display text-3xl font-bold text-ink"><Icon size={28} /> {definition.title}</h1><p className="mt-2 text-slate-600">{definition.subtitle}</p></div>
    {location.pathname === '/student/notes' && <form onSubmit={createNote} className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><h2 className="font-display text-lg font-bold text-ink">Create a note</h2><div className="mt-4 grid gap-4"><TextField id="note-title" label="Title" value={noteForm.title} onChange={(event) => setNoteForm({ ...noteForm, title: event.target.value })} /><label className="text-sm font-semibold text-slate-700">Note<textarea required rows="5" value={noteForm.body} onChange={(event) => setNoteForm({ ...noteForm, body: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-3 font-normal outline-none focus:border-royal focus:ring-4 focus:ring-blue-100" /></label>{error && <p role="alert" className="text-sm font-semibold text-rose-600">{error}</p>}<div className="flex justify-end"><Button type="submit" loading={saving}><Plus size={16} /> Save note</Button></div></div></form>}
    <div className="mt-8">
      {loading ? <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">Loading…</div> : items.length ? <div className="grid gap-4 md:grid-cols-2">
        {items.map((item) => location.pathname === '/student/notes' ? <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-start justify-between gap-3"><div><h2 className="font-semibold text-ink">{item.title || 'Untitled note'}</h2><p className="mt-1 text-xs text-slate-500">{item.courses?.code || 'Personal note'}</p></div><button type="button" onClick={() => removeNote(item.id)} className="text-xs font-bold text-rose-600">Delete</button></div><p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-600">{item.body}</p></article>
        : location.pathname === '/student/bookmarks' ? <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs font-bold uppercase text-royal">{item.questions?.courses?.code || 'Question'}</p><p className="mt-2 font-semibold text-ink">{item.questions?.prompt}</p><p className="mt-3 text-xs leading-5 text-slate-500">{item.questions?.explanation || 'No explanation yet.'}</p></article>
        : location.pathname === '/student/flashcards' ? <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs font-bold text-royal">Flashcard</p><p className="mt-3 font-semibold text-ink">{item.front}</p><p className="mt-3 rounded-xl bg-mist p-3 text-sm text-slate-600">{item.back}</p></article>
        : location.pathname === '/student/materials' ? <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs font-bold text-royal">{item.courses?.code || 'Study material'}</p><h2 className="mt-2 font-semibold text-ink">{item.title}</h2><p className="mt-2 text-sm text-slate-600">{item.description || 'Published course material.'}</p></article>
        : <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs font-bold text-royal">{item.questions?.courses?.code || 'Course'} · {item.questions?.topic || 'Uncategorised'}</p><p className="mt-2 font-semibold text-ink">{item.questions?.prompt}</p><p className="mt-3 text-sm text-slate-500">{item.correct_count} correct · {item.missed_count} missed</p></article>)}
      </div> : <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center"><Icon className="mx-auto text-slate-300" size={28} /><h2 className="mt-4 font-display text-lg font-bold text-ink">Nothing here yet</h2><p className="mt-2 text-sm text-slate-500">Real activity will appear here as you use NovaPrep.</p></div>}
    </div>
  </StudentShell>
}
