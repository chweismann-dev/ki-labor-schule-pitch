import { describe, it, expect } from 'vitest'
import { isGeminiQuotaError } from './quotaError'

describe('isGeminiQuotaError', () => {
  it('erkennt 429 im Fehlertext', () => {
    expect(isGeminiQuotaError(new Error('Request failed with status 429'))).toBe(true)
  })

  it('erkennt RESOURCE_EXHAUSTED', () => {
    expect(isGeminiQuotaError(new Error('[GoogleGenerativeAI Error]: RESOURCE_EXHAUSTED'))).toBe(true)
  })

  it('erkennt quota (case-insensitive)', () => {
    expect(isGeminiQuotaError(new Error('Quota exceeded for this model'))).toBe(true)
    expect(isGeminiQuotaError(new Error('QUOTA limit reached'))).toBe(true)
  })

  it('behandelt Nicht-Fehler-Objekte sicher', () => {
    expect(isGeminiQuotaError(null)).toBe(false)
    expect(isGeminiQuotaError('quota string')).toBe(false)
    expect(isGeminiQuotaError({ message: 'quota' })).toBe(false)
  })

  it('gibt false für andere API-Fehler zurück', () => {
    expect(isGeminiQuotaError(new Error('503 Service Unavailable'))).toBe(false)
    expect(isGeminiQuotaError(new Error('Network error'))).toBe(false)
  })
})
