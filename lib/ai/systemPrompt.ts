import { buildUnifiedSystemPrompt, normalizeUserType } from './personalityConfig'
import type { UserType } from '@/types'

/**
 * Builds the system prompt for LifeGuide AI.
 * The system prompt incorporates the user type and complete contextual data block.
 */
export function buildSystemPrompt(
  userName: string,
  userType: UserType | string | null | undefined,
  aiContextStr?: string
): string {
  const resolvedType = normalizeUserType(userType)

  if (aiContextStr) {
    return buildUnifiedSystemPrompt(userName, resolvedType, aiContextStr, 'chat')
  }

  // Fallback fallback config logic
  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year:    'numeric',
    month:   'long',
    day:     'numeric',
  })
  
  const contextMock = `User Name: ${userName}\nRole: ${resolvedType}\nCurrent Date: ${todayFormatted}\nRoutines: None loaded.`
  return buildUnifiedSystemPrompt(userName, resolvedType, contextMock, 'chat')
}

