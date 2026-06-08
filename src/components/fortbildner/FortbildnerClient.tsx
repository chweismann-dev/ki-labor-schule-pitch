'use client'

import { useState } from 'react'
import { useLabStore } from '@/store/useLabStore'
import { Station1 } from './Station1'
import { Station2 } from './Station2'
import { Station3 } from './Station3'
import { KILaborLightModal } from './KILaborLightModal'
import { MODULE_COLORS } from '@/lib/modules'
import type { ContentItem } from '@/db/schema'

interface StationConfig {
  id: number
  title: string
  subtitle: string
  description: string
  icon: React.ReactNode
}

const STATIONS: StationConfig[] = [
  {
    id: 1,
    title: 'Quellenanalyse',
    subtitle: 'Inhalte verstehen · Clustern · Diskutieren',
    description: 'Kernaussagen analysieren, Diskussionsfragen generieren und Quellen thematisch clustern.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
      </svg>
    ),
  },
  {
    id: 2,
    title: 'Materialien erstellen',
    subtitle: 'Fortbildungsplan · Handout · Prompts',
    description: 'Strukturierten Fortbildungsplan und Teilnehmer-Handout auf Basis deiner Quellen generieren.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14 2 14 8 20 8"/>
        <line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>
      </svg>
    ),
  },
  {
    id: 3,
    title: 'In der Fortbildung',
    subtitle: 'Lernziele · Evaluation · Workshop-Prompts',
    description: 'SMART-Lernziele formulieren, Evaluationsbögen erstellen und Workshop-Prompts generieren.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <rect x="2" y="3" width="20" height="14" rx="2"/>
        <line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>
      </svg>
    ),
  },
]

interface FortbildnerClientProps {
  allItems: ContentItem[]
}

function getReadyStatusMsg(isReady: boolean, hasThema: boolean): string {
  if (isReady) return 'Vorbereitung abgeschlossen — wähle ein Werkzeug.'
  if (!hasThema) return 'Fortbildungsthema eingeben, um die Werkzeuge zu nutzen.'
  return 'Quellen laden für bessere Ergebnisse in Analyse und Materialerstellung (optional).'
}

function CheckIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  )
}

export function FortbildnerClient({ allItems }: FortbildnerClientProps) {
  const [activeStation, setActiveStation] = useState<number | null>(null)
  const [showKILaborLight, setShowKILaborLight] = useState(false)
  const { thema, setThema, selectedItemIds, selectAllItems } = useLabStore()

  const selectedItems = allItems.filter((i) => selectedItemIds.includes(i.id))
  const selectedQuellenItems = selectedItems.map((i) => ({ quelle: i.quelle, zusammenfassung: i.zusammenfassung, modul: i.modul }))
  const selectedModuleIds = [...new Set(selectedItems.map((i) => i.modul))].sort()

  const isReady = !!thema.trim() && selectedItemIds.length > 0
  const readyStatusMsg = getReadyStatusMsg(isReady, !!thema.trim())

  const handleLaborLightConfirm = (ids: string[]): void => {
    selectAllItems(ids)
    setShowKILaborLight(false)
  }

  const scrollToTools = (): void => {
    setTimeout(() => {
      document.getElementById('tools-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 80)
  }

  const handleSelectStation = (id: number): void => {
    const next = activeStation === id ? null : id
    setActiveStation(next)
    if (next !== null) {
      setTimeout(() => {
        document.getElementById('station-content')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 80)
    }
  }

  return (
    <div style={{ maxWidth: '860px', margin: '0 auto', padding: '40px 48px' }}>

      {/* Page header */}
      <div style={{ marginBottom: '8px' }}>
        <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '.12em', textTransform: 'uppercase', color: '#918C8C' }}>
          Werkzeugkasten für Fortbildner
        </span>
      </div>
      <h1 style={{ fontSize: '28px', fontWeight: 900, color: '#2A2623', margin: '0 0 4px' }}>
        Fortbildungstools
      </h1>
      <p style={{ fontSize: '14px', color: '#6D6766', marginBottom: '32px', lineHeight: 1.6 }}>
        Bereite KI-Fortbildungen vor, erstelle Materialien und führe sie durch — unterstützt von LAbbI.
      </p>

      {/* ── Vorbereitung ──────────────────────────────────────────── */}
      <div style={{ background: '#fff', border: '2px solid #2A2623', borderRadius: '14px', overflow: 'hidden', marginBottom: '24px' }}>
        <div style={{ background: '#2A2623', padding: '14px 20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{
            width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
            background: '#FFFC00', color: '#2A2623', fontWeight: 900, fontSize: '14px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
          </span>
          <div>
            <p style={{ fontWeight: 800, fontSize: '15px', color: '#fff', margin: 0 }}>Vorbereitung</p>
            <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.55)', margin: '2px 0 0' }}>
              Für alle Werkzeuge erforderlich · Thema festlegen · Quellen laden
            </p>
          </div>
          {isReady && (
            <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: 700, color: '#FFFC00' }}>
              <CheckIcon /> Bereit
            </span>
          )}
        </div>

        <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {/* Thema */}
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#2A2623', marginBottom: '6px' }}>
              Fortbildungsthema
              {!thema.trim() && (
                <span style={{ marginLeft: '6px', fontSize: '10px', fontWeight: 600, color: '#dc2626' }}>· Pflichtfeld</span>
              )}
            </label>
            <input
              type="text"
              value={thema}
              onChange={(e) => setThema(e.target.value)}
              placeholder="z.B. KI-Tools kritisch beurteilen im Unterricht"
              style={{
                width: '100%', fontSize: '14px', fontWeight: thema ? 600 : 400,
                border: `1.5px solid ${thema.trim() ? '#2A2623' : '#E4E0E0'}`,
                borderRadius: '8px', padding: '10px 12px', color: '#2A2623',
                boxSizing: 'border-box', outline: 'none',
                background: thema ? '#fff' : '#FAFAF9',
              }}
            />
          </div>

          {/* Quellen */}
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#2A2623', marginBottom: '6px' }}>
              Quellen aus der Wissensdatenbank
              <span style={{ marginLeft: '6px', fontSize: '10px', fontWeight: 400, color: '#6D6766' }}>· empfohlen für Quellenanalyse und Materialerstellung</span>
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setShowKILaborLight(true)}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '6px',
                  fontSize: '13px', fontWeight: 700, color: '#2A2623',
                  background: selectedItemIds.length > 0 ? '#FFFC00' : '#F4F3F3',
                  border: `1.5px solid ${selectedItemIds.length > 0 ? '#2A2623' : '#E4E0E0'}`,
                  borderRadius: '8px', padding: '8px 16px', cursor: 'pointer',
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
                {selectedItemIds.length > 0 ? `${selectedItemIds.length} Quellen geladen · Ändern` : 'Quellen auswählen'}
              </button>
              {selectedItemIds.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '11px', color: '#16a34a', fontWeight: 600 }}>
                    <CheckIcon /> {selectedItemIds.length} Quellen
                  </span>
                  {selectedModuleIds.map((m) => (
                    <span key={m} style={{
                      fontSize: '9px', fontWeight: 800, padding: '2px 7px', borderRadius: '6px',
                      background: MODULE_COLORS[m] ?? '#47403C', color: '#fff',
                    }}>{m}</span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Status + Weiter-Button */}
          <div style={{ borderTop: '1px solid #E4E0E0', paddingTop: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <p style={{ fontSize: '12px', color: isReady ? '#16a34a' : '#918C8C', margin: 0, fontWeight: isReady ? 700 : 400 }}>
              {readyStatusMsg}
            </p>
            <button
              type="button"
              onClick={scrollToTools}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '6px',
                fontSize: '13px', fontWeight: 700, color: '#2A2623',
                background: thema.trim() ? '#FFFC00' : '#E4E0E0',
                border: 'none', borderRadius: '8px', padding: '8px 18px',
                cursor: thema.trim() ? 'pointer' : 'default',
                flexShrink: 0,
              }}
              disabled={!thema.trim()}
            >
              Werkzeug wählen
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <polyline points="6 9 12 15 18 9"/>
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* ── Tool-Auswahl ───────────────────────────────────────────── */}
      <div style={{ marginBottom: '12px' }}>
        <p style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: '#918C8C', margin: 0 }}>
          Werkzeuge — frei wählbar nach Vorbereitung
        </p>
      </div>

      <div id="tools-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '16px' }}>
        {STATIONS.map((station) => {
          const isActive = activeStation === station.id
          let statusChip: { text: string } | null = null
          if (!thema.trim()) statusChip = { text: 'Thema fehlt' }
          else if (station.id === 1 && selectedItemIds.length === 0) statusChip = { text: 'Ohne Quellen' }

          return (
            <button
              key={station.id}
              type="button"
              onClick={() => handleSelectStation(station.id)}
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'flex-start',
                gap: '0', padding: '16px',
                background: isActive ? '#2A2623' : '#fff',
                border: `2px solid ${isActive ? '#2A2623' : '#E4E0E0'}`,
                borderRadius: '14px', cursor: 'pointer',
                textAlign: 'left', transition: 'border-color .2s, background .2s',
              }}
              onMouseEnter={(e) => { if (!isActive) (e.currentTarget as HTMLButtonElement).style.borderColor = '#2A2623' }}
              onMouseLeave={(e) => { if (!isActive) (e.currentTarget as HTMLButtonElement).style.borderColor = '#E4E0E0' }}
            >
              {/* Icon */}
              <div style={{
                width: 40, height: 40, borderRadius: '10px', flexShrink: 0,
                background: isActive ? '#FFFC00' : '#F4F3F3',
                color: isActive ? '#2A2623' : '#6D6766',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: '12px', transition: 'background .2s',
              }}>
                {station.icon}
              </div>

              {/* Title + subtitle */}
              <p style={{ fontWeight: 800, fontSize: '13px', color: isActive ? '#fff' : '#2A2623', margin: '0 0 3px', lineHeight: 1.3 }}>
                {station.title}
              </p>
              <p style={{ fontSize: '10px', color: isActive ? 'rgba(255,255,255,0.55)' : '#6D6766', margin: '0 0 8px', lineHeight: 1.4 }}>
                {station.subtitle}
              </p>
              <p style={{ fontSize: '11px', color: isActive ? 'rgba(255,255,255,0.7)' : '#47403C', margin: 0, lineHeight: 1.5, flex: 1 }}>
                {station.description}
              </p>

              {/* Status chip */}
              {statusChip && !isActive && (
                <span style={{
                  marginTop: '10px', fontSize: '9px', fontWeight: 700, padding: '2px 7px', borderRadius: '8px',
                  background: '#FEF3C7', color: '#92400e', border: '1px solid #FCD34D',
                }}>
                  {statusChip.text}
                </span>
              )}

              {/* Active indicator */}
              {isActive && (
                <span style={{
                  marginTop: '10px', fontSize: '9px', fontWeight: 700, padding: '2px 7px', borderRadius: '8px',
                  background: '#FFFC00', color: '#2A2623',
                }}>
                  Geöffnet
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* ── Aktiver Station-Inhalt ─────────────────────────────────── */}
      {activeStation !== null && (
        <div
          id="station-content"
          style={{
            background: '#fff', border: '2px solid #2A2623',
            borderRadius: '14px', overflow: 'hidden',
          }}
        >
          {/* Content header */}
          <div style={{ background: '#2A2623', padding: '12px 20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: 32, height: 32, borderRadius: '8px', background: '#FFFC00',
              color: '#2A2623', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>
              {STATIONS.find((s) => s.id === activeStation)?.icon}
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontWeight: 800, fontSize: '14px', color: '#fff', margin: 0 }}>
                {STATIONS.find((s) => s.id === activeStation)?.title}
              </p>
              <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.5)', margin: '1px 0 0' }}>
                {STATIONS.find((s) => s.id === activeStation)?.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveStation(null)}
              style={{
                background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: '8px', padding: '5px 10px', cursor: 'pointer',
                fontSize: '11px', fontWeight: 600, color: 'rgba(255,255,255,0.6)',
                display: 'flex', alignItems: 'center', gap: '4px',
              }}
            >
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
              Schließen
            </button>
          </div>

          {/* Station content */}
          <div style={{ padding: '24px 20px' }}>
            {activeStation === 1 && (
              <Station1 selectedQuellenItems={selectedQuellenItems} thema={thema} />
            )}
            {activeStation === 2 && (
              <Station2 thema={thema} selectedQuellenItems={selectedQuellenItems} />
            )}
            {activeStation === 3 && <Station3 thema={thema} />}
          </div>
        </div>
      )}

      {/* KI-Labor Light Modal */}
      {showKILaborLight && (
        <KILaborLightModal
          allItems={allItems}
          initialSelectedIds={selectedItemIds}
          thema={thema}
          onConfirm={handleLaborLightConfirm}
          onClose={() => setShowKILaborLight(false)}
        />
      )}
    </div>
  )
}
