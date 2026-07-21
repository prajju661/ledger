'use client'

import { Square, Loader2, CheckCircle2, AlertCircle, X } from 'lucide-react'
import type { VoiceState } from '@/lib/speech/SpeechRecognitionService'

interface VoiceStatusIndicatorProps {
  state: VoiceState
  error: string | null
  onStop: () => void
  onClearError?: () => void
}

export function VoiceStatusIndicator({
  state,
  error,
  onStop,
  onClearError,
}: VoiceStatusIndicatorProps) {
  if (state === 'idle') return null

  return (
    <div className="flex items-center justify-between px-4 py-2.5 rounded-xl mb-3 text-sm glass animate-fadeIn relative overflow-hidden">
      {/* Self-contained CSS waveform styles */}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes wave-bounce {
          0%, 100% { transform: scaleY(0.35); }
          50% { transform: scaleY(1); }
        }
        .waveform {
          display: flex;
          align-items: flex-end;
          gap: 3px;
          height: 16px;
        }
        .waveform-bar {
          width: 3px;
          height: 100%;
          border-radius: 9999px;
          animation: wave-bounce 1s ease-in-out infinite;
          transform-origin: bottom;
        }
        .waveform-bar:nth-child(1) { animation-delay: 0.1s; }
        .waveform-bar:nth-child(2) { animation-delay: 0.4s; }
        .waveform-bar:nth-child(3) { animation-delay: 0.2s; }
        .waveform-bar:nth-child(4) { animation-delay: 0.5s; }
        .waveform-bar:nth-child(5) { animation-delay: 0.3s; }
      `}} />

      <div className="flex items-center gap-2.5 z-10">
        {state === 'listening' && (
          <>
            <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse shrink-0" />
            <span className="font-medium text-text-primary">Listening...</span>
            <div className="waveform ml-1.5" aria-hidden="true">
              <div className="waveform-bar" style={{ backgroundColor: '#6366f1' }} />
              <div className="waveform-bar" style={{ backgroundColor: '#8b5cf6' }} />
              <div className="waveform-bar" style={{ backgroundColor: '#a78bfa' }} />
              <div className="waveform-bar" style={{ backgroundColor: '#8b5cf6' }} />
              <div className="waveform-bar" style={{ backgroundColor: '#6366f1' }} />
            </div>
          </>
        )}

        {state === 'processing' && (
          <>
            <Loader2 size={16} className="text-accent-primary animate-spin shrink-0" />
            <span className="text-text-secondary">Processing speech...</span>
          </>
        )}

        {state === 'finished' && (
          <>
            <CheckCircle2 size={16} className="text-success shrink-0" />
            <span className="text-success font-medium">Recognized</span>
          </>
        )}

        {state === 'error' && (
          <>
            <AlertCircle size={16} className="text-red-400 shrink-0" />
            <span className="text-red-400 font-medium">{error || 'An error occurred'}</span>
          </>
        )}
      </div>

      <div className="z-10 flex items-center gap-2">
        {state === 'listening' && (
          <button
            onClick={onStop}
            type="button"
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 active:scale-[0.98] transition-all cursor-pointer"
            aria-label="Stop recording"
          >
            <Square size={10} className="fill-current" />
            Stop
          </button>
        )}
        {state === 'error' && onClearError && (
          <button
            onClick={onClearError}
            type="button"
            className="text-text-muted hover:text-text-primary transition-colors cursor-pointer"
            aria-label="Dismiss error"
          >
            <X size={14} />
          </button>
        )}
      </div>
    </div>
  )
}
