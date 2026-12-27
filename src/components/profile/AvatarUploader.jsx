import { Camera, Trash2, Upload } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { supabase } from '../../lib/supabase'

export default function AvatarUploader({ user, profile }) {
  const inputRef = useRef(null)
  const [preview, setPreview] = useState(profile?.avatar_url || user?.user_metadata?.avatarUrl || '')
  const [status, setStatus] = useState({ error: '', loading: false })

  useEffect(() => {
    setPreview(profile?.avatar_url || user?.user_metadata?.avatarUrl || '')
  }, [profile?.avatar_url, user?.user_metadata?.avatarUrl])

  const upload = async (event) => {
    const file = event.target.files?.[0]
    if (!file || !user || !supabase) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setStatus({ error: 'Choose a JPG, PNG or WebP image.', loading: false })
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setStatus({ error: 'Profile pictures must be smaller than 5 MB.', loading: false })
      return
    }

    setStatus({ error: '', loading: true })
    try {
      const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg'
      const path = `${user.id}/avatar.${extension}`
      const { error: uploadError } = await supabase.storage.from('avatars').upload(path, file, { upsert: true, contentType: file.type })
      if (uploadError) throw uploadError
      const { data } = supabase.storage.from('avatars').getPublicUrl(path)
      const avatarUrl = `${data.publicUrl}?v=${Date.now()}`
      const { error: profileError } = await supabase.from('profiles').update({ avatar_url: avatarUrl }).eq('id', user.id)
      if (profileError) throw profileError
      await supabase.auth.updateUser({ data: { avatarUrl } })
      setPreview(avatarUrl)
      setStatus({ error: '', loading: false })
    } catch (error) {
      setStatus({ error: error.message || 'Unable to upload your profile picture.', loading: false })
    }
  }

  const remove = async () => {
    if (!user || !supabase) return
    setStatus({ error: '', loading: true })
    try {
      await supabase.storage.from('avatars').remove([`${user.id}/avatar.jpg`, `${user.id}/avatar.jpeg`, `${user.id}/avatar.png`, `${user.id}/avatar.webp`])
      await supabase.from('profiles').update({ avatar_url: null }).eq('id', user.id)
      await supabase.auth.updateUser({ data: { avatarUrl: null } })
      setPreview('')
      setStatus({ error: '', loading: false })
    } catch (error) {
      setStatus({ error: error.message || 'Unable to remove your profile picture.', loading: false })
    }
  }

  return <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full bg-blue-50 ring-4 ring-blue-100">
        {preview ? <img src={preview} alt="Profile" className="h-full w-full object-cover" /> : <div className="grid h-full w-full place-items-center text-royal"><Camera size={30} /></div>}
      </div>
      <div className="min-w-0 flex-1">
        <h2 className="font-display text-lg font-bold text-ink">Profile picture</h2>
        <p className="mt-1 text-sm text-slate-500">Upload a JPG, PNG or WebP image up to 5 MB.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} className="hidden" />
          <button type="button" onClick={() => inputRef.current?.click()} disabled={status.loading} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-royal px-4 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60"><Upload size={16} /> {status.loading ? 'Uploading...' : 'Upload picture'}</button>
          {preview && <button type="button" onClick={remove} disabled={status.loading} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-rose-50 px-4 text-sm font-bold text-rose-600 hover:bg-rose-100 disabled:opacity-60"><Trash2 size={16} /> Remove</button>}
        </div>
        {status.error && <p role="alert" className="mt-3 text-sm font-semibold text-rose-600">{status.error}</p>}
      </div>
    </div>
  </section>
}
