import { PROFILE } from './profile.js'
import { PROJECTS } from './projects.js'
import { PROFILE_SUMMARY, EDUCATION_SUMMARY, EXPERIENCE_SUMMARY, RESEARCH_SUMMARY, SKILLS_SUMMARY } from './assistantProfile.js'

// Smart rule-based chatbot data for "Ask Amir.AI"
// Upgrade to real API by setting VITE_OPENAI_KEY or VITE_CLAUDE_KEY in .env

export const botPersonality = {
  name: 'Amir.AI',
  avatar: 'AHK',
  greeting: "Salam! I'm Amir.AI — I can help you explore Amir Hamza Khan’s professional profile. Ask me about his work, skills, projects, or anything professional. What would you like to know?",
  offTopic: [
    "I can only answer questions about Amir Hamza Khan. Try asking about his projects, skills, or experience!",
    "That's outside what I know. Ask me about Amir's work in AI/ML, his projects, or how to contact him.",
    "Interesting question, but I'm specialized in Amir's professional profile. What would you like to know about him?",
  ],
  thinking: ['Thinking...', 'Let me check...', 'Processing...', 'One moment...'],
}

export const qaDatabase = [
  { patterns: ['research interests', 'phd', 'research', 'accessibility', 'fairness', 'healthcare'], answer: RESEARCH_SUMMARY },
  { patterns: ['resume', 'cv', 'download'], answer: `View Amir's current resume on Google Drive: ${PROFILE.resumeUrl}` },
  { patterns: ['education', 'degree', 'university', 'cgpa'], answer: EDUCATION_SUMMARY },
  { patterns: ['experience', 'work', 'job', 'eyas', 'outlier'], answer: EXPERIENCE_SUMMARY },
  { patterns: ['skills', 'technical', 'stack'], answer: SKILLS_SUMMARY },
  ...PROJECTS.map(p => ({ patterns: [p.id, p.name, p.title.toLowerCase()], answer: `${p.title}: ${p.approach} ${p.result} ${p.links.map(l => `${l.label}: ${l.url}`).join(' | ')}` })),
  { patterns: ['projects', 'built'], answer: `Featured work: ${PROJECTS.map(p => p.title).join('; ')}.` },
  { patterns: ['github', 'repository', 'open source'], answer: `GitHub: ${PROFILE.githubUrl}. FEHM: ${PROFILE.githubUrl}/fehm.` },
  { patterns: ['contact', 'email', 'hire', 'available'], answer: `Email: amirhamzakhan2001@gmail.com. LinkedIn: ${PROFILE.linkedinUrl}. Open to engineering roles, research collaborations and PhD opportunities.` },
  { patterns: ['who is amir', 'about amir', 'introduce', 'amir hamza khan'], answer: PROFILE_SUMMARY },
]

// Name variants that all refer to Amir Hamza Khan
const NAME_VARIANTS = ['amir hamza khan', 'amir hamza', 'hamza khan', 'amir', 'hamza', 'khan']

// Find best matching response
export function findResponse(input) {
  const lower = input.toLowerCase().trim()

  // Normalize: replace any name variant with 'amir' so patterns always match
  let normalized = lower
  for (const name of NAME_VARIANTS) {
    normalized = normalized.split(name).join('amir')
  }

  // Check all patterns against both original and normalized input
  let bestMatch = null
  let bestScore = 0

  for (const qa of qaDatabase) {
    for (const pattern of qa.patterns) {
      const words = pattern.split(' ')
      let score = 0
      for (const word of words) {
        if (normalized.includes(word) || lower.includes(word)) score++
      }
      const normalizedScore = score / words.length
      if (normalizedScore > bestScore && score > 0) {
        bestScore = normalizedScore
        bestMatch = qa
      }
    }
  }

  // Threshold: at least 30% pattern match
  if (bestMatch && bestScore >= 0.3) {
    return bestMatch.answer
  }

  // Off-topic fallback
  const fallbacks = botPersonality.offTopic
  return fallbacks[Math.floor(Math.random() * fallbacks.length)]
}
