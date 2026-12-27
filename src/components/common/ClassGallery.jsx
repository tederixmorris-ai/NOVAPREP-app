import { useEffect, useState } from 'react'
import { fetchClassMedia } from '../../services/classMedia'

export default function ClassGallery() {
  const [items, setItems] = useState([])

  useEffect(() => { fetchClassMedia().then(({ data }) => setItems(data)) }, [])
  if (!items.length) return null

  return <section id="class-gallery" className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
    <div className="max-w-2xl"><p className="text-sm font-semibold text-royal">Inside our class</p><h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">Photos and videos from NOVAPREP.</h2><p className="mt-4 text-slate-600">A glimpse of our learning moments, class activities and shared progress.</p></div>
    <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{items.map((item) => <article key={item.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">{item.media_type === 'video' ? <video src={item.media_url} controls preload="metadata" className="aspect-video w-full bg-ink object-cover" /> : <img src={item.media_url} alt={item.title} loading="lazy" className="aspect-video w-full object-cover" />}<div className="p-4"><p className="text-sm font-semibold text-ink">{item.title}</p></div></article>)}</div>
  </section>
}
