// Vercel Serverless Function — /api/chat
// Handles OpenAI, Gemini, and Claude. API keys never reach the browser.

import { ASSISTANT_SYSTEM_PROMPT as SYSTEM_PROMPT } from '../src/data/assistantProfile.js'

// ─── Provider implementations ────────────────────────────────────────────────

async function callOpenAI(messages, apiKey) {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
      max_tokens: 400,
      temperature: 0.7,
    }),
  })
  if (!res.ok) throw new Error(`OpenAI error: ${res.status}`)
  const data = await res.json()
  return data.choices[0].message.content.trim()
}

async function callGemini(messages, apiKey) {
  // Build Gemini conversation format
  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }))
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents,
        generationConfig: { maxOutputTokens: 400, temperature: 0.7 },
      }),
    }
  )
  if (!res.ok) throw new Error(`Gemini error: ${res.status}`)
  const data = await res.json()
  return data.candidates[0].content.parts[0].text.trim()
}

async function callClaude(messages, apiKey) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 400,
      system: SYSTEM_PROMPT,
      messages,
    }),
  })
  if (!res.ok) throw new Error(`Claude error: ${res.status}`)
  const data = await res.json()
  return data.content[0].text.trim()
}

// ─── Auto-detect provider ────────────────────────────────────────────────────

function detectProvider() {
  // Explicit override takes highest priority
  const explicit = (process.env.AI_PROVIDER || '').toLowerCase().trim()
  if (explicit === 'openai' && process.env.OPENAI_API_KEY) return 'openai'
  if (explicit === 'gemini' && process.env.GEMINI_API_KEY) return 'gemini'
  if (explicit === 'claude' && process.env.CLAUDE_API_KEY) return 'claude'

  // Auto-detect by which key is present (priority: openai > gemini > claude)
  if (process.env.OPENAI_API_KEY) return 'openai'
  if (process.env.GEMINI_API_KEY) return 'gemini'
  if (process.env.CLAUDE_API_KEY) return 'claude'

  return null
}

// ─── Serverless handler ──────────────────────────────────────────────────────

export default async function handler(req, res) {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') return res.status(200).end()

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { messages } = req.body || {}
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'messages array required' })
  }

  const provider = detectProvider()
  if (!provider) {
    return res.status(503).json({ error: 'No AI provider configured. Set an API key in environment variables.' })
  }

  try {
    let reply
    switch (provider) {
      case 'openai':
        reply = await callOpenAI(messages, process.env.OPENAI_API_KEY)
        break
      case 'gemini':
        reply = await callGemini(messages, process.env.GEMINI_API_KEY)
        break
      case 'claude':
        reply = await callClaude(messages, process.env.CLAUDE_API_KEY)
        break
    }
    return res.status(200).json({ reply, provider })
  } catch (err) {
    console.error(`[chat] ${provider} error:`, err.message)
    return res.status(500).json({ error: err.message })
  }
}
