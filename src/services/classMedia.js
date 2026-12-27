import { supabase } from '../lib/supabase'

export async function fetchClassMedia() {
  if (!supabase) return { data: [], error: null, source: 'demo' }
  const { data, error } = await supabase.from('class_media').select('id, title, media_type, media_url, storage_path, created_at').order('created_at', { ascending: false })
  if (error) return { data: [], error, source: 'demo' }
  return { data: data || [], error: null, source: 'supabase' }
}

export async function uploadClassMedia({ file, title }) {
  if (!supabase) throw new Error('Supabase is not configured.')
  const mediaType = file.type.startsWith('video/') ? 'video' : 'image'
  const extension = file.name.split('.').pop()?.toLowerCase() || (mediaType === 'video' ? 'mp4' : 'jpg')
  const storagePath = `${Date.now()}-${crypto.randomUUID()}.${extension}`
  const { error: uploadError } = await supabase.storage.from('class-media').upload(storagePath, file, { contentType: file.type, upsert: false })
  if (uploadError) throw uploadError

  const { data } = supabase.storage.from('class-media').getPublicUrl(storagePath)
  const { data: row, error: insertError } = await supabase.from('class_media').insert({ title: title.trim(), media_type: mediaType, media_url: data.publicUrl, storage_path: storagePath }).select().single()
  if (insertError) {
    await supabase.storage.from('class-media').remove([storagePath])
    throw insertError
  }
  return row
}

export async function deleteClassMedia(item) {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { error: storageError } = await supabase.storage.from('class-media').remove([item.storage_path])
  if (storageError) throw storageError
  const { error } = await supabase.from('class_media').delete().eq('id', item.id)
  if (error) throw error
}
