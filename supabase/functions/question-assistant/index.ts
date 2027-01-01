import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' }

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  try {
    const authHeader = request.headers.get('Authorization')
    if (!authHeader) throw new Error('Authentication required.')
    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: authHeader } } })
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Authentication required.')
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    if (profile?.role !== 'admin') throw new Error('Administrator access required.')

    const body = await request.json()
    if (body.mode === 'generate') {
      const count = Math.min(Math.max(Number(body.count) || 1, 1), 20)
      const difficulty = ['starter', 'intermediate', 'advanced'].includes(String(body.difficulty || '').toLowerCase()) ? String(body.difficulty).toLowerCase() : 'starter'
      const questionType = body.questionType === 'true_false' ? 'true_false' : 'multiple_choice'
      if (!body.topic) throw new Error('Topic is required.')

      const aiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${Deno.env.get('OPENAI_API_KEY')}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: Deno.env.get('OPENAI_MODEL') || 'gpt-4o-mini',
          temperature: 0.3,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: 'Use the NovaPrep Master Question-Generation Standard: write academically accurate, syllabus-aligned questions; use clear language; create four plausible, distinct distractors for multiple-choice questions; include the correct option label, a detailed explanation, topic, subtopic, difficulty, distractor type and source assumptions. Never claim an official exam source unless provided. Return only JSON with {"questions":[...]}. Never mark questions as published.' },
            { role: 'user', content: `Course: ${body.courseCode || 'Unknown'}\nTopic: ${body.topic}\nSubtopic: ${body.subtopic || 'General'}\nDifficulty: ${difficulty}\nQuestion type: ${questionType}\nCount: ${count}` },
          ],
        }),
      })
      if (!aiResponse.ok) throw new Error('AI question generation request failed.')
      const completion = await aiResponse.json()
      const content = completion.choices?.[0]?.message?.content?.trim()
      if (!content) throw new Error('AI returned an empty response.')
      let parsed
      try { parsed = JSON.parse(content) } catch { throw new Error('AI returned invalid question JSON.') }
      if (!Array.isArray(parsed.questions)) throw new Error('AI returned no questions.')
      const questions = parsed.questions.map((question) => ({
        prompt: String(question.prompt || '').trim(),
        options: ['A', 'B', 'C', 'D'].map((label) => String(question[`option_${label.toLowerCase()}`] || question.options?.[label === 'A' ? 0 : label === 'B' ? 1 : label === 'C' ? 2 : 3] || '').trim()),
        correctOption: String(question.correct_answer || question.correctOption || 'A').trim().toUpperCase(),
        explanation: String(question.explanation || '').trim(),
        topic: String(question.topic || body.topic).trim(),
        subtopic: String(question.subtopic || body.subtopic || '').trim(),
        difficulty,
        questionType,
        distractorType: String(question.distractor_type || '').trim(),
        source: String(question.source || 'AI generated').trim(),
      })).filter((question) => question.prompt && question.options.every(Boolean) && ['A', 'B', 'C', 'D'].includes(question.correctOption))
      return new Response(JSON.stringify({ questions }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const { prompt, options, correctOption } = body
    if (typeof prompt !== 'string' || !Array.isArray(options) || !['A', 'B', 'C', 'D'].includes(correctOption)) throw new Error('Question details are incomplete.')
    const aiResponse = await fetch('https://api.openai.com/v1/chat/completions', { method: 'POST', headers: { Authorization: `Bearer ${Deno.env.get('OPENAI_API_KEY')}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ model: Deno.env.get('OPENAI_MODEL') || 'gpt-4o-mini', temperature: 0.2, messages: [{ role: 'system', content: 'You are a university question-bank editor. Explain the correct answer accurately and pedagogically. Return plain text with: Correct answer, Reasoning, and Why the other options are not correct. Do not invent facts.' }, { role: 'user', content: `Question: ${prompt}\nOptions: A) ${options[0]}\nB) ${options[1]}\nC) ${options[2]}\nD) ${options[3]}\nCorrect option: ${correctOption}` }] }))
    if (!aiResponse.ok) throw new Error('AI explanation request failed.')
    const completion = await aiResponse.json()
    const explanation = completion.choices?.[0]?.message?.content?.trim()
    if (!explanation) throw new Error('AI returned an empty explanation.')
    return new Response(JSON.stringify({ explanation }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message || 'Unable to complete the AI request.' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
