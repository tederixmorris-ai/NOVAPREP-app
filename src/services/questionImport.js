import { supabase } from '../lib/supabase'
import { parseQuestionsCsv } from '../utils/csv'

export async function validateQuestionCsv(text) { return parseQuestionsCsv(text) }

export async function importQuestions({ courseId, rows, createdBy, isPublished = false }) {
  if (!supabase) return { data: null, error: new Error('Supabase is not configured.') }
  const inserted = []
  for (const row of rows) {
    const { data: question, error: questionError } = await supabase.from('questions').insert({ course_id: courseId, prompt: row.question, created_by: createdBy, is_published: isPublished }).select('id').single()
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
