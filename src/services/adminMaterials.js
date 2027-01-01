import { supabase } from '../lib/supabase'

export async function uploadStudyMaterial({ courseId, title, description, file, uploadedBy }) {
  if (!supabase) throw new Error('Supabase is not configured.')
  if (!courseId || !title?.trim() || !file) throw new Error('Course, title and file are required.')
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-')
  const path = `${courseId}/${Date.now()}-${safeName}`
  const { error: uploadError } = await supabase.storage.from('study-materials').upload(path, file, { cacheControl: '3600', upsert: false })
  if (uploadError) throw uploadError
  const { data: publicUrl } = supabase.storage.from('study-materials').getPublicUrl(path)
  const { data, error } = await supabase.from('study_materials').insert({
    course_id: courseId,
    title: title.trim(),
    description: description?.trim() || null,
    file_path: publicUrl.publicUrl,
    file_name: file.name,
    mime_type: file.type,
    uploaded_by: uploadedBy,
    is_published: true,
  }).select('id,title,description,file_path,file_name,mime_type,created_at,courses(code,title)').single()
  if (error) throw error
  return data
}

export async function fetchAdminStudyMaterials() {
  if (!supabase) return { data: [], error: null }
  const { data, error } = await supabase.from('study_materials').select('id,title,description,file_path,file_name,mime_type,is_published,created_at,courses(code,title)').order('created_at', { ascending: false })
  return { data: data || [], error }
}

export async function deleteStudyMaterial(item) {
  if (!supabase) throw new Error('Supabase is not configured.')
  const url = new URL(item.file_path)
  const marker = '/study-materials/'
  const pathIndex = url.pathname.indexOf(marker)
  if (pathIndex >= 0) {
    const path = decodeURIComponent(url.pathname.slice(pathIndex + marker.length))
    await supabase.storage.from('study-materials').remove([path])
  }
  const { error } = await supabase.from('study_materials').delete().eq('id', item.id)
  if (error) throw error
}
