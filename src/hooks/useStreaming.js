import { useState, useCallback, useRef } from 'react'

export function useStreaming({ onDelta, onComplete }) {
  const [isStreaming, setIsStreaming] = useState(false)
  const [error, setError] = useState(null)
  const abortControllerRef = useRef(null)

  const sendCommand = useCallback(async (command, currentMarkdown) => {
    setIsStreaming(true)
    setError(null)
    
    // Abort any previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
    abortControllerRef.current = new AbortController()

    try {
      const response = await fetch('/.netlify/functions/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          command,
          markdown: currentMarkdown,
        }),
        signal: abortControllerRef.current.signal,
      })

      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`)
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let fullResponse = ''

      while (true) {
        const { done, value } = await reader.read()
        
        if (done) {
          break
        }

        const chunk = decoder.decode(value, { stream: true })
        
        // Parse SSE format
        const lines = chunk.split('\n')
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6)
            if (data === '[DONE]') {
              continue
            }
            try {
              const parsed = JSON.parse(data)
              if (parsed.delta) {
                fullResponse += parsed.delta
                onDelta?.(parsed.delta, fullResponse)
              }
            } catch {
              // Not JSON, might be raw text
              fullResponse += data
              onDelta?.(data, fullResponse)
            }
          }
        }
      }

      onComplete?.(fullResponse)
    } catch (err) {
      if (err.name === 'AbortError') {
        // Request was cancelled, ignore
        return
      }
      console.error('Streaming error:', err)
      setError(err.message)
    } finally {
      setIsStreaming(false)
    }
  }, [onDelta, onComplete])

  const cancel = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
  }, [])

  return {
    sendCommand,
    isStreaming,
    error,
    cancel,
  }
}
