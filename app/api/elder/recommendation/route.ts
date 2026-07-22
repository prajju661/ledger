import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateText } from '@/lib/ai/gemini'
import { subDays } from 'date-fns'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ data: null, error: 'Unauthorized.' }, { status: 401 })
    }

    const sevenDaysAgo = subDays(new Date(), 7).toISOString().split('T')[0]

    // Fetch medications, recent vitals, and emergency profile details in parallel
    const [medsRes, metricsRes, profileRes] = await Promise.all([
      supabase.from('elder_medications').select('*').eq('user_id', user.id).eq('status', 'active'),
      supabase.from('health_metrics').select('*').eq('user_id', user.id).gte('date', sevenDaysAgo),
      supabase.from('profiles').select('blood_group, doctor_name, doctor_phone, medical_notes').eq('id', user.id).maybeSingle()
    ])

    const medications = medsRes.data || []
    const vitals = metricsRes.data || []
    const profile = profileRes.data || null

    let recommendation = 'Remember to stay hydrated today and take a short walk after breakfast.'
    try {
      const systemPrompt = `You are a supportive, friendly AI Health Companion for an elder user.
Your task is to generate exactly ONE short daily wellness recommendation (maximum 1 sentence, no quotes, no markdown).
Base it on their current active medications, recent vitals, and medical notes if available.
CRITICAL: Do NOT provide any medical diagnosis or treatment advice. Keep recommendations strictly limited to general wellness (e.g. hydration, walks, light stretching, sleep consistency, checking evening pills). Make it sound positive, clear, and highly encouraging.`

      const vitalsText = vitals.map(v => `${v.metric_type}: ${v.value} (${v.date})`).join(', ') || 'None logged recently'
      const medsText = medications.map(m => `${m.name} (${m.dosage} @ ${m.reminder_time})`).join(', ') || 'None scheduled'
      
      const userMessage = `Elder User Context:
      - Active Medications: ${medsText}
      - Vitals/Metrics logged last 7 days: ${vitalsText}
      - Emergency Notes / Medical particulars: ${profile?.medical_notes || 'None configured'}
      - Blood Group: ${profile?.blood_group || 'Unknown'}`

      const response = await generateText(systemPrompt, userMessage)
      if (response && response.trim().length > 0) {
        recommendation = response.trim().replace(/^"(.*)"$/, '$1') // Strip outer quotes
      }
    } catch (err) {
      console.error('Failed to generate elder recommendation tip from Gemini:', err)
    }

    return NextResponse.json({
      data: { tip: recommendation },
      error: null
    })
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Internal server error.'
    return NextResponse.json({ data: null, error: errorMsg }, { status: 500 })
  }
}
