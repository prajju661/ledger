export type VoiceState = 'idle' | 'listening' | 'processing' | 'finished' | 'error'

export interface SpeechRecognitionServiceCallbacks {
  onStateChange: (state: VoiceState) => void
  onResult: (text: string, isFinal: boolean) => void
  onError: (errorMsg: string) => void
}

interface ISpeechRecognition {
  continuous: boolean
  interimResults: boolean
  lang: string
  onstart: (() => void) | null
  onresult: ((event: ISpeechRecognitionEvent) => void) | null
  onerror: ((event: ISpeechRecognitionErrorEvent) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

interface ISpeechRecognitionEvent {
  resultIndex: number
  results: {
    length: number
    [key: number]: {
      isFinal: boolean
      [key: number]: {
        transcript: string
      }
    }
  }
}

interface ISpeechRecognitionErrorEvent {
  error: string
}

export class SpeechRecognitionService {
  private recognition: ISpeechRecognition | null = null
  private callbacks: SpeechRecognitionServiceCallbacks
  private state: VoiceState = 'idle'
  private silenceTimer: NodeJS.Timeout | null = null
  private readonly silenceTimeoutMs = 3000 // Stop recognition after 3 seconds of silence

  constructor(callbacks: SpeechRecognitionServiceCallbacks) {
    this.callbacks = callbacks
    this.initRecognition()
  }

  private initRecognition() {
    if (typeof window === 'undefined') return

    const win = window as unknown as {
      SpeechRecognition?: new () => ISpeechRecognition
      webkitSpeechRecognition?: new () => ISpeechRecognition
    }

    const SpeechRecognition = win.SpeechRecognition || win.webkitSpeechRecognition

    if (!SpeechRecognition) {
      return
    }

    try {
      const rec = new SpeechRecognition()
      rec.continuous = false // Stops automatically when user pauses speaking
      rec.interimResults = true // Enable real-time updates while speaking
      rec.lang = 'en-US'

      rec.onstart = () => {
        this.setState('listening')
        this.resetSilenceTimer()
      }

      rec.onresult = (event: ISpeechRecognitionEvent) => {
        this.resetSilenceTimer()
        this.setState('processing')
        
        let interimTranscript = ''
        let finalTranscript = ''

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript
          } else {
            interimTranscript += event.results[i][0].transcript
          }
        }

        const currentText = finalTranscript || interimTranscript
        if (currentText.trim()) {
          this.callbacks.onResult(currentText, !!finalTranscript)
        }
      }

      rec.onerror = (event: ISpeechRecognitionErrorEvent) => {
        // Ignore "no-speech" error and transition to idle gracefully
        if (event.error === 'no-speech') {
          this.setState('idle')
          return
        }

        console.error('Speech recognition error:', event)
        let errorMsg = 'Speech recognition error.'
        if (event.error === 'not-allowed') {
          errorMsg = 'Microphone permission denied.'
        } else if (event.error === 'network') {
          errorMsg = 'Network error during voice recognition.'
        }
        this.callbacks.onError(errorMsg)
        this.setState('error')
        this.clearSilenceTimer()
      }

      rec.onend = () => {
        this.clearSilenceTimer()
        if (this.state === 'processing' || this.state === 'listening') {
          this.setState('finished')
        } else if (this.state !== 'error') {
          this.setState('idle')
        }
      }

      this.recognition = rec
    } catch (e) {
      console.error('Failed to initialize Speech Recognition:', e)
    }
  }

  private setState(newState: VoiceState) {
    this.state = newState
    this.callbacks.onStateChange(newState)
  }

  private resetSilenceTimer() {
    this.clearSilenceTimer()
    this.silenceTimer = setTimeout(() => {
      this.stop()
    }, this.silenceTimeoutMs)
  }

  private clearSilenceTimer() {
    if (this.silenceTimer) {
      clearTimeout(this.silenceTimer)
      this.silenceTimer = null
    }
  }

  public static isSupported(): boolean {
    if (typeof window === 'undefined') return false
    const win = window as unknown as {
      SpeechRecognition?: unknown
      webkitSpeechRecognition?: unknown
    }
    return !!(win.SpeechRecognition || win.webkitSpeechRecognition)
  }

  public start() {
    if (!this.recognition) {
      this.initRecognition()
    }
    if (!this.recognition) {
      this.callbacks.onError('Voice input is not supported in your browser.')
      this.setState('error')
      return
    }

    try {
      this.recognition.start()
    } catch (e) {
      console.warn('SpeechRecognition start error:', e)
    }
  }

  public stop() {
    this.clearSilenceTimer()
    if (this.recognition) {
      try {
        this.recognition.stop()
      } catch (e) {
        console.warn('SpeechRecognition stop error:', e)
      }
    }
  }

  public destroy() {
    this.clearSilenceTimer()
    if (this.recognition) {
      this.recognition.onstart = null
      this.recognition.onresult = null
      this.recognition.onerror = null
      this.recognition.onend = null
      this.recognition = null
    }
  }
}

