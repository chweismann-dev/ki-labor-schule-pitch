import { GoogleGenerativeAI, type GenerativeModel } from '@google/generative-ai'

if (!process.env.GEMINI_API_KEY) {
  throw new Error('GEMINI_API_KEY fehlt in den Umgebungsvariablen')
}

export const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)

export const MODEL_ID = 'gemini-2.5-flash'

// Navigation und kurze Erklärungen (general, module)
export const DEFAULT_GENERATION_CONFIG = {
  maxOutputTokens: 2048,
} as const

// Alle inhaltsgenerierenden Kontexte: Analyse, Fortbildungsplan, Dokumente
// Gemini 2.5 Flash unterstützt bis 65 536 Output-Tokens — 8192 deckt jeden realistischen Plan ab
export const CONTENT_GENERATION_CONFIG = {
  maxOutputTokens: 8192,
} as const

function classifyGeminiError(err: unknown): { isOverloaded: boolean; isQuota: boolean } {
  const msg = err instanceof Error ? err.message : String(err)
  return {
    isOverloaded: msg.includes('503') || msg.includes('overloaded') || msg.includes('high demand'),
    isQuota: msg.includes('429') || msg.includes('quota') || msg.includes('RESOURCE_EXHAUSTED'),
  }
}

export function friendlyGeminiError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err)
  const { isOverloaded, isQuota } = classifyGeminiError(err)
  if (isOverloaded) return 'LAbbI ist gerade überlastet — bitte in 1–2 Minuten nochmal versuchen.'
  if (isQuota) return 'Das API-Kontingent ist aufgebraucht — bitte später nochmal versuchen.'
  if (msg.includes('fetch') || msg.includes('network') || msg.includes('ECONNREFUSED')) {
    return 'Verbindungsproblem — bitte Internetverbindung prüfen.'
  }
  return 'Unbekannter Fehler beim KI-Aufruf — bitte später nochmal versuchen.'
}

export async function withStreamRetry<T>(
  fn: () => Promise<T>,
  maxAttempts = 3,
): Promise<T> {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn()
    } catch (err) {
      const { isOverloaded } = classifyGeminiError(err)
      if (attempt < maxAttempts && isOverloaded) {
        await new Promise((r) => setTimeout(r, attempt * 1000))
        continue
      }
      throw err
    }
  }
  throw new Error('Max attempts exceeded')
}

export async function callGeminiWithRetry(
  model: GenerativeModel,
  prompt: string,
  maxAttempts = 3,
): Promise<string> {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const result = await model.generateContent(prompt)
      return result.response.text()
    } catch (err) {
      const { isOverloaded, isQuota } = classifyGeminiError(err)
      if (attempt < maxAttempts && (isOverloaded || isQuota)) {
        const delay = Math.min(30_000, attempt * 2_000 * (0.5 + Math.random()))
        await new Promise((r) => setTimeout(r, delay))
        continue
      }
      throw err
    }
  }
  throw new Error('Max attempts exceeded')
}
