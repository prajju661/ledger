'use client'

import { Mic, MicOff } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { VoiceState } from '@/lib/speech/SpeechRecognitionService'

interface VoiceInputButtonProps {
  state: VoiceState
  isSupported: boolean
  onClick: () => void
  disabled?: boolean
}

export function VoiceInputButton({
  state,
  isSupported,
  onClick,
  disabled = false,
}: VoiceInputButtonProps) {
  const isListening = state === 'listening' || state === 'processing'

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      type="button"
      className={cn(
        'w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all cursor-pointer relative overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary disabled:opacity-40 disabled:cursor-not-allowed',
        isListening
          ? 'text-white shadow-[0_0_15px_rgba(239,68,68,0.4)]'
          : 'text-text-secondary hover:text-text-primary hover:bg-white/[0.08] glass'
      )}
      style={{
        background: isListening
          ? 'linear-gradient(135deg, #ef4444, #dc2626)'
          : undefined,
      }}
      aria-label={
        !isSupported
          ? 'Voice input is not supported in this browser'
          : isListening
          ? 'Stop listening'
          : 'Start listening'
      }
      title={
        !isSupported
          ? 'Voice input not supported'
          : isListening
          ? 'Stop listening'
          : 'Start voice input'
      }
    >
      {isSupported ? (
        <>
          <Mic size={16} className={cn(isListening && 'animate-pulse')} />
          {isListening && (
            <span className="absolute inset-0 rounded-xl border border-red-500 animate-ping opacity-75" />
          )}
        </>
      ) : (
        <MicOff size={16} className="text-text-disabled" />
      )}
    </button>
  )
}
