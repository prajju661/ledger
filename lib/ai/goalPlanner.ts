/**
 * AI Goal Planner utility.
 * Builds role-aware prompts and parses Gemini's structured JSON response.
 * Uses the centralised generateText() helper — no direct SDK imports.
 */

import { generateText } from './gemini'
import { buildUnifiedSystemPrompt } from './personalityConfig'
import type { GoalPlan, UserType } from '@/types'

// ── Main export ───────────────────────────────────────────────────────────────

export async function generateGoalPlan(
  goalText: string,
  category: string,
  userType: UserType,
  contextStr?: string,
): Promise<GoalPlan> {
  const resolvedContext = contextStr || `Role: ${userType}\nRoutines: None loaded.`
  const systemPrompt = buildUnifiedSystemPrompt('there', userType, resolvedContext, 'goal')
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
