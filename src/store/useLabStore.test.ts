import { describe, it, expect, beforeEach } from 'vitest'
import { useLabStore } from './useLabStore'

describe('useLabStore', () => {
  beforeEach(() => {
    useLabStore.setState({
      step: 1, thema: '', selectedModules: [], sessionId: null, isLabiOpen: false,
    })
  })

  it('startet auf Schritt 1', () => {
    expect(useLabStore.getState().step).toBe(1)
  })

  it('toggleModule fügt Modul hinzu und entfernt es wieder', () => {
    useLabStore.getState().toggleModule('M1')
    expect(useLabStore.getState().selectedModules).toContain('M1')
    useLabStore.getState().toggleModule('M1')
    expect(useLabStore.getState().selectedModules).not.toContain('M1')
  })

  it('reset setzt alles zurück', () => {
    useLabStore.getState().setThema('Test')
    useLabStore.getState().toggleModule('M3')
    useLabStore.getState().reset()
    expect(useLabStore.getState().thema).toBe('')
    expect(useLabStore.getState().selectedModules).toHaveLength(0)
  })
})
