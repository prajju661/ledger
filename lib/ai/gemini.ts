/**
 * Gemini AI service layer — @google/genai v2.10+
 * All Gemini SDK calls are centralised here.
 * No other file should import from @google/genai directly.
 *
 * MIGRATION (v2.10+):
 * - Uses ai.chats.create() + chat.sendMessage() instead of manual Content[]
 * - The SDK preserves thought_signature automatically in each turn
 * - No manually reconstructed functionCall Content objects
 */

import {
  GoogleGenAI,
  FunctionCallingConfigMode,
  Type,
  type Part,
  type Content,
  type FunctionDeclaration,
  type Tool,
} from '@google/genai'

// ── Constants ──────────────────────────────────────────────────────────────────

export const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash'
export const MAX_TOKENS   = 500
export const TEMPERATURE  = 0.7

/**
 * Fallback model chain — tried in order when the primary model returns
 * 429 (quota) or 503 (overloaded). All are free-tier eligible.
 */
const FALLBACK_MODELS = [
  GEMINI_MODEL,
  'gemini-2.5-flash',
  'gemini-flash-latest',
  'gemini-flash-lite-latest',
  'gemini-2.5-flash-lite',
  'gemini-2.0-flash',
]

// ── Client ─────────────────────────────────────────────────────────────────────

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! })

// ── Types ──────────────────────────────────────────────────────────────────────

/** Mirrors the message shape used in the rest of the codebase. */
export interface ChatMessage {
  role:    'user' | 'assistant' | 'system'
  content: string
}

/** Result returned by the first chat call. */
export interface GeminiChatResult {
  reply:     string
  toolName:  string | null
  toolArgs:  Record<string, unknown> | null
}

/** Result after a tool has been executed and a follow-up reply produced. */
export interface GeminiToolResult {
  reply: string
}

// ── Helpers ────────────────────────────────────────────────────────────────────

/** Returns true for transient errors worth retrying on another model. */
function isRetryable(err: unknown): boolean {
  if (!(err instanceof Error)) return false
  const msg = err.message
  return (
    msg.includes('429') ||
    msg.includes('503') ||
    msg.toLowerCase().includes('quota') ||
    msg.toLowerCase().includes('resource_exhausted') ||
    msg.toLowerCase().includes('unavailable') ||
    msg.toLowerCase().includes('high demand')
  )
}

/** Deduplicate the fallback list while preserving order. */
function modelChain(): string[] {
  return [...new Set(FALLBACK_MODELS)]
}

/** Convert ChatMessage history to Gemini Content array (excludes system). */
function toGeminiHistory(history: ChatMessage[]): Content[] {
  return history
    .filter((m) => m.role !== 'system')
    .map((m) => ({
      role:  m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }] as Part[],
    }))
}

// ── Tool definitions ──────────────────────────────────────────────────────────

/**
 * Convert the shared tool list (OpenAI format) into Gemini FunctionDeclarations.
 */
export function buildGeminiTools(
  openaiTools: Array<{
    type: 'function'
    function: {
      name:        string
      description: string
      parameters:  Record<string, unknown>
    }
  }>
): Tool[] {
  const declarations: FunctionDeclaration[] = openaiTools.map((t) => ({
    name:        t.function.name,
    description: t.function.description,
    parameters:  t.function.parameters as FunctionDeclaration['parameters'],
  }))

  return [{ functionDeclarations: declarations }]
}

// ── First call: generate with tool support ─────────────────────────────────────

/**
 * Send a message to Gemini with tools available.
 * Uses the official chat session API so thought_signature is preserved
 * automatically by the SDK — no manual Content reconstruction needed.
 */
export async function generateWithTools(
  systemPrompt: string,
  history:      ChatMessage[],
  userMessage:  string,
  geminiTools:  Tool[],
): Promise<GeminiChatResult> {
  let lastError: unknown

  for (const modelName of modelChain()) {
    try {
      const chat = ai.chats.create({
        model: modelName,
        config: {
          systemInstruction: systemPrompt,
          tools:             geminiTools,
          toolConfig: {
            functionCallingConfig: {
              mode: FunctionCallingConfigMode.AUTO,
            },
          },
          maxOutputTokens: MAX_TOKENS,
          temperature:     TEMPERATURE,
        },
        history: toGeminiHistory(history),
      })

      const result    = await chat.sendMessage({ message: userMessage })
      const candidate = result.candidates?.[0]
      if (!candidate) throw new Error('Gemini returned no candidates.')

      // Check all parts for a function call
      for (const part of candidate.content?.parts ?? []) {
        if (part.functionCall) {
          return {
            reply:    '',
            toolName: part.functionCall.name  ?? null,
            toolArgs: (part.functionCall.args ?? {}) as Record<string, unknown>,
          }
        }
      }

      // No function call — plain text response
      return { reply: result.text ?? '', toolName: null, toolArgs: null }
    } catch (err) {
      lastError = err
      if (!isRetryable(err)) throw err
    }
  }

  throw lastError
}

// ── Second call: generate after tool execution ─────────────────────────────────

/**
 * Send a follow-up request to Gemini after a tool has been executed.
 *
 * KEY CHANGE (v2.10+ migration):
 * We replay the original user message through the same chat session so the
 * SDK builds the functionCall turn internally and preserves thought_signature.
 * Then we send the functionResponse. The SDK never requires us to manually
 * reconstruct the functionCall Content object.
 */
export async function generateWithToolResult(
  systemPrompt: string,
  history:      ChatMessage[],
  userMessage:  string,
  toolName:     string,
  toolResult:   unknown,
): Promise<GeminiToolResult> {
  let lastError: unknown

  for (const modelName of modelChain()) {
    try {
      // Create a new chat session with the prior conversation history
      const chat = ai.chats.create({
        model: modelName,
        config: {
          systemInstruction: systemPrompt,
          tools: [
            {
              functionDeclarations: [{
                name:        toolName,
                description: 'Tool used in this turn',
                parameters:  { type: Type.OBJECT, properties: {} },
              }],
            },
          ],
          toolConfig: {
            functionCallingConfig: { mode: FunctionCallingConfigMode.AUTO },
          },
          maxOutputTokens: MAX_TOKENS,
          temperature:     TEMPERATURE,
        },
        history: toGeminiHistory(history),
      })

      // Step 1: replay the user message → SDK produces the functionCall turn
      //         and records it in the session's internal history along with
      //         the thought_signature — we do NOT need to capture this response
      await chat.sendMessage({ message: userMessage })

      // Step 2: send the function result — SDK attaches it to the correct
      //         functionCall turn (with thought_signature intact)
      const finalResult = await chat.sendMessage({
        message: [
          {
            functionResponse: {
              name:     toolName,
              response: { result: toolResult },
            },
          },
        ] as Part[],
      })

      return { reply: finalResult.text ?? '' }
    } catch (err) {
      lastError = err
      if (!isRetryable(err)) throw err
    }
  }

  throw lastError
}

/**
 * Simple text generation without tools.
 * Ideal for summarisation, recommendations, and greeting copy.
 */
export async function generateText(
  systemPrompt: string,
  userMessage: string
): Promise<string> {
  let lastError: unknown

  for (const modelName of modelChain()) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: [
          { role: 'user', parts: [{ text: userMessage }] }
        ],
        config: {
          systemInstruction: systemPrompt,
          maxOutputTokens: MAX_TOKENS,
          temperature: TEMPERATURE,
        }
      })
      return response.text ?? ''
    } catch (err) {
      lastError = err
      if (!isRetryable(err)) throw err
    }
  }

  throw lastError
}
