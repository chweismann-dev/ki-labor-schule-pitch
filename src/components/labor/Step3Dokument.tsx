'use client'

import { useState } from 'react'
import { useLabStore } from '@/store/useLabStore'
import type { ContentItem } from '@/db/schema'
import { QUOTA_MESSAGE } from '@/lib/quotaError'
import { MODULE_COLORS } from '@/lib/modules'

type DocTyp = 'Literaturuebersicht' | 'OnePager' | 'Fortbildungsplan'

const DOC_OPTIONS: { value: DocTyp; label: string; desc: string; icon: string }[] = [
  {
    value: 'Literaturuebersicht',
    label: 'Literaturübersicht',
    desc: 'Tabellarische PDF-Übersicht aller ausgewählten Quellen mit APA-7-Zitationen',
    icon: 'table',
  },
  {
    value: 'OnePager',
    label: 'OnePager',
    desc: 'Einseitiges Themen-Summary mit Kernaussagen und wichtigsten Quellen',
    icon: 'file',
  },
  {
    value: 'Fortbildungsplan',
    label: 'Fortbildungsplan',
    desc: 'Strukturierter Plan mit Lernzielen, Zeitplanung und Quellenempfehlungen',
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

async function streamToState(
  body: ReadableStream<Uint8Array>,
  onChunk: (text: string) => void,
): Promise<void> {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let acc = ''
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    acc += decoder.decode(value, { stream: true })
    onChunk(acc)
  }
}

function einleitungBtnLabel(loading: boolean, generated: boolean): string {
  if (loading) return 'Generiere…'
  if (generated) return 'Neu generieren'
  return 'Einleitung generieren'
}

interface Step3Props {
  allItems: ContentItem[]
}

interface EinleitungParams {
  thema: string
  selectedModules: string[]
  selectedItems: ContentItem[]
  setLabiEinleitung: (t: string) => void
  setEinleitungLoading: (v: boolean) => void
  setEinleitungGenerated: (v: boolean) => void
}

async function runGenerateEinleitung(p: EinleitungParams): Promise<void> {
  p.setEinleitungLoading(true)
  p.setLabiEinleitung('')

  const quellenList = p.selectedItems
    .slice(0, 10)
    .map((item, n) => `${n + 1}. ${item.quelle.slice(0, 120)}`)
    .join('\n')

  const message = `Schreibe eine kurze wissenschaftliche Einleitung (3–5 Sätze) für ein Dokument zum Thema "${p.thema || 'KI in der Bildung'}".\nDie Einleitung soll die folgenden ${p.selectedItems.length} Quellen einrahmen:\n${quellenList}\nTon: sachlich, präzise, für Lehrkräfte und Fortbildner in BaWü. Keine Überschrift. Direkt mit dem Text beginnen.`

  try {
    const res = await fetch('/api/labi/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, context: { context: 'research', thema: p.thema, moduleIds: p.selectedModules } }),
    })
    if (!res.ok || !res.body) { p.setLabiEinleitung(res.status === 429 ? QUOTA_MESSAGE : 'Fehler beim Generieren.'); return }
    await streamToState(res.body, p.setLabiEinleitung)
    p.setEinleitungGenerated(true)
  } catch {
    p.setLabiEinleitung('Verbindungsfehler.')
  } finally {
    p.setEinleitungLoading(false)
  }
}

async function runDownloadPdf(params: {
  sessionId: string
  docTyp: DocTyp
  thema: string
  selectedItemIds: string[]
  setLoading: (v: boolean) => void
  setError: (e: string | null) => void
}): Promise<void> {
  params.setLoading(true)
  params.setError(null)
  try {
    const res = await fetch('/api/pdf', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId: params.sessionId, typ: params.docTyp, thema: params.thema, itemIds: params.selectedItemIds }),
    })
    if (!res.ok) throw new Error('PDF-Generierung fehlgeschlagen')
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${params.docTyp}-${Date.now()}.pdf`
    a.click()
    URL.revokeObjectURL(url)
  } catch (err) {
    params.setError(err instanceof Error ? err.message : 'Dokument konnte nicht erstellt werden.')
  } finally {
    params.setLoading(false)
  }
}

export function Step3Dokument({ allItems }: Step3Props) {
  const { thema, selectedModules, selectedItemIds, sessionId, setStep, reset } = useLabStore()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [docTyp, setDocTyp] = useState<DocTyp>('Literaturuebersicht')
  const [labiEinleitung, setLabiEinleitung] = useState('')
  const [einleitungLoading, setEinleitungLoading] = useState(false)
  const [einleitungGenerated, setEinleitungGenerated] = useState(false)

  const selectedItems = allItems.filter((i) => selectedItemIds.includes(i.id))

  const generateEinleitung = () => {
    if (einleitungLoading || selectedItems.length === 0) return
    runGenerateEinleitung({ thema, selectedModules, selectedItems, setLabiEinleitung, setEinleitungLoading, setEinleitungGenerated }).catch(() => undefined)
  }

  const handleGenerate = () => {
    if (!sessionId) return
    runDownloadPdf({ sessionId, docTyp, thema, selectedItemIds, setLoading, setError }).catch(() => undefined)
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '28px', alignItems: 'start' }}>
      {/* LEFT — source preview + einleitung */}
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

        {/* Selected sources preview */}
        <div style={{ background: '#fff', border: '1px solid #E4E0E0', borderRadius: '14px', overflow: 'hidden' }}>
          <div style={{ padding: '12px 16px', borderBottom: '1px solid #E4E0E0', background: '#F4F3F3', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#6D6766" strokeWidth="2" strokeLinecap="round">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
            </svg>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#2A2623' }}>Ausgewählte Quellen</span>
            {thema && <span style={{ fontSize: '11px', color: '#6D6766', marginLeft: '4px' }}>· {thema}</span>}
          </div>
          <div style={{ maxHeight: '320px', overflowY: 'auto', padding: '8px' }}>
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

        {/* LAbbI Einleitung */}
        <div style={{ background: '#fff', border: '1px solid #E4E0E0', borderRadius: '14px', padding: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#FFFC00" strokeWidth="2.5" strokeLinecap="round">
                <path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7z"/>
                <circle cx="12" cy="9" r="2.5"/>
              </svg>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#2A2623' }}>LAbbI · Einleitungstext</span>
              <span style={{ fontSize: '9px', color: '#918C8C', letterSpacing: '.04em' }}>KI-generiert</span>
            </div>
            <button
              type="button"
              onClick={generateEinleitung}
              disabled={einleitungLoading || selectedItems.length === 0}
              title="LAbbI schreibt eine wissenschaftliche Einleitung für dein Dokument basierend auf den gewählten Quellen – du kannst den Text danach bearbeiten"
              style={{
                fontSize: '11px', fontWeight: 600, cursor: einleitungLoading || selectedItems.length === 0 ? 'default' : 'pointer',
                background: einleitungGenerated ? '#F4F3F3' : '#FFFC00',
                color: '#2A2623', border: 'none', borderRadius: '8px',
                padding: '5px 12px', transition: 'all .15s',
                opacity: selectedItems.length === 0 ? 0.5 : 1,
              }}
            >
              {einleitungBtnLabel(einleitungLoading, einleitungGenerated)}
            </button>
          </div>

          <textarea
            value={labiEinleitung}
            onChange={(e) => setLabiEinleitung(e.target.value)}
            placeholder={einleitungLoading ? '' : 'Klicke auf „Einleitung generieren" um einen KI-Einleitungstext zu erstellen. Du kannst ihn danach bearbeiten.'}
            rows={5}
            style={{
              width: '100%', fontSize: '12px', lineHeight: 1.7, color: '#2A2623',
              border: '1px solid #E4E0E0', borderRadius: '8px', padding: '10px 12px',
              resize: 'vertical', outline: 'none', fontFamily: 'inherit',
              background: einleitungLoading ? '#F4F3F3' : '#fff',
              boxSizing: 'border-box',
            }}
            disabled={einleitungLoading}
          />
          {einleitungLoading && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px', fontSize: '11px', color: '#918C8C' }}>
              <span style={{ display: 'inline-flex', gap: '3px' }}>
                {[0, 1, 2].map((j) => (
                  <span key={j} style={{ width: '5px', height: '5px', background: '#BBB6B5', borderRadius: '50%', animation: `dot-blink 1.2s ${j * 0.2}s ease-in-out infinite` }} />
                ))}
              </span>
              LAbbI schreibt Einleitung …
            </div>
          )}
        </div>
      </div>

      {/* RIGHT — doc type + download */}
      <div style={{ position: 'sticky', top: '80px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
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
                </div>
              </button>
            ))}
          </div>
        </div>

        {error && (
          <p style={{ fontSize: '12px', color: '#dc2626', background: '#fef2f2', borderRadius: '8px', padding: '10px 12px', margin: 0 }}>{error}</p>
        )}

        <button
          onClick={handleGenerate}
          disabled={loading || selectedItems.length === 0 || !sessionId}
          style={{
            width: '100%',
            background: !loading && selectedItems.length > 0 && sessionId ? '#2A2623' : '#E4E0E0',
            color: !loading && selectedItems.length > 0 && sessionId ? '#fff' : '#918C8C',
            border: 'none', borderRadius: '10px', padding: '14px',
            fontWeight: 700, fontSize: '14px',
            cursor: !loading && selectedItems.length > 0 && sessionId ? 'pointer' : 'default',
            transition: 'all .15s',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          {loading ? 'Generiere PDF…' : 'PDF herunterladen'}
        </button>

        <button
          onClick={() => { reset(); setStep(1) }}
          style={{ width: '100%', fontSize: '12px', color: '#6D6766', background: 'none', border: 'none', cursor: 'pointer', padding: '8px' }}
        >
          Neue Recherche starten
        </button>
      </div>

      <style>{`
        @keyframes dot-blink {
          0%, 80%, 100% { opacity: 0.2; transform: scale(0.8); }
          40% { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  )
}
