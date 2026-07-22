'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { AnimatePresence }  from 'framer-motion'
import { ChatMessage }      from './ChatMessage'
import { TypingIndicator }  from './TypingIndicator'
import { SuggestedPrompts } from './SuggestedPrompts'
import { ChatInput }        from './ChatInput'
import { useChat }          from '@/hooks/useChat'
import { getPersonality }   from '@/lib/ai/personalityConfig'
import type { UserType }    from '@/types'

interface ChatAreaProps {
  userName:          string
  userType:          UserType
  initialSessionId?: string | null
  initialMessage?:   string | null
  onSessionCreated?: (sessionId: string) => void
}

export function ChatArea({
  userName,
  userType,
  initialSessionId,
  initialMessage,
  onSessionCreated,
}: ChatAreaProps) {
  const personality = getPersonality(userType)
  const {
    messages,
    sessionId,
    isLoading,
    error,
    remaining,
    sendMessage,
    loadSession,
  } = useChat(50)

  const [input, setInput] = useState('')
  const bottomRef         = useRef<HTMLDivElement>(null)
  const autoSentRef       = useRef(false)
  const prevSessionId     = useRef<string | null>(null)

  // Load the selected session once on mount (ChatArea is remounted on each
  // New Chat or session switch via the key prop in AiChatPageClient)
  useEffect(() => {
    if (initialSessionId) {
      void loadSession(initialSessionId)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Auto-send ?message= param exactly once on mount
  useEffect(() => {
    if (initialMessage && !autoSentRef.current) {
      autoSentRef.current = true
      void sendMessage(initialMessage)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Notify parent when a new session is created
  useEffect(() => {
    if (sessionId && sessionId !== prevSessionId.current) {
      prevSessionId.current = sessionId
      onSessionCreated?.(sessionId)
    }
  }, [sessionId, onSessionCreated])

  // Auto-scroll to bottom on new message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  const handleSend = useCallback((textToSend?: string) => {
    const text = (textToSend !== undefined ? textToSend : input).trim()
    if (!text || isLoading) return
    setInput('')
    void sendMessage(text)
  }, [input, isLoading, sendMessage])

  const handleSuggest = useCallback((prompt: string) => {
    void sendMessage(prompt)
  }, [sendMessage])

  const handleRetry = useCallback(() => {
    const lastUser = [...messages].reverse().find((m) => m.role === 'user')
    if (lastUser) {
      void sendMessage(lastUser.message)
    }
  }, [messages, sendMessage])

  return (
    <div className="flex flex-col h-full flex-1 min-w-0">
      {/* Header showing active personality */}
      <div className="shrink-0 flex items-center justify-between px-6 py-3.5 bg-bg-elevated/40 border-b border-white/[0.06] backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-accent-primary/10 border border-accent-primary/20">
            <span className="text-lg">{personality.emoji}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-text-primary leading-tight">
              {personality.role}
            </span>
            <span className="text-xs text-text-muted mt-0.5">
              Active Personality — {personality.behavior}
            </span>
          </div>
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-4 md:px-6 py-6 space-y-5">
        {messages.length === 0 && !isLoading ? (
          <SuggestedPrompts userName={userName} onSelect={handleSuggest} />
        ) : (
          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <ChatMessage key={msg.id} message={msg} userName={userName} />
            ))}
            {isLoading && <TypingIndicator key="typing" />}
          </AnimatePresence>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <ChatInput
        value={input}
        onChange={setInput}
        onSend={handleSend}
        isLoading={isLoading}
        remaining={remaining}
        error={error}
        onRetry={handleRetry}
      />
    </div>
  )
}
