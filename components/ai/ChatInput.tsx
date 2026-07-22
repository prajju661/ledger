'use client'

import { useRef, useEffect, useState, useCallback } from 'react'
import { ArrowUp, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'
import { VoiceInputButton } from './VoiceInputButton'
import { VoiceStatusIndicator } from './VoiceStatusIndicator'
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition'
import { Toggle } from '@/components/ui/Toggle'

interface ChatInputProps {
  value:      string
  onChange:   (v: string) => void
  onSend:     (text?: string) => void
  isLoading:  boolean
  remaining:  number
  error?:     string | null
  onRetry?:   () => void
}

export function ChatInput({
  value,
  onChange,
  onSend,
  isLoading,
  remaining,
  error,
  onRetry,
}: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const originalInputRef = useRef('')
  const popoverRef = useRef<HTMLDivElement>(null)

  const [autoSend, setAutoSend] = useState(false)
  const [showSettings, setShowSettings] = useState(false)

  // Load Auto Send settings on mount
  useEffect(() => {
    const saved = localStorage.getItem('lifeledger_voice_autosend')
    if (saved !== null) {
      setTimeout(() => {
        setAutoSend(saved === 'true')
      }, 0)
    }
  }, [])

  // Sync setting if updated elsewhere (e.g. ProfileTab)
  useEffect(() => {
    const handleStorageChange = () => {
      const saved = localStorage.getItem('lifeledger_voice_autosend')
      if (saved !== null) {
        setAutoSend(saved === 'true')
      }
    }
    window.addEventListener('storage', handleStorageChange)
    return () => {
      window.removeEventListener('storage', handleStorageChange)
    }
  }, [])

  // Click outside to close settings popover
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setShowSettings(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const handleToggleAutoSend = useCallback((checked: boolean) => {
    setAutoSend(checked)
    localStorage.setItem('lifeledger_voice_autosend', String(checked))
    window.dispatchEvent(new Event('storage'))
  }, [])

  const {
    state: voiceState,
    error: voiceError,
    isSupported,
    startListening,
    stopListening,
    clearError,
  } = useSpeechRecognition({
    onTranscript: (transcript) => {
      const base = originalInputRef.current
      onChange(base + (base ? ' ' : '') + transcript)
    },
    autoSend,
    onSend: (text) => {
      const base = originalInputRef.current
      const finalText = base + (base ? ' ' : '') + text
      onSend(finalText)
    },
  })

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`
  }, [value])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (value.trim() && !isLoading) onSend()
    }
  }

  const handleVoiceClick = useCallback(() => {
    if (voiceState === 'listening' || voiceState === 'processing') {
      stopListening()
    } else {
      originalInputRef.current = value
      startListening()
    }
  }, [voiceState, startListening, stopListening, value])

  const canSend = value.trim().length > 0 && !isLoading && remaining > 0 && voiceState !== 'listening'

  return (
    <div className="p-4 border-t border-white/[0.06] bg-bg-elevated/60 backdrop-blur-xl relative">
      {/* Voice Recognition Status Banner */}
      <VoiceStatusIndicator
        state={voiceState}
        error={voiceError}
        onStop={stopListening}
        onClearError={clearError}
      />

      {/* Error banner */}
      {error && (
        <div
          className="flex items-center justify-between px-3 py-2 rounded-xl mb-3 text-sm"
          style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}
        >
          <span className="text-red-400">⚠️ {error}</span>
          {onRetry && (
            <button
              onClick={onRetry}
              className="text-xs text-red-400 hover:text-red-300 underline ml-3 shrink-0"
            >
              Retry
            </button>
          )}
        </div>
      )}

      <div className="flex items-end gap-2.5">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLoading || remaining <= 0 || voiceState === 'listening'}
          placeholder={voiceState === 'listening' ? 'Listening to voice input…' : "Ask anything… 'where is my passport?'"}
          rows={1}
          className={cn(
            'flex-1 glass-input resize-none text-sm leading-relaxed py-2.5 min-h-[42px]',
            (isLoading || remaining <= 0 || voiceState === 'listening') && 'opacity-50 cursor-not-allowed'
          )}
          aria-label="Chat message input"
        />

        {/* Voice controls */}
        <div className="relative flex items-center gap-1.5 shrink-0" ref={popoverRef}>
          <VoiceInputButton
            state={voiceState}
            isSupported={isSupported}
            onClick={handleVoiceClick}
            disabled={isLoading || remaining <= 0}
          />
          
          {isSupported && (
            <button
              onClick={() => setShowSettings(!showSettings)}
              disabled={isLoading || remaining <= 0}
              type="button"
              className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary disabled:opacity-40 disabled:cursor-not-allowed",
                showSettings ? "text-accent-primary bg-white/[0.08]" : "text-text-secondary hover:text-text-primary hover:bg-white/[0.04]"
              )}
              aria-label="Voice settings"
              title="Voice Settings"
            >
              <Settings size={16} />
            </button>
          )}

          {/* Voice Settings Popover */}
          {showSettings && isSupported && (
            <div className="absolute bottom-12 right-0 w-64 p-4 rounded-2xl glass border border-white/[0.08] shadow-2xl z-50 animate-fadeIn">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-3">
                Voice Settings
              </h4>
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-medium text-text-primary block">
                    Auto Send
                  </span>
                  <span className="text-[10px] text-text-muted">
                    Send message immediately after speaking
                  </span>
                </div>
                <Toggle
                  checked={autoSend}
                  onChange={handleToggleAutoSend}
                />
              </div>
            </div>
          )}
        </div>

        <button
          onClick={() => canSend && onSend()}
          disabled={!canSend}
          className={cn(
            'w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary',
            canSend
              ? 'text-white cursor-pointer'
              : 'opacity-30 cursor-not-allowed glass'
          )}
          style={canSend ? { background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' } : undefined}
          aria-label="Send message"
        >
          <ArrowUp size={16} />
        </button>
      </div>

      {/* Remaining count */}
      <p
        className={cn(
          'text-right text-[10px] mt-1.5',
          remaining < 5 ? 'text-red-400' : 'text-text-muted'
        )}
      >
        {remaining}/{50} messages today
      </p>
    </div>
  )
}
