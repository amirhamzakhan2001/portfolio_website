// Frontend AI service
// Primary path:   calls /api/chat  (Vercel serverless — all providers, keys stay server-side)
// Fallback path:  direct browser calls for OpenAI/Gemini when running plain `npm run dev`
//                 (Claude requires `vercel dev` because Anthropic blocks browser CORS)

import { findResponse } from '../data/chatbotData'

const DIRECT_PROVIDERS = {
  openai: import.meta.env.VITE_OPENAI_API_KEY,
  gemini: import.meta.env.VITE_GEMINI_API_KEY,
  // Claude intentionally excluded — blocked by Anthropic CORS policy
}

const EXPLICIT_PROVIDER = (import.meta.env.VITE_AI_PROVIDER || '').toLowerCase().trim()

// Detect which provider to use for direct browser fallback
function detectDirectProvider() {
  if (EXPLICIT_PROVIDER === 'openai' && DIRECT_PROVIDERS.openai) return 'openai'
  if (EXPLICIT_PROVIDER === 'gemini' && DIRECT_PROVIDERS.gemini) return 'gemini'
  if (DIRECT_PROVIDERS.openai) return 'openai'
  if (DIRECT_PROVIDERS.gemini) return 'gemini'
  return null
}

// ─── Direct browser calls (fallback for local npm run dev) ───────────────────

async function directOpenAI(messages, systemPrompt) {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${DIRECT_PROVIDERS.openai}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [{ role: 'system', content: systemPrompt }, ...messages],
      max_tokens: 400,
      temperature: 0.7,
    }),
  })
  if (!res.ok) throw new Error(`OpenAI ${res.status}`)
  const data = await res.json()
  return { reply: data.choices[0].message.content.trim(), provider: 'openai (direct)' }
}

async function directGemini(messages, systemPrompt) {
  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }))
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${DIRECT_PROVIDERS.gemini}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: { maxOutputTokens: 400, temperature: 0.7 },
      }),
    }
  )
  if (!res.ok) throw new Error(`Gemini ${res.status}`)
  const data = await res.json()
  return { reply: data.candidates[0].content.parts[0].text.trim(), provider: 'gemini (direct)' }
}

// System prompt for direct browser calls
import { ASSISTANT_SYSTEM_PROMPT as BROWSER_SYSTEM_PROMPT } from '../data/assistantProfile.js'

// ─── Main exported function ──────────────────────────────────────────────────

/**
 * Send a chat message and get a response.
 * @param {Array<{role: 'user'|'assistant', content: string}>} messages - conversation history
 * @returns {Promise<{reply: string, provider: string, source: 'api'|'direct'|'fallback'}>}
 */
export async function sendChatMessage(messages) {
  // 1. Try /api/chat serverless function (works on Vercel + vercel dev)
  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages }),
    })

    // 404 means we're on plain npm run dev (no serverless runtime)
    if (res.status === 404) throw new Error('no-api')

    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || `API ${res.status}`)
    }

    const data = await res.json()
    return { ...data, source: 'api' }
  } catch (err) {
    if (err.message !== 'no-api') {
      // Real API error — log but try direct fallback anyway
      console.warn('[aiService] /api/chat failed:', err.message)
    }
  }

  // 2. Direct browser call fallback (local npm run dev with VITE_ keys)
  const directProvider = detectDirectProvider()
  if (directProvider) {
    try {
      let result
      if (directProvider === 'openai') result = await directOpenAI(messages, BROWSER_SYSTEM_PROMPT)
      if (directProvider === 'gemini') result = await directGemini(messages, BROWSER_SYSTEM_PROMPT)
      if (result) return { ...result, source: 'direct' }
    } catch (err) {
      console.warn('[aiService] Direct API call failed:', err.message)
    }
  }

  // 3. Rule-based fallback (always works, no API needed)
  const lastUserMessage = [...messages].reverse().find((m) => m.role === 'user')?.content || ''
  const reply = findResponse(lastUserMessage)
  return { reply, provider: 'rule-based', source: 'fallback' }
}
