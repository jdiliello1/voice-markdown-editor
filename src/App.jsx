import { useState, useRef, useCallback } from 'react'
import MarkdownEditor from './components/MarkdownEditor'
import CommandPanel from './components/CommandPanel'
import VoiceButton from './components/VoiceButton'
import { useVoice } from './hooks/useVoice'
import { useStreaming } from './hooks/useStreaming'

const INITIAL_MARKDOWN = `# Welcome to the Voice Editor

Start speaking to edit this document. Try commands like:

- "Change the title to My Document"
- "Add a paragraph about productivity"
- "Bold the word Welcome"
- "Replace productivity with creativity"

Hold the microphone button and speak your command.
`

export default function App() {
  const [markdown, setMarkdown] = useState(INITIAL_MARKDOWN)
  const [commands, setCommands] = useState([])
  const editorRef = useRef(null)
  
  const { sendCommand, isStreaming, error: streamError } = useStreaming({
    onDelta: (delta, fullResponse) => {
      // Apply the edit instruction from Claude
      // Claude returns JSON with action and content
      try {
        // Accumulate the response and try to parse when complete
        if (!isStreaming) {
          const instruction = JSON.parse(fullResponse)
          applyEdit(instruction)
        }
      } catch {
        // Still streaming, wait for complete response
      }
    },
    onComplete: (fullResponse) => {
      try {
        const instruction = JSON.parse(fullResponse)
        applyEdit(instruction)
        setCommands(prev => [...prev, { 
          type: 'response', 
          content: instruction.explanation || 'Done',
          timestamp: Date.now()
        }])
      } catch (e) {
        // If Claude returned plain text, show it
        setCommands(prev => [...prev, { 
          type: 'response', 
          content: fullResponse,
          timestamp: Date.now()
        }])
      }
    },
  })

  const applyEdit = useCallback((instruction) => {
    if (!instruction.action) return

    switch (instruction.action) {
      case 'replace':
        setMarkdown(prev => prev.replace(instruction.find, instruction.replace))
        break
      case 'insert_after':
        setMarkdown(prev => {
          const idx = prev.indexOf(instruction.after)
          if (idx === -1) return prev
          const insertPoint = idx + instruction.after.length
          return prev.slice(0, insertPoint) + instruction.content + prev.slice(insertPoint)
        })
        break
      case 'insert_before':
        setMarkdown(prev => {
          const idx = prev.indexOf(instruction.before)
          if (idx === -1) return prev
          return prev.slice(0, idx) + instruction.content + prev.slice(idx)
        })
        break
      case 'append':
        setMarkdown(prev => prev + '\n\n' + instruction.content)
        break
      case 'delete':
        setMarkdown(prev => prev.replace(instruction.target, ''))
        break
      case 'set':
        setMarkdown(instruction.content)
        break
      default:
        console.warn('Unknown action:', instruction.action)
    }
  }, [])

  const handleVoiceResult = useCallback((transcript) => {
    // Add command to history
    setCommands(prev => [...prev, { 
      type: 'command', 
      content: transcript,
      timestamp: Date.now()
    }])
    
    // Send to Claude with current markdown context
    sendCommand(transcript, markdown)
  }, [markdown, sendCommand])

  const { isListening, startListening, stopListening, error: voiceError } = useVoice({
    onResult: handleVoiceResult,
  })

  return (
    <div className="h-full flex bg-gray-900 text-gray-100">
      {/* Left Panel: Commands */}
      <div className="w-96 flex flex-col border-r border-gray-700">
        <div className="p-4 border-b border-gray-700">
          <h1 className="text-xl font-bold">Voice Editor</h1>
          <p className="text-sm text-gray-400 mt-1">
            Hold the mic and speak commands
          </p>
        </div>
        
        <CommandPanel 
          commands={commands} 
          isStreaming={isStreaming}
        />
        
        <div className="p-4 border-t border-gray-700 flex justify-center">
          <VoiceButton 
            isListening={isListening}
            onMouseDown={startListening}
            onMouseUp={stopListening}
            onTouchStart={startListening}
            onTouchEnd={stopListening}
            disabled={isStreaming}
          />
        </div>
        
        {(voiceError || streamError) && (
          <div className="px-4 pb-4">
            <div className="text-red-400 text-sm bg-red-900/20 p-2 rounded">
              {voiceError || streamError}
            </div>
          </div>
        )}
      </div>

      {/* Right Panel: Editor */}
      <div className="flex-1 flex flex-col">
        <div className="p-4 border-b border-gray-700 flex items-center justify-between">
          <span className="text-sm text-gray-400">Markdown</span>
          <button 
            onClick={() => setMarkdown('')}
            className="text-sm text-gray-400 hover:text-gray-200"
          >
            Clear
          </button>
        </div>
        <div className="flex-1">
          <MarkdownEditor 
            ref={editorRef}
            value={markdown}
            onChange={setMarkdown}
          />
        </div>
      </div>
    </div>
  )
}
