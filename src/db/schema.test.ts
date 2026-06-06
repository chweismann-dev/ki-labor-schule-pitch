import { describe, it, expect } from 'vitest'
import { contentItems, researchSessions, generatedDocuments } from './schema'

describe('schema', () => {
  it('contentItems hat alle Pflichtfelder', () => {
    expect(contentItems).toBeDefined()
    expect(contentItems.id).toBeDefined()
    expect(contentItems.quelle).toBeDefined()
    expect(contentItems.url).toBeDefined()
    expect(contentItems.modul).toBeDefined()
    expect(contentItems.sterne).toBeDefined()
  })

  it('researchSessions hat thema und module', () => {
    expect(researchSessions.thema).toBeDefined()
    expect(researchSessions.module).toBeDefined()
  })

  it('generatedDocuments referenziert researchSessions', () => {
    expect(generatedDocuments.sessionId).toBeDefined()
  })
})
