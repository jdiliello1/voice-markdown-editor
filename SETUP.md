# Quick Setup Guide

## Prerequisites
- Node.js 18+
- Chrome/Edge browser (for Web Speech API)
- Netlify account (for deployment)

## Local Development

### 1. Install Dependencies
```bash
npm install
```

### 2. Set up Environment (Optional)
For local testing with actual Claude API:
```bash
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY
```

**Note**: On Netlify with AI Gateway enabled, no API key configuration is needed!

### 3. Start Development Server
```bash
# Option A: Using Vite only (no Claude streaming)
npm run dev

# Option B: Using Netlify Dev (with Claude streaming)
npm run netlify
```

The app will be available at:
- Vite: http://localhost:3000
- Netlify Dev: http://localhost:8888

### 4. Test Voice Commands
1. Open the app in Chrome/Edge
2. Click and hold the microphone button
3. Speak a command like:
   - "Change the title to My Document"
   - "Add a paragraph about productivity"
   - "Go to the first bullet point and add a note"
   - "Bold the word Welcome"

## Deployment to Netlify

### Quick Deploy
```bash
# Link to your Netlify site
netlify link

# Deploy
netlify deploy --prod
```

### Enable AI Gateway
1. Go to your Netlify site dashboard
2. Navigate to Site Settings → Functions → AI Gateway
3. Enable AI Gateway and connect your Anthropic account
4. Deploy your site - AI Gateway will automatically inject credentials!

**That's it!** No environment variables needed in production.

## Architecture Overview

### Voice Flow
```
User Speech → Web Speech API → Voice Hook → Claude Function → Streaming Response → Monaco Editor
```

### Key Components
- **VoiceButton**: Push-to-talk microphone control
- **CommandPanel**: Chat-style command history
- **MarkdownEditor**: Monaco editor with real-time updates
- **useVoice**: Web Speech API hook (continuous listening)
- **useStreaming**: SSE client for Claude streaming
- **chat.js**: Netlify Function with AI Gateway integration

### Command Pattern
The system uses a JSON-based instruction format:
```json
{
  "action": "replace",
  "find": "text to find",
  "replace": "new text",
  "explanation": "what changed"
}
```

Available actions:
- `replace` - Find and replace text
- `insert_after` - Insert content after a marker
- `insert_before` - Insert content before a marker
- `append` - Add to end of document
- `delete` - Remove text
- `set` - Replace entire document

## Troubleshooting

### Voice not working
- Ensure you're using Chrome or Edge browser
- Check microphone permissions in browser settings
- Voice requires HTTPS or localhost

### Claude not responding
- For local dev: Verify ANTHROPIC_API_KEY in .env
- For production: Ensure AI Gateway is enabled in Netlify
- Check browser console and function logs

### Streaming issues
- Verify Netlify Dev is running on port 8888
- Check that functions directory is set correctly in netlify.toml
- Ensure `@anthropic-ai/sdk` is installed

## Best Practices

### Voice Commands
Be specific and clear:
- ✅ "Change the title Welcome to the Voice Editor to My Notes"
- ❌ "Change it to that thing I said earlier"

### Performance
- Monaco editor uses virtual scrolling for large documents
- Streaming is throttled at 50ms intervals for smooth updates
- Voice recognition uses continuous mode for natural speech

## Resources

- [Netlify AI Gateway Docs](https://docs.netlify.com/build/ai-gateway/overview/)
- [Monaco Editor React](https://github.com/suren-atoyan/monaco-react)
- [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API)
- [Anthropic SDK](https://github.com/anthropics/anthropic-sdk-typescript)
