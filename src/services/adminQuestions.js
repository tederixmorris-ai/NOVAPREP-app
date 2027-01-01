import { supabase } from '../lib/supabase'

function mapQuestion(row) {
  const options = ['A', 'B', 'C', 'D'].map((label) => row.question_options?.find((option) => option.option_label === label)?.option_text || '')
  return {
    id: row.id,
    courseId: row.course_id,
    course: row.courses?.code || 'Unassigned',
    question: row.prompt,
    difficulty: row.difficulty.charAt(0).toUpperCase() + row.difficulty.slice(1),
    status: row.is_published ? 'Published' : 'Draft',
    explanation: row.explanation || '',
    options,
    correctOption: row.question_answer_keys?.option_id ? row.question_options?.find((option) => option.id === row.question_answer_keys.option_id)?.option_label || 'A' : 'A',
    topic: row.topic || '',
    subtopic: row.subtopic || '',
    questionType: row.question_type || 'multiple_choice',
    distractorType: row.distractor_type || '',
    source: row.source || '',
    aiGenerated: row.ai_generated || false,
    verificationStatus: row.verification_status || (row.is_published ? 'published' : 'draft'),
    verifiedAt: row.verified_at || null,
  }
}

export async function fetchAdminQuestions() {
  if (!supabase) return { data: null, error: null, source: 'demo' }
  const { data, error } = await supabase.from('questions').select('id, course_id, prompt, difficulty, explanation, is_published, topic, subtopic, question_type, distractor_type, source, ai_generated, verification_status, verified_at, courses(code), question_options(id, option_label, option_text), question_answer_keys(option_id)').order('created_at', { ascending: false })
  if (error) return { data: [], error, source: 'supabase' }
  return { data: data.map(mapQuestion), error: null, source: 'supabase' }
}

export async function createQuestion({ courseId, prompt, difficulty, explanation, options, correctOption, createdBy, topic, subtopic, questionType, distractorType, source, aiGenerated = false }) {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { data: question, error: questionError } = await supabase.from('questions').insert({
    course_id: courseId,
    prompt,
    difficulty: difficulty.toLowerCase(),
    explanation: explanation || null,
    created_by: createdBy,
    is_published: false,
    verification_status: 'draft',
    topic: topic || null,
    subtopic: subtopic || null,
    question_type: questionType || 'multiple_choice',
    distractor_type: distractorType || null,
    source: source || null,
    ai_generated: aiGenerated,
  }).select('id').single()
  if (questionError) throw questionError
  const optionRows = ['A', 'B', 'C', 'D'].map((label, index) => ({ question_id: question.id, option_label: label, option_text: options[index] }))
  const { data: insertedOptions, error: optionsError } = await supabase.from('question_options').insert(optionRows).select('id, option_label')
  if (optionsError) throw optionsError
  const correct = insertedOptions.find((option) => option.option_label === correctOption.toUpperCase())
  const { error: answerError } = await supabase.from('question_answer_keys').insert({ question_id: question.id, option_id: correct.id })
  if (answerError) throw answerError
  return question.id
}

export async function updateQuestion({ id, courseId, prompt, difficulty, explanation, options, correctOption, topic, subtopic, questionType, distractorType, source }) {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { error: questionError } = await supabase.from('questions').update({
    course_id: courseId,
    prompt,
    difficulty: difficulty.toLowerCase(),
    explanation: explanation || null,
    topic: topic || null,
    subtopic: subtopic || null,
    question_type: questionType || 'multiple_choice',
    distractor_type: distractorType || null,
    source: source || null,
  }).eq('id', id)
  if (questionError) throw questionError

  const { data: existingOptions, error: optionsError } = await supabase.from('question_options').select('id, option_label').eq('question_id', id)
  if (optionsError) throw optionsError

  for (const label of ['A', 'B', 'C', 'D']) {
    const option = existingOptions.find((item) => item.option_label === label)
    const text = options[label.charAt(0) === 'A' ? 0 : label.charAt(0) === 'B' ? 1 : label.charAt(0) === 'C' ? 2 : 3]
    if (option) {
      const { error } = await supabase.from('question_options').update({ option_text: text }).eq('id', option.id)
      if (error) throw error
    } else {
      const { error } = await supabase.from('question_options').insert({ question_id: id, option_label: label, option_text: text })
      if (error) throw error
    }
  }

  const { data: updatedOptions, error: updatedOptionsError } = await supabase.from('question_options').select('id, option_label').eq('question_id', id)
  if (updatedOptionsError) throw updatedOptionsError
  const correct = updatedOptions.find((option) => option.option_label === correctOption.toUpperCase())
  if (!correct) throw new Error('Correct answer option was not found.')
  const { error: answerError } = await supabase.from('question_answer_keys').upsert({ question_id: id, option_id: correct.id }, { onConflict: 'question_id' })
  if (answerError) throw answerError
}

export async function deleteQuestion(id) {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { error } = await supabase.from('questions').delete().eq('id', id)
  if (error) throw error
}

export async function setQuestionReviewStatus(id, status, reviewerId) {
  if (!supabase) throw new Error('Supabase is not configured.')
  const normalized = status === 'published' ? 'approved' : status
  const update = {
    verification_status: normalized,
    verified_by: reviewerId || null,
    verified_at: normalized === 'draft' ? null : new Date().toISOString(),
  }
  if (status === 'published') update.is_published = true
  if (status === 'approved') update.is_published = false
  if (status === 'rejected') update.is_published = false
  if (status === 'draft') update.is_published = false
  const { error } = await supabase.from('questions').update(update).eq('id', id)
  if (error) throw error
}
