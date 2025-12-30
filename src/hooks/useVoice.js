import { useState, useRef, useCallback, useEffect } from 'react'

export function useVoice({ onResult, lang = 'en-US' }) {
  const [isListening, setIsListening] = useState(false)
  const [error, setError] = useState(null)
  const recognitionRef = useRef(null)
  const transcriptRef = useRef('')

  useEffect(() => {
    // Check for browser support
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    
    if (!SpeechRecognition) {
      setError('Speech recognition not supported in this browser')
      return
    }

    const recognition = new SpeechRecognition()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = lang

    recognition.onstart = () => {
      setIsListening(true)
      setError(null)
      transcriptRef.current = ''
    }

    recognition.onresult = (event) => {
      let finalTranscript = ''
      let interimTranscript = ''

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript
        if (event.results[i].isFinal) {
          finalTranscript += transcript
        } else {
          interimTranscript += transcript
        }
      }

      // Store the full transcript
      if (finalTranscript) {
        transcriptRef.current += finalTranscript
      }
    }

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error)
      if (event.error === 'not-allowed') {
        setError('Microphone access denied. Please allow microphone access.')
      } else if (event.error === 'no-speech') {
        // Ignore no-speech errors, they're common
      } else {
        setError(`Speech recognition error: ${event.error}`)
      }
      setIsListening(false)
    }

    recognition.onend = () => {
      setIsListening(false)
      // When recognition ends, send the accumulated transcript
      if (transcriptRef.current.trim()) {
        onResult(transcriptRef.current.trim())
      }
    }

    recognitionRef.current = recognition

    return () => {
      recognition.abort()
    }
  }, [lang, onResult])

  const startListening = useCallback(() => {
    if (recognitionRef.current && !isListening) {
      try {
        transcriptRef.current = ''
        recognitionRef.current.start()
      } catch (e) {
        // Recognition might already be started
        console.warn('Recognition start error:', e)
      }
    }
  }, [isListening])

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop()
    }
  }, [isListening])

  return {
    isListening,
    startListening,
    stopListening,
    error,
  }
}
