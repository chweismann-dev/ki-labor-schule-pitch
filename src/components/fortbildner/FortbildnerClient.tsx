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
  icon: React.ReactNode
}

const STATIONS: StationConfig[] = [
  {
    id: 1,
    title: 'Quellenanalyse',
    subtitle: 'Inhalte verstehen · Clustern · Diskutieren',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
      </svg>
    ),
  },
  {
    id: 2,
    title: 'Materialien erstellen',
    subtitle: 'Fortbildungsplan · Handout · Lernziele',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14 2 14 8 20 8"/>
        <line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>
      </svg>
    ),
  },
  {
    id: 3,
    title: 'In der Fortbildung',
    subtitle: 'Evaluation · Präsentation · Workshop',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <rect x="2" y="3" width="20" height="14" rx="2"/>
        <line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>
      </svg>
    ),
  },
]

interface FortbildnerClientProps {
  allItems: ContentItem[]
}

function getReadyStatusMsg(isReady: boolean, hasThema: boolean, hasItems: boolean): string {
  if (isReady) return 'Alles bereit — starte mit Station 1.'
  if (!hasThema && !hasItems) return 'Thema eingeben und Quellen laden, um alle Funktionen zu nutzen.'
  if (!hasThema) return 'Fortbildungsthema noch ausstehend.'
  return 'Quellen laden für bessere Analyseergebnisse (optional).'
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

  const readyStatusMsg = getReadyStatusMsg(isReady, !!thema.trim(), selectedItemIds.length > 0)

  const handleLaborLightConfirm = (ids: string[]): void => {
    selectAllItems(ids)
    setShowKILaborLight(false)
  }

  const openStation = (id: number): void => {
    setActiveStation(id)
    setTimeout(() => {
      document.getElementById(`station-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 80)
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
      <div style={{ background: '#fff', border: '2px solid #2A2623', borderRadius: '14px', overflow: 'hidden', marginBottom: '8px' }}>
        {/* Card header */}
        <div style={{ background: '#2A2623', padding: '14px 20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{
            width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
            background: '#FFFC00', color: '#2A2623', fontWeight: 900, fontSize: '14px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>0</span>
          <div>
            <p style={{ fontWeight: 800, fontSize: '15px', color: '#fff', margin: 0 }}>Vorbereitung</p>
            <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.55)', margin: '2px 0 0' }}>Thema festlegen · Quellen laden</p>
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
              <span style={{ marginLeft: '6px', fontSize: '10px', fontWeight: 400, color: '#6D6766' }}>· empfohlen für Station 1 und 2</span>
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

          {/* Los geht's button */}
          <div style={{ borderTop: '1px solid #E4E0E0', paddingTop: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <p style={{ fontSize: '12px', color: isReady ? '#16a34a' : '#918C8C', margin: 0, fontWeight: isReady ? 700 : 400 }}>
              {readyStatusMsg}
            </p>
            <button
              type="button"
              onClick={() => openStation(1)}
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
              Los geht&apos;s
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <polyline points="6 9 12 15 18 9" style={{ transform: 'rotate(-90deg)', transformOrigin: '12px 12px' }}/>
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Flow arrow */}
      <div style={{ display: 'flex', justifyContent: 'center', padding: '4px 0 4px' }}>
        <svg width="20" height="28" viewBox="0 0 20 28" fill="none">
          <line x1="10" y1="0" x2="10" y2="20" stroke="#E4E0E0" strokeWidth="2"/>
          <polyline points="4,14 10,22 16,14" fill="none" stroke="#E4E0E0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>

      {/* ── Stationen ─────────────────────────────────────────────── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {STATIONS.map((station) => {
          const isActive = activeStation === station.id
          // Status chip text for station header
          let statusChip: { text: string; warn: boolean } | null = null
          if (station.id === 1 && selectedItemIds.length === 0) statusChip = { text: 'Ohne Quellen', warn: true }
          else if (station.id <= 2 && !thema.trim()) statusChip = { text: 'Kein Thema', warn: true }

          return (
            <div key={station.id} id={`station-${station.id}`}>
              <div style={{
                border: `2px solid ${isActive ? '#2A2623' : '#E4E0E0'}`,
                borderRadius: '14px', overflow: 'hidden',
                transition: 'border-color .2s',
                background: '#fff',
              }}>
                {/* Station header */}
                <button
                  type="button"
                  onClick={() => setActiveStation(isActive ? null : station.id)}
                  style={{
                    width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '14px',
                    padding: '16px 20px', background: isActive ? '#2A2623' : '#fff',
                    border: 'none', cursor: 'pointer', transition: 'background .2s',
                  }}
                >
                  <span style={{
                    width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                    background: isActive ? '#FFFC00' : '#F4F3F3',
                    color: '#2A2623', fontWeight: 900, fontSize: '15px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'background .2s',
                  }}>
                    {station.id}
                  </span>

                  <span style={{ color: isActive ? '#FFFC00' : '#6D6766', flexShrink: 0 }}>
                    {station.icon}
                  </span>

                  <div style={{ flex: 1 }}>
                    <p style={{ fontWeight: 800, fontSize: '15px', color: isActive ? '#fff' : '#2A2623', margin: 0 }}>
                      {station.title}
                    </p>
                    <p style={{ fontSize: '11px', color: isActive ? 'rgba(255,255,255,0.6)' : '#6D6766', margin: '2px 0 0' }}>
                      {station.subtitle}
                    </p>
                  </div>

                  {statusChip && !isActive && (
                    <span style={{
                      fontSize: '10px', fontWeight: 600, padding: '2px 8px', borderRadius: '10px',
                      background: statusChip.warn ? '#FEF3C7' : '#dcfce7',
                      color: statusChip.warn ? '#92400e' : '#166534',
                      border: `1px solid ${statusChip.warn ? '#FCD34D' : '#86efac'}`,
                      flexShrink: 0,
                    }}>
                      {statusChip.text}
                    </span>
                  )}

                  <svg
                    width="16" height="16" viewBox="0 0 24 24" fill="none"
                    stroke={isActive ? 'rgba(255,255,255,0.6)' : '#BBB6B5'}
                    strokeWidth="2.5" strokeLinecap="round"
                    style={{ transform: isActive ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform .2s', flexShrink: 0 }}
                  >
                    <polyline points="6 9 12 15 18 9"/>
                  </svg>
                </button>

                {/* Station content */}
                {isActive && (
                  <div style={{ padding: '24px 20px', borderTop: '1px solid #E4E0E0' }}>
                    {station.id === 1 && (
                      <Station1 selectedQuellenItems={selectedQuellenItems} thema={thema} />
                    )}
                    {station.id === 2 && (
                      <Station2 thema={thema} selectedQuellenItems={selectedQuellenItems} />
                    )}
                    {station.id === 3 && <Station3 thema={thema} />}

                    {/* Weiter-Navigation */}
                    {station.id < 3 && (
                      <div style={{ marginTop: '28px', paddingTop: '20px', borderTop: '1px solid #E4E0E0', display: 'flex', justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          onClick={() => openStation(station.id + 1)}
                          style={{
                            display: 'inline-flex', alignItems: 'center', gap: '6px',
                            fontSize: '13px', fontWeight: 700, color: '#fff',
                            background: '#2A2623', border: 'none', borderRadius: '8px',
                            padding: '9px 20px', cursor: 'pointer',
                          }}
                        >
                          Weiter zu Station {station.id + 1}
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                            <polyline points="9 18 15 12 9 6"/>
                          </svg>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Verbindungspfeil zwischen Stationen */}
              {station.id < 3 && (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '2px 0' }}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <line x1="10" y1="0" x2="10" y2="12" stroke="#E4E0E0" strokeWidth="1.5"/>
                    <polyline points="5,8 10,14 15,8" fill="none" stroke="#E4E0E0" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              )}
            </div>
          )
        })}
      </div>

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
