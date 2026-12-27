import { ImagePlus, Trash2, Upload } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import AdminShell from '../../components/layout/AdminShell'
import Button from '../../components/common/Button'
import TextField from '../../components/forms/TextField'
import { deleteClassMedia, fetchClassMedia, uploadClassMedia } from '../../services/classMedia'

const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm']

export default function AdminMediaPage() {
  const inputRef = useRef(null)
  const [items, setItems] = useState([])
  const [title, setTitle] = useState('')
  const [file, setFile] = useState(null)
  const [status, setStatus] = useState({ error: '', success: '', loading: false })

  useEffect(() => { fetchClassMedia().then(({ data }) => setItems(data)) }, [])

  const chooseFile = (event) => {
    const selected = event.target.files?.[0]
    if (!selected) return
    if (!allowedTypes.includes(selected.type)) {
      setStatus({ error: 'Choose a JPG, PNG, WebP, MP4 or WebM file.', success: '', loading: false })
      return
    }
    if (selected.size > 100 * 1024 * 1024) {
      setStatus({ error: 'Media files must be smaller than 100 MB.', success: '', loading: false })
      return
    }
    setFile(selected)
    setStatus({ error: '', success: '', loading: false })
  }

  const upload = async (event) => {
    event.preventDefault()
    if (!file || !title.trim()) {
      setStatus({ error: 'Add a title and choose a photo or video.', success: '', loading: false })
      return
    }
    setStatus({ error: '', success: '', loading: true })
    try {
      const item = await uploadClassMedia({ file, title })
      setItems((current) => [item, ...current])
      setTitle('')
      setFile(null)
      if (inputRef.current) inputRef.current.value = ''
      setStatus({ error: '', success: 'Class media uploaded.', loading: false })
    } catch (error) {
      setStatus({ error: error.message || 'Unable to upload this file.', success: '', loading: false })
    }
  }

  const remove = async (item) => {
    if (!window.confirm(`Delete “${item.title}”?`)) return
    try {
      await deleteClassMedia(item)
      setItems((current) => current.filter((media) => media.id !== item.id))
    } catch (error) {
      setStatus({ error: error.message || 'Unable to delete this file.', success: '', loading: false })
    }
  }

  return <AdminShell>
    <div><p className="text-sm font-semibold text-royal">Class media</p><h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink">Add photos and videos from your class.</h1><p className="mt-2 text-slate-600">Upload files from your computer and publish them to the public gallery.</p></div>
    <form onSubmit={upload} className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="flex items-start gap-4"><div className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-royal"><ImagePlus size={20} /></div><div><h2 className="font-display text-lg font-bold text-ink">Upload class media</h2><p className="mt-1 text-sm text-slate-500">JPG, PNG, WebP, MP4 or WebM · Maximum 100 MB</p></div></div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2"><TextField id="media-title" label="Title" placeholder="Class photograph" required value={title} onChange={(event) => setTitle(event.target.value)} /><div><label className="mb-2 block text-sm font-semibold text-slate-700">Photo or video</label><input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" onChange={chooseFile} className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm" /></div></div>
      {file && <p className="mt-4 text-sm font-semibold text-slate-600">Selected: {file.name}</p>}
      {status.error && <p role="alert" className="mt-4 text-sm font-semibold text-rose-600">{status.error}</p>}
      {status.success && <p role="status" className="mt-4 text-sm font-semibold text-emerald-600">{status.success}</p>}
      <Button type="submit" className="mt-5" loading={status.loading}><Upload size={16} /> Upload media</Button>
    </form>
    <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{items.map((item) => <article key={item.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">{item.media_type === 'video' ? <video src={item.media_url} controls className="aspect-video w-full bg-ink object-cover" /> : <img src={item.media_url} alt={item.title} className="aspect-video w-full object-cover" />}<div className="flex items-center justify-between gap-3 p-4"><div><p className="text-sm font-semibold text-ink">{item.title}</p><p className="mt-1 text-xs text-slate-500">{item.media_type === 'video' ? 'Video' : 'Photo'}</p></div><button onClick={() => remove(item)} className="rounded-lg bg-rose-50 p-2 text-rose-600 hover:bg-rose-100" aria-label={`Delete ${item.title}`}><Trash2 size={17} /></button></div></article>)}</div>
  </AdminShell>
}
