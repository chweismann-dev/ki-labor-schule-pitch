import { describe, it, expect } from 'vitest'
import { mapModul, mapKategorie, mapMaterialform, mapSterne } from './seed'

describe('seed mappers', () => {
  it('mapModul konvertiert "Modul 1" zu "M1"', () => {
    expect(mapModul('Modul 1')).toBe('M1')
    expect(mapModul('Modul 8')).toBe('M8')
  })

  it('mapKategorie erkennt alle 5 Kategorien', () => {
    expect(mapKategorie('📌 Handlungsrahmen (verbindlich)')).toBe('Handlungsrahmen')
    expect(mapKategorie('🔬 Evidenzbasiert (wissenschaftlich)')).toBe('Evidenzbasiert')
    expect(mapKategorie('✅ Qualitätsgesichert (redaktionell)')).toBe('Qualitaetsgesichert')
    expect(mapKategorie('💡 Perspektivgebend (Impulse)')).toBe('Perspektivgebend')
    expect(mapKategorie('🛠️ Praxiserprobt (Feldwissen)')).toBe('Praxiserprobt')
    // Auch mit führenden Leerzeichen und ohne Emojis (echte Excel-Werte)
    expect(mapKategorie(' Handlungsrahmen (verbindlich)')).toBe('Handlungsrahmen')
    expect(mapKategorie(' Evidenzbasiert (wissenschaftlich)')).toBe('Evidenzbasiert')
    expect(mapKategorie('✅ Qualitätsgesichert (redaktionell)')).toBe('Qualitaetsgesichert')
    expect(mapKategorie(' Perspektivgebend (Impulse)')).toBe('Perspektivgebend')
    expect(mapKategorie('️ Praxiserprobt (Feldwissen)')).toBe('Praxiserprobt')
  })

  it('mapMaterialform erkennt alle Typen', () => {
    expect(mapMaterialform('📄 pdf (Dokument)')).toBe('PDF')
    expect(mapMaterialform('🔗 Link')).toBe('Link')
    expect(mapMaterialform('🎬 Video')).toBe('Video')
    expect(mapMaterialform('🎙️ Podcast')).toBe('Podcast')
    // Echte Excel-Werte mit führenden Leerzeichen
    expect(mapMaterialform(' pdf (Dokument)')).toBe('PDF')
    expect(mapMaterialform(' Link')).toBe('Link')
    expect(mapMaterialform(' Video')).toBe('Video')
    expect(mapMaterialform('️ Podcast')).toBe('Podcast')
  })

  it('mapSterne zählt Sternzeichen', () => {
    expect(mapSterne('⭐⭐⭐')).toBe(3)
    expect(mapSterne('⭐⭐⭐⭐')).toBe(4)
    expect(mapSterne('⭐⭐⭐⭐⭐')).toBe(5)
  })
})
