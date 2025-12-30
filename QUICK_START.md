# Quick Start - Voice Markdown Editor

## 🚀 Start in 30 Seconds

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev
```

Open http://localhost:3000 in Chrome or Edge.

## 🎤 Try Your First Voice Command

1. **Click and hold** the microphone button
2. **Speak clearly**: "Change the title to My First Document"
3. **Release** the button
4. **Watch** the markdown update in real-time!

## 💬 Example Commands

### Basic Editing
- "Change the title to Project Notes"
- "Add a paragraph about machine learning"
- "Delete the section about productivity"

### Formatting
- "Bold the word Welcome"
- "Italicize the word Editor"
- "Make productivity a heading"

### Positioning (The "Go Here, Do This" Pattern)
- "Go to productivity and add a note about focus"
- "Go to the first bullet and add 'Important:'"
- "Add a paragraph after the title"

## 🔧 Local Testing with Claude

### Option 1: No API Key (UI Testing Only)
Just run `npm run dev` - you can test the voice recognition and UI, but Claude responses won't work.

### Option 2: With Claude Streaming
```bash
# 1. Create .env file
cp .env.example .env

# 2. Add your Anthropic API key
echo "ANTHROPIC_API_KEY=sk-ant-your-key-here" > .env

# 3. Start with Netlify Dev
npm run netlify
```

Open http://localhost:8888

## 🌐 Deploy to Production

```bash
# One-time setup
netlify link

# Enable AI Gateway in Netlify dashboard:
# Site Settings → Functions → AI Gateway → Enable

# Deploy
netlify deploy --prod
```

**No API keys needed in production!** AI Gateway handles everything.

## 🐛 Troubleshooting

### "Microphone not working"
- Use Chrome or Edge (Safari doesn't support Web Speech API)
- Allow microphone permissions when prompted
- Check that you're on HTTPS or localhost

### "Claude not responding"
- Local: Check your .env file has ANTHROPIC_API_KEY
- Production: Enable AI Gateway in Netlify dashboard
- Browser console should show any errors

### "Nothing happens when I speak"
- Make sure you're **holding** the button while speaking
- Speak clearly and wait 1 second after finishing
- Check browser console for errors

## 📚 Learn More

- See `SETUP.md` for detailed configuration
- See `IMPLEMENTATION_SUMMARY.md` for architecture details
- See `CLAUDE.md` for command patterns

---

**Have fun editing with your voice!** 🎉
