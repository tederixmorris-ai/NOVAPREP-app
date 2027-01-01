import { supabase } from '../lib/supabase'
import { parseQuestionsCsv } from '../utils/csv'

export async function validateQuestionCsv(text) { return parseQuestionsCsv(text) }

export async function importQuestions({ courseId, rows, createdBy }) {
  if (!supabase) return { data: null, error: new Error('Supabase is not configured.') }
  const inserted = []
  for (const row of rows) {
    const { data: fingerprint, error: fingerprintError } = await supabase.rpc('generate_question_fingerprint', {
      p_course_id: courseId,
      p_prompt: row.question,
      p_option_a: row.option_a,
      p_option_b: row.option_b,
      p_option_c: row.option_c,
      p_option_d: row.option_d,
    })
    if (fingerprintError) return { data: inserted, error: fingerprintError }
    const { data: existing } = await supabase.from('questions').select('id').eq('course_id', courseId).eq('import_fingerprint', fingerprint).maybeSingle()
    if (existing) return { data: inserted, error: new Error(`Duplicate question already exists: ${row.question.slice(0, 80)}`) }

    const { data: question, error: questionError } = await supabase.from('questions').insert({
      course_id: courseId,
      prompt: row.question,
      created_by: createdBy,
      is_published: false,
      verification_status: 'draft',
      topic: row.topic || null,
      subtopic: row.subtopic || null,
      difficulty: ['starter', 'intermediate', 'advanced'].includes(String(row.difficulty || '').toLowerCase()) ? String(row.difficulty).toLowerCase() : 'starter',
      question_type: row.question_type || 'multiple_choice',
      distractor_type: row.distractor_type || null,
      explanation: row.explanation || null,
      source: row.source || 'CSV import',
      ai_generated: false,
      import_fingerprint: fingerprint,
    }).select('id').single()
    if (questionError) return { data: inserted, error: questionError }
    const options = ['A', 'B', 'C', 'D'].map((label) => ({ question_id: question.id, option_label: label, option_text: row[`option_${label.toLowerCase()}`] }))
    const { data: optionRows, error: optionsError } = await supabase.from('question_options').insert(options).select('id, option_label')
    if (optionsError) return { data: inserted, error: optionsError }
    const correct = optionRows.find((option) => option.option_label === row.correct_answer.toUpperCase())
    const { error: answerError } = await supabase.from('question_answer_keys').insert({ question_id: question.id, option_id: correct.id })
    if (answerError) return { data: inserted, error: answerError }
    inserted.push(question.id)
  }
  return { data: inserted, error: null }
}
