'use client'

import { useState } from 'react'
import { useLabStore } from '@/store/useLabStore'
import { Station1 } from './Station1'
import { Station2 } from './Station2'
import { Station3 } from './Station3'
import { KILaborLightModal } from './KILaborLightModal'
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

export function FortbildnerClient({ allItems }: FortbildnerClientProps) {
  const [activeStation, setActiveStation] = useState<number | null>(1)
  const [showKILaborLight, setShowKILaborLight] = useState(false)
  const { thema, selectedItemIds, selectAllItems } = useLabStore()

  const selectedQuellenTitles = allItems
    .filter((i) => selectedItemIds.includes(i.id))
    .map((i) => i.quelle)

  const handleLaborLightConfirm = (ids: string[]): void => {
    selectAllItems(ids)
    setShowKILaborLight(false)
  }

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '40px 48px' }}>
      {/* Header */}
      <div style={{ marginBottom: '8px' }}>
        <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '.12em', textTransform: 'uppercase', color: '#918C8C' }}>
          Werkzeugkasten für Fortbildner
        </span>
      </div>
      <h1 style={{ fontSize: '28px', fontWeight: 900, color: '#2A2623', margin: '0 0 6px' }}>
        Fortbildungstools
      </h1>
      <p style={{ fontSize: '14px', color: '#6D6766', marginBottom: '16px', lineHeight: 1.6 }}>
        Drei Stationen für die Vorbereitung, Durchführung und Reflexion von KI-Fortbildungen.
        {selectedItemIds.length > 0
          ? ` ${selectedItemIds.length} Quellen geladen.`
          : ' Lade Quellen für Station 1 oder nutze die Tools ohne Quellenbasis.'}
      </p>

      {/* KI-Labor Light Button */}
      <button
        type="button"
        onClick={() => setShowKILaborLight(true)}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: '12px',
          fontWeight: 600,
          color: '#2A2623',
          background: selectedItemIds.length > 0 ? '#FFFC00' : '#F4F3F3',
          border: `1px solid ${selectedItemIds.length > 0 ? '#FFFC00' : '#E4E0E0'}`,
          borderRadius: '8px',
          padding: '6px 14px',
          cursor: 'pointer',
          marginBottom: '28px',
        }}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        {selectedItemIds.length > 0
          ? `${selectedItemIds.length} Quellen geladen · Ändern`
          : 'Quellen auswählen (KI-Labor Light)'}
      </button>

      {/* Station accordion */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {STATIONS.map((station) => (
          <div
            key={station.id}
            style={{
              border: `2px solid ${activeStation === station.id ? '#2A2623' : '#E4E0E0'}`,
              borderRadius: '14px', overflow: 'hidden',
              transition: 'border-color .2s',
              background: '#fff',
            }}
          >
            {/* Station header — clickable */}
            <button
              type="button"
              onClick={() => setActiveStation(activeStation === station.id ? null : station.id)}
              style={{
                width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '14px',
                padding: '16px 20px', background: activeStation === station.id ? '#2A2623' : '#fff',
                border: 'none', cursor: 'pointer', transition: 'background .2s',
              }}
            >
              {/* Number badge */}
              <span style={{
                width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                background: activeStation === station.id ? '#FFFC00' : '#F4F3F3',
                color: '#2A2623', fontWeight: 900, fontSize: '15px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'background .2s',
              }}>
                {station.id}
              </span>

              {/* Icon */}
              <span style={{ color: activeStation === station.id ? '#FFFC00' : '#6D6766', flexShrink: 0 }}>
                {station.icon}
              </span>

              {/* Text */}
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 800, fontSize: '15px', color: activeStation === station.id ? '#fff' : '#2A2623', margin: 0 }}>
                  {station.title}
                </p>
                <p style={{ fontSize: '11px', color: activeStation === station.id ? 'rgba(255,255,255,0.6)' : '#6D6766', margin: '2px 0 0' }}>
                  {station.subtitle}
                </p>
              </div>

              {/* Chevron */}
              <svg
                width="16" height="16" viewBox="0 0 24 24" fill="none"
                stroke={activeStation === station.id ? 'rgba(255,255,255,0.6)' : '#BBB6B5'}
                strokeWidth="2.5" strokeLinecap="round"
                style={{ transform: activeStation === station.id ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform .2s', flexShrink: 0 }}
              >
                <polyline points="6 9 12 15 18 9"/>
              </svg>
            </button>

            {/* Station content */}
            {activeStation === station.id && (
              <div style={{ padding: '24px 20px', borderTop: '1px solid #E4E0E0' }}>
                {station.id === 1 && (
                  <Station1 selectedQuellenTitles={selectedQuellenTitles} thema={thema} />
                )}
                {station.id === 2 && (
                  <Station2 thema={thema} selectedQuellenTitles={selectedQuellenTitles} />
                )}
                {station.id === 3 && <Station3 thema={thema} />}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* KI-Labor Light Modal */}
      {showKILaborLight && (
        <KILaborLightModal
          allItems={allItems}
          initialSelectedIds={selectedItemIds}
          onConfirm={handleLaborLightConfirm}
          onClose={() => setShowKILaborLight(false)}
        />
      )}
    </div>
  )
}
