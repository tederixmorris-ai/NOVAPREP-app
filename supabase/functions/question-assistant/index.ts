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

    const { prompt, options, correctOption } = await request.json()
    if (typeof prompt !== 'string' || !Array.isArray(options) || !['A', 'B', 'C', 'D'].includes(correctOption)) throw new Error('Question details are incomplete.')
    const aiResponse = await fetch('https://api.openai.com/v1/chat/completions', { method: 'POST', headers: { Authorization: `Bearer ${Deno.env.get('OPENAI_API_KEY')}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ model: Deno.env.get('OPENAI_MODEL') || 'gpt-4o-mini', temperature: 0.2, messages: [{ role: 'system', content: 'You are a university question-bank editor. Explain the correct answer accurately and pedagogically. Return plain text with: Correct answer, Reasoning, and Why the other options are not correct. Do not invent facts.' }, { role: 'user', content: `Question: ${prompt}\nOptions: A) ${options[0]}\nB) ${options[1]}\nC) ${options[2]}\nD) ${options[3]}\nCorrect option: ${correctOption}` }] }))
    if (!aiResponse.ok) throw new Error('AI explanation request failed.')
    const completion = await aiResponse.json()
    const explanation = completion.choices?.[0]?.message?.content?.trim()
    if (!explanation) throw new Error('AI returned an empty explanation.')
    return new Response(JSON.stringify({ explanation }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  } catch (error) { return new Response(JSON.stringify({ error: error.message || 'Unable to generate explanation.' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }) }
})
