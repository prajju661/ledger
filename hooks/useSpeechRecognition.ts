import { useState, useEffect, useRef, useCallback } from 'react'
import { SpeechRecognitionService, type VoiceState } from '@/lib/speech/SpeechRecognitionService'

interface UseSpeechRecognitionProps {
  onTranscript: (text: string) => void
  onFinalTranscript?: (text: string) => void
  autoSend?: boolean
  onSend?: (text?: string) => void
}

export function useSpeechRecognition({
  onTranscript,
  onFinalTranscript,
  autoSend = false,
  onSend,
}: UseSpeechRecognitionProps) {
  const [state, setState] = useState<VoiceState>('idle')
  const [error, setError] = useState<string | null>(null)
  const [isSupported, setIsSupported] = useState(false)
  const serviceRef = useRef<SpeechRecognitionService | null>(null)

  useEffect(() => {
    setTimeout(() => {
      setIsSupported(SpeechRecognitionService.isSupported())
    }, 0)
  }, [])

  const startListening = useCallback(() => {
    if (!SpeechRecognitionService.isSupported()) {
      setError('Voice input is not supported in your browser.')
      setState('error')
      return
    }

    setError(null)
    
    // Lazy initialize SpeechRecognitionService
    if (!serviceRef.current) {
      serviceRef.current = new SpeechRecognitionService({
        onStateChange: (newState) => {
          setState(newState)
        },
        onResult: (text, isFinal) => {
          onTranscript(text)
          if (isFinal) {
            onFinalTranscript?.(text)
            if (autoSend && onSend) {
              // Wait a brief moment to display the finalized text in the input before auto-sending
              setTimeout(() => {
                onSend(text)
              }, 400)
            }
          }
        },
        onError: (err) => {
          setError(err)
        },
      })
    }

    serviceRef.current.start()
  }, [onTranscript, onFinalTranscript, autoSend, onSend])

  const stopListening = useCallback(() => {
    if (serviceRef.current) {
      serviceRef.current.stop()
    }
  }, [])

  const clearError = useCallback(() => {
    setError(null)
    if (state === 'error') {
      setState('idle')
    }
  }, [state])

  useEffect(() => {
    return () => {
      if (serviceRef.current) {
        serviceRef.current.destroy()
        serviceRef.current = null
      }
    }
  }, [])

  return {
    state,
    error,
    isSupported,
    startListening,
    stopListening,
    clearError,
  }
}
