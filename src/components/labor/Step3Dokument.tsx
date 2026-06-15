'use client'

import { useState } from 'react'
import { useLabStore } from '@/store/useLabStore'
import type { ContentItem } from '@/db/schema'
import { MODULE_COLORS } from '@/lib/modules'
import { DocPreviewModal } from './DocPreviewModal'

type DocTyp = 'Literaturuebersicht' | 'OnePager' | 'Fortbildungsplan'

const DOC_OPTIONS: { value: DocTyp; label: string; desc: string; icon: string }[] = [
  {
    value: 'Literaturuebersicht',
    label: 'Literaturübersicht',
    desc: 'Tabellarische PDF-Tabelle aller Quellen (APA-7) mit KI-generierter thematischer Einleitung',
    icon: 'table',
  },
  {
    value: 'OnePager',
    label: 'OnePager',
    desc: 'Einseitige Zusammenfassung mit KI-generierten Kernaussagen und Quellenübersicht nach Modul',
    icon: 'file',
  },
  {
    value: 'Fortbildungsplan',
    label: 'Fortbildungsplan',
    desc: 'KI-generierter Plan mit Lernzielen, Zeitstruktur und methodischen Hinweisen plus Quellenübersicht',
    icon: 'calendar',
  },
]

function DocIcon({ type, size = 20 }: { type: string; size?: number }) {
  const s = `${size}`
  if (type === 'table') return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <rect x="3" y="3" width="18" height="18" rx="2"/>
      <line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/>
      <line x1="9" y1="3" x2="9" y2="21"/>
    </svg>
  )
  if (type === 'calendar') return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/>
      <line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
    </svg>
  )
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
      <polyline points="14 2 14 8 20 8"/>
    </svg>
  )
}

interface Step3Props {
  allItems: ContentItem[]
}

export function Step3Dokument({ allItems }: Step3Props) {
  const { thema, selectedItemIds, sessionId, setStep, reset } = useLabStore()
  const [docTyp, setDocTyp] = useState<DocTyp>('Literaturuebersicht')
  const [previewOpen, setPreviewOpen] = useState(false)

  const selectedItems = allItems.filter((i) => selectedItemIds.includes(i.id))
  const canPreview = selectedItems.length > 0 && !!sessionId

  return (
    <>
      <div className="flex flex-col md:grid md:grid-cols-[1fr_360px] gap-7 items-start">

        {/* LEFT — source list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              onClick={() => setStep(2)}
              style={{ fontSize: '12px', color: '#6D6766', background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="15 18 9 12 15 6"/></svg>
              Quellen bearbeiten
            </button>
            <h2 style={{ fontSize: '17px', fontWeight: 800, color: '#2A2623', margin: 0 }}>
              {selectedItems.length} Quelle{selectedItems.length !== 1 ? 'n' : ''} ausgewählt
            </h2>
          </div>

          <div style={{ background: '#fff', border: '1px solid #E4E0E0', borderRadius: '14px', overflow: 'hidden' }}>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid #E4E0E0', background: '#F4F3F3', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#6D6766" strokeWidth="2" strokeLinecap="round" style={{ flexShrink: 0 }}>
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
              </svg>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#2A2623', flexShrink: 0 }}>Ausgewählte Quellen</span>
              {thema && <span style={{ fontSize: '11px', color: '#6D6766', marginLeft: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>· {thema.length > 30 ? `${thema.slice(0, 30)}…` : thema}</span>}
            </div>
            <div style={{ maxHeight: '420px', overflowY: 'auto', padding: '8px' }}>
              {selectedItems.length === 0 ? (
                <p style={{ textAlign: 'center', color: '#918C8C', fontSize: '13px', padding: '24px' }}>
                  Keine Quellen ausgewählt. Bitte zurück zu Schritt 2.
                </p>
              ) : (
                selectedItems.map((item, i) => (
                  <div key={item.id} style={{ display: 'flex', gap: '10px', padding: '8px', borderRadius: '8px', background: i % 2 === 0 ? '#F4F3F3' : '#fff', alignItems: 'flex-start' }}>
                    <span style={{ fontSize: '10px', color: '#918C8C', fontWeight: 600, minWidth: '22px', textAlign: 'right', marginTop: '2px' }}>{i + 1}.</span>
                    <span style={{ background: MODULE_COLORS[item.modul] ?? '#47403C', color: '#fff', fontSize: '9px', fontWeight: 800, padding: '1px 6px', borderRadius: '6px', flexShrink: 0, marginTop: '2px' }}>{item.modul}</span>
                    <span style={{ fontSize: '11px', color: '#47403C', lineHeight: 1.5, flex: 1 }}>{item.quelle}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Info box */}
          <div style={{ background: '#F4F3F3', borderRadius: '10px', padding: '12px 14px', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6D6766" strokeWidth="2" strokeLinecap="round" style={{ flexShrink: 0, marginTop: '1px' }}>
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            <p style={{ fontSize: '11px', color: '#6D6766', lineHeight: 1.55, margin: 0 }}>
              LAbbI generiert den Dokumentinhalt passend zum gewählten Typ. Du siehst eine Vorschau und kannst den Text per Chat anpassen — erst dann lädst du das PDF herunter.
            </p>
          </div>
        </div>

        {/* RIGHT — doc type + preview button */}
        <div className="md:sticky md:top-[100px] flex flex-col gap-[14px]">
          <div style={{ background: '#fff', border: '2px solid #2A2623', borderRadius: '16px', overflow: 'hidden' }}>
            <div style={{ background: '#2A2623', padding: '14px 16px' }}>
              <p style={{ color: '#fff', fontWeight: 700, fontSize: '14px', margin: 0 }}>Dokumenttyp wählen</p>
            </div>
            <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {DOC_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setDocTyp(opt.value)}
                  style={{
                    textAlign: 'left', display: 'flex', alignItems: 'flex-start', gap: '12px',
                    padding: '12px', borderRadius: '10px', cursor: 'pointer',
                    border: `2px solid ${docTyp === opt.value ? '#FFFC00' : '#E4E0E0'}`,
                    background: docTyp === opt.value ? '#FFFC0015' : '#fff',
                    transition: 'all .15s',
                  }}
                >
                  <span style={{ color: docTyp === opt.value ? '#2A2623' : '#6D6766', marginTop: '1px', flexShrink: 0 }}>
                    <DocIcon type={opt.icon} size={18} />
                  </span>
                  <div>
                    <p style={{ fontWeight: 700, fontSize: '13px', color: '#2A2623', margin: '0 0 2px' }}>{opt.label}</p>
                    <p style={{ fontSize: '11px', color: '#6D6766', lineHeight: 1.4, margin: 0 }}>{opt.desc}</p>
                    {(opt.value === 'OnePager' || opt.value === 'Fortbildungsplan') && (
                      <span style={{ display: 'inline-block', marginTop: '4px', fontSize: '9px', fontWeight: 700, color: '#6D6766', background: '#F4F3F3', border: '1px solid #E4E0E0', borderRadius: '6px', padding: '1px 7px', letterSpacing: '.03em' }}>
                        KI-generiert
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => setPreviewOpen(true)}
            disabled={!canPreview}
            style={{
              width: '100%',
              background: canPreview ? '#FFFC00' : '#E4E0E0',
              color: canPreview ? '#2A2623' : '#918C8C',
              border: 'none', borderRadius: '10px', padding: '14px',
              fontWeight: 700, fontSize: '14px',
              cursor: canPreview ? 'pointer' : 'default',
              transition: 'all .15s',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
            </svg>
            Vorschau &amp; Bearbeiten
          </button>

          {!canPreview && selectedItems.length === 0 && (
            <p style={{ fontSize: '11px', color: '#918C8C', textAlign: 'center', margin: 0 }}>
              Wähle zuerst Quellen in Schritt 2 aus.
            </p>
          )}

          <button
            onClick={() => { reset(); setStep(1) }}
            style={{ width: '100%', fontSize: '12px', color: '#6D6766', background: 'none', border: 'none', cursor: 'pointer', padding: '8px' }}
          >
            Neue Recherche starten
          </button>
        </div>
      </div>

      {previewOpen && sessionId && (
        <DocPreviewModal
          typ={docTyp}
          thema={thema}
          selectedItems={selectedItems}
          sessionId={sessionId}
          onClose={() => setPreviewOpen(false)}
        />
      )}

      <style>{`
        @keyframes dot-blink {
          0%, 80%, 100% { opacity: 0.2; transform: scale(0.8); }
          40% { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </>
  )
}
