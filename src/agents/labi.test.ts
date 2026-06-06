import { describe, it, expect, vi } from 'vitest'

vi.mock('@/lib/gemini', () => ({
  genAI: { getGenerativeModel: vi.fn() },
  MODEL_ID: 'gemini-flash-latest',
}))

import { buildSystemPrompt } from './labi'

describe('buildSystemPrompt', () => {
  it('enthält LAbbI-Identität', () => {
    const prompt = buildSystemPrompt({ context: 'general' })
    expect(prompt).toContain('LAbbI')
    expect(prompt).toContain('Deutsch')
  })

  it('enthält Modul-Kontext wenn angegeben', () => {
    const prompt = buildSystemPrompt({ context: 'module', moduleId: 'M3' })
    expect(prompt).toContain('M3')
  })

  it('enthält Recherche-Kontext wenn angegeben', () => {
    const prompt = buildSystemPrompt({ context: 'research', thema: 'KI und Bewertung' })
    expect(prompt).toContain('KI und Bewertung')
  })
})
