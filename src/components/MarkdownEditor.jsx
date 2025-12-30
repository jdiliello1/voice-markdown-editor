import { forwardRef, useRef, useImperativeHandle } from 'react'
import Editor from '@monaco-editor/react'

const MarkdownEditor = forwardRef(function MarkdownEditor({ value, onChange }, ref) {
  const editorRef = useRef(null)
  const monacoRef = useRef(null)

  useImperativeHandle(ref, () => ({
    getEditor: () => editorRef.current,
    getMonaco: () => monacoRef.current,
    focus: () => editorRef.current?.focus(),
    getSelection: () => {
      const editor = editorRef.current
      if (!editor) return null
      const selection = editor.getSelection()
      const model = editor.getModel()
      if (!selection || !model) return null
      return model.getValueInRange(selection)
    },
    insertAt: (position, text) => {
      const editor = editorRef.current
      if (!editor) return
      const model = editor.getModel()
      if (!model) return
      
      editor.executeEdits('voice-command', [{
        range: {
          startLineNumber: position.line,
          startColumn: position.column,
          endLineNumber: position.line,
          endColumn: position.column,
        },
        text,
      }])
    },
  }))

  function handleEditorDidMount(editor, monaco) {
    editorRef.current = editor
    monacoRef.current = monaco
    editor.focus()
  }

  return (
    <Editor
      height="100%"
      defaultLanguage="markdown"
      theme="vs-dark"
      value={value}
      onChange={onChange}
      onMount={handleEditorDidMount}
      options={{
        wordWrap: 'on',
        lineNumbers: 'off',
        minimap: { enabled: false },
        fontSize: 16,
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
        padding: { top: 16, bottom: 16 },
        scrollBeyondLastLine: false,
        renderWhitespace: 'none',
        lineHeight: 1.6,
        cursorBlinking: 'smooth',
        cursorSmoothCaretAnimation: 'on',
        smoothScrolling: true,
        automaticLayout: true,
      }}
    />
  )
})

export default MarkdownEditor
