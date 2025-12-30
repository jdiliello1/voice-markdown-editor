# Markdown Voice Editor

A voice-controlled markdown editor with split-pane interface. Speak commands, see edits happen in real-time.

## Features

- **Voice Commands**: Hold the microphone button and speak to edit your document
- **Real-time Editing**: See changes as Claude processes your command
- **Monaco Editor**: VS Code's editor with full markdown support
- **Streaming Responses**: Character-by-character updates via Server-Sent Events
- **Netlify AI Gateway**: Zero-config Claude API integration

## Commands

The editor understands natural language commands like:

- "Change the title to My Document"
- "Replace productivity with creativity"
- "Add a paragraph about machine learning"
- "Bold the word Welcome"
- "Italicize the section about cats"
- "Delete the bullet point about testing"
- "Make 'Getting Started' a heading"

## Quick Start

```bash
# Clone the project
git clone <your-repo>
cd md-voice-editor

# Install dependencies
npm install

# Run locally (with Netlify CLI)
npx netlify dev
```

Then open http://localhost:8888

## Deployment

### Option 1: Netlify (Recommended)

1. Push to GitHub
2. Connect to Netlify
3. Deploy - AI Gateway handles Claude credentials automatically

```bash
# Or deploy via CLI
npx netlify deploy --prod
```

### Option 2: Local with API Key

For local development without Netlify:

```bash
# Create .env file
echo "ANTHROPIC_API_KEY=sk-ant-..." > .env

# Run Vite directly
npm run dev
```

## Tech Stack

- **React 18** - UI framework
- **Vite** - Build tool
- **@monaco-editor/react** - VS Code editor component
- **Tailwind CSS** - Styling
- **Netlify Functions** - Serverless Claude API proxy
- **Web Speech API** - Voice recognition

## Project Structure

```
md-voice-editor/
├── src/
│   ├── App.jsx                 # Main split-pane layout
│   ├── components/
│   │   ├── MarkdownEditor.jsx  # Monaco wrapper
│   │   ├── CommandPanel.jsx    # Chat history
│   │   └── VoiceButton.jsx     # Mic button
│   ├── hooks/
│   │   ├── useVoice.js         # Web Speech API
│   │   └── useStreaming.js     # SSE streaming
│   └── main.jsx
├── netlify/
│   └── functions/
│       └── chat.js             # Claude streaming proxy
├── CLAUDE.md                   # Claude Code instructions
└── netlify.toml                # Netlify config
```

## Browser Support

Voice recognition requires:
- Chrome/Edge (full support)
- Safari (partial support)
- Firefox (limited, requires flags)

For best results, use Chrome.

## Development

### Adding New Commands

Edit the `SYSTEM_PROMPT` in `netlify/functions/chat.js` to add new command patterns:

```javascript
// Add to the COMMAND INTERPRETATION section:
// - "Create a table with X columns" → generate markdown table
```

### Styling

The app uses Tailwind CSS. Edit classes directly in components or customize `tailwind.config.js`.

### Voice Settings

Modify `src/hooks/useVoice.js`:
- `continuous`: Keep listening after pauses
- `lang`: Change language (default: 'en-US')
- `interimResults`: Show partial transcripts

## License

MIT
