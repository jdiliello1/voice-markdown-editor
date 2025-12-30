import { useRef, useEffect } from 'react'

export default function CommandPanel({ commands, isStreaming }) {
  const scrollRef = useRef(null)

  useEffect(() => {
    // Auto-scroll to bottom when new commands arrive
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [commands])

  if (commands.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="text-center text-gray-500">
          <div className="text-4xl mb-2">🎤</div>
          <p>No commands yet</p>
          <p className="text-sm mt-1">Hold the mic button and speak</p>
        </div>
      </div>
    )
  }

  return (
    <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
      {commands.map((cmd, i) => (
        <div 
          key={cmd.timestamp || i}
          className={`rounded-lg p-3 ${
            cmd.type === 'command' 
              ? 'bg-blue-900/30 border border-blue-800/50 ml-4' 
              : 'bg-gray-800 border border-gray-700 mr-4'
          }`}
        >
          <div className="flex items-start gap-2">
            <span className="text-lg">
              {cmd.type === 'command' ? '🎤' : '✨'}
            </span>
            <p className="text-sm leading-relaxed">{cmd.content}</p>
          </div>
        </div>
      ))}
      
      {isStreaming && (
        <div className="bg-gray-800 border border-gray-700 mr-4 rounded-lg p-3">
          <div className="flex items-center gap-2">
            <span className="text-lg">✨</span>
            <div className="flex gap-1">
              <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
