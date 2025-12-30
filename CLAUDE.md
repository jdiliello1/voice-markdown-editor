# Markdown Voice Editor

Voice-controlled markdown editor with split-pane interface. Speak commands, see edits happen in real-time.

## Build Commands
```bash
# Install dependencies
npm install

# Development
npm run dev

# Build for production
npm run build

# Deploy to Netlify
netlify deploy --prod
```

## Project Overview
- Split-pane: Chat/commands on left, Monaco markdown editor on right
- Voice input via Web Speech API (no transcription display—voice → action)
- Claude streaming via Netlify Functions with AI Gateway (zero-config API keys)
- Real-time edits as Claude responds (character-by-character)

## Tech Stack
- **Framework**: React 18 + Vite
- **Editor**: @monaco-editor/react v4
- **Voice**: Web Speech API (webkitSpeechRecognition)
- **Backend**: Netlify Functions with AI Gateway
- **Styling**: Tailwind CSS

## Architecture
```
src/
├── App.jsx                 # Split-pane layout
├── components/
│   ├── MarkdownEditor.jsx  # Monaco wrapper
│   ├── CommandPanel.jsx    # Chat/command history
│   └── VoiceButton.jsx     # Voice input control
├── hooks/
│   ├── useVoice.js         # Web Speech API hook
│   └── useStreaming.js     # SSE streaming hook
└── main.jsx

netlify/functions/
└── chat.js                 # Claude streaming proxy
```

## Key Patterns

### Voice Input
- Uses Web Speech API (webkitSpeechRecognition)
- Continuous listening mode while button held
- Transcript sent directly to Claude—no intermediate display
- User says "change the title to X" → Claude edits markdown

### Claude Streaming
- Netlify AI Gateway handles authentication automatically
- Function returns ReadableStream for SSE
- Frontend applies edits character-by-character as they arrive
- Commands like "replace X with Y" or "add a paragraph about Z"

### Editor Commands
Claude understands these command patterns:
- "Change [X] to [Y]"
- "Replace [X] with [Y]"
- "Add [content] after [location]"
- "Delete [section]"
- "Start dictating from [location]" (voice-to-text insertion)
- "Bold/italicize/link [selection]"

## Environment Variables
None needed! Netlify AI Gateway injects Claude credentials automatically.

For local development without AI Gateway:
```
ANTHROPIC_API_KEY=sk-ant-...
```

## Testing
```bash
# Run local Netlify dev server
netlify dev

# Test voice in browser (requires HTTPS or localhost)
open http://localhost:8888
```

## Deployment
```bash
# Link to Netlify site
netlify link

# Deploy
netlify deploy --prod
```

## Common Tasks

### Adding new command types
1. Update system prompt in `netlify/functions/chat.js`
2. Add example to command patterns section

### Changing voice settings
Edit `src/hooks/useVoice.js`:
- `continuous`: Keep listening after each phrase
- `interimResults`: Show partial transcripts
- `lang`: Language code (default: 'en-US')

### Styling the editor
Monaco options in `src/components/MarkdownEditor.jsx`:
- `theme`: 'vs-dark', 'vs-light', 'hc-black'
- `wordWrap`: 'on' for markdown
- `lineNumbers`: 'on' or 'off'
