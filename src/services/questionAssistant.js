import { supabase } from '../lib/supabase'

export async function generateQuestionExplanation({ prompt, options, correctOption }) {
  if (!supabase) throw new Error('Supabase is not configured. AI assistance is unavailable.')
  const { data, error } = await supabase.functions.invoke('question-assistant', { body: { prompt, options, correctOption } })
  if (error) throw error
  if (!data?.explanation) throw new Error('The AI assistant did not return an explanation.')
  return data.explanation
}

export async function generateQuestions({ courseCode, topic, subtopic, difficulty, count, questionType }) {
  if (!supabase) throw new Error('Supabase is not configured. AI assistance is unavailable.')
  const { data, error } = await supabase.functions.invoke('question-assistant', {
    body: {
      mode: 'generate',
      courseCode,
      topic,
      subtopic,
      difficulty,
      count,
      questionType,
    },
  })
  if (error) throw error
  if (!Array.isArray(data?.questions)) throw new Error('The AI assistant did not return a question list.')
  return data.questions
}
