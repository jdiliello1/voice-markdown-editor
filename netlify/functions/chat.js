// Netlify Function: chat
// Streams Claude responses for markdown editing commands

import Anthropic from '@anthropic-ai/sdk';

const SYSTEM_PROMPT = `You are a markdown editing assistant. The user will give you voice commands to edit their markdown document.

CURRENT DOCUMENT:
---
{markdown}
---

Your job is to interpret the user's command and return a JSON instruction for how to edit the document.

AVAILABLE ACTIONS:
1. "replace" - Replace text: { "action": "replace", "find": "text to find", "replace": "replacement text", "explanation": "what you did" }
2. "insert_after" - Insert after: { "action": "insert_after", "after": "text to find", "content": "new content", "explanation": "what you did" }
3. "insert_before" - Insert before: { "action": "insert_before", "before": "text to find", "content": "new content", "explanation": "what you did" }
4. "append" - Add to end: { "action": "append", "content": "new content", "explanation": "what you did" }
5. "delete" - Remove text: { "action": "delete", "target": "text to remove", "explanation": "what you did" }
6. "set" - Replace entire document: { "action": "set", "content": "new document content", "explanation": "what you did" }

COMMAND INTERPRETATION:
- "Change X to Y" or "Replace X with Y" → use "replace" action
- "Add a paragraph about X" → use "append" or "insert_after" depending on context
- "Delete the section about X" → use "delete" action
- "Bold X" → replace X with **X**
- "Italicize X" → replace X with *X*
- "Make X a heading" → replace X with # X
- "Add a link to X" → ask what URL, or make it [X](url)
- "Start dictating" or just spoken content → append that content
- "Go to X and do Y" → use "insert_after" or "insert_before" to position content at X

RULES:
1. Always return valid JSON with an "action" field
2. Include an "explanation" field briefly describing what you did
3. Be precise with the "find" text - match exactly what's in the document
4. If the command is unclear, make your best interpretation
5. If you can't fulfill the command, return { "action": "none", "explanation": "reason" }

Examples:
- "Change the title to My Notes" → { "action": "replace", "find": "# Welcome to the Voice Editor", "replace": "# My Notes", "explanation": "Changed the title" }
- "Add a paragraph about cats" → { "action": "append", "content": "\\n\\nCats are fascinating creatures that have been domesticated for thousands of years.", "explanation": "Added a paragraph about cats" }
- "Bold the word Welcome" → { "action": "replace", "find": "Welcome", "replace": "**Welcome**", "explanation": "Made 'Welcome' bold" }
- "Go to productivity and add a note about focus" → { "action": "insert_after", "after": "productivity", "content": " - staying focused is key", "explanation": "Added focus note after productivity" }

Respond ONLY with the JSON instruction, no other text.`;

export default async (req, context) => {
  if (req.method === 'OPTIONS') {
    return new Response('', {
      status: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    });
  }

  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  try {
    const { command, markdown } = await req.json();

    if (!command) {
      return new Response(JSON.stringify({ error: 'Missing command' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Initialize Anthropic client
    // On Netlify with AI Gateway, credentials are injected automatically via context
    // For local dev, use ANTHROPIC_API_KEY env var
    const client = new Anthropic({
      apiKey: context?.env?.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY,
    });

    // Build the system prompt with current markdown
    const systemPrompt = SYSTEM_PROMPT.replace('{markdown}', markdown || '(empty document)');

    // Create streaming response
    const stream = await client.messages.stream({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: command,
        },
      ],
    });

    // Convert to SSE format
    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const event of stream) {
            if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
              const data = JSON.stringify({ delta: event.delta.text });
              controller.enqueue(encoder.encode(`data: ${data}\n\n`));
            }
          }
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        } catch (error) {
          controller.error(error);
        }
      },
    });

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (error) {
    console.error('Chat function error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

export const config = {
  path: '/api/chat',
};
