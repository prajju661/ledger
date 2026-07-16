/**
 * AI Goal Planner utility.
 * Builds role-aware prompts and parses Gemini's structured JSON response.
 * Uses the centralised generateText() helper — no direct SDK imports.
 */

import { generateText } from './gemini'
import type { GoalPlan, UserType } from '@/types'

// ── Role-specific tone instructions ──────────────────────────────────────────

const ROLE_TONE: Record<UserType, string> = {
  child:        'Use simple, fun, and encouraging language suitable for a child or student.',
  professional: 'Use concise, productivity-focused, and professional language.',
  homemaker:    'Use warm, supportive, and organised language focused on household and family.',
  elder:        'Use calm, warm, and easy-to-follow language focused on health and wellness.',
}

// ── System prompt ─────────────────────────────────────────────────────────────

function buildSystemPrompt(userType: UserType): string {
  return `You are an expert personal goal planner AI embedded in LifeLedger AI.
Your task is to break a user's goal into a clear, structured, and achievable plan.
${ROLE_TONE[userType]}

You MUST respond with ONLY valid JSON (no markdown fences, no extra text) in this exact shape:
{
  "summary": "2-3 sentence encouraging overview of the goal and how to achieve it",
  "dailySteps": ["step 1", "step 2", "step 3", "step 4", "step 5"],
  "weeklyMilestones": ["Week 1: ...", "Week 2: ...", "Week 3: ...", "Week 4: ..."],
  "suggestedRoutines": [
    { "title": "routine title", "frequency": "daily", "notes": "optional short note" }
  ]
}

Rules:
- dailySteps: 4–6 concrete, actionable steps
- weeklyMilestones: exactly 4 weekly milestones
- suggestedRoutines: 1–3 routines, frequency must be "daily" or "weekly"
- Keep all text concise — no bullet symbols inside strings`
}

// ── Main export ───────────────────────────────────────────────────────────────

export async function generateGoalPlan(
  goalText: string,
  category: string,
  userType: UserType,
): Promise<GoalPlan> {
  const systemPrompt = buildSystemPrompt(userType)
  const userMessage  = `Goal: ${goalText.trim()}${category ? `\nCategory: ${category}` : ''}`

  const raw = await generateText(systemPrompt, userMessage)

  // Strip accidental markdown fences if the model wraps the JSON
  const cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim()

  let parsed: unknown
  try {
    parsed = JSON.parse(cleaned)
  } catch {
    throw new Error('AI returned an unreadable response. Please try again.')
  }

  // Runtime validation — ensure the required fields exist
  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    !('summary'            in parsed) ||
    !('dailySteps'         in parsed) ||
    !('weeklyMilestones'   in parsed) ||
    !('suggestedRoutines'  in parsed)
  ) {
    throw new Error('AI response was incomplete. Please try again.')
  }

  return parsed as GoalPlan
}
