'use client'

import { useMemo, useState, useCallback } from 'react'
import { useLabStore } from '@/store/useLabStore'
import type { ContentItem } from '@/db/schema'
import { QUOTA_MESSAGE } from '@/lib/quotaError'
import { MODULE_COLORS } from '@/lib/modules'
import { LabiSpinner } from '@/components/ui/LabiSpinner'
import { selectItemsByThema } from '@/actions/content'
import { stripMarkdown } from '@/lib/stripMarkdown'

const KATEGORIE_LABELS: Record<string, string> = {
  Handlungsrahmen: 'Handlungsrahmen',
  Evidenzbasiert: 'Evidenzbasiert',
  Qualitaetsgesichert: 'Qualitätsgesichert',
  Perspektivgebend: 'Perspektivgebend',
  Praxiserprobt: 'Praxiserprobt',
}

// ---- LAbbI streaming per source ----
function useSourceRelevanz(thema: string) {
  const [loading, setLoading] = useState(false)
  const [text, setText] = useState('')
  const [active, setActive] = useState(false)

  const request = useCallback(async (quelle: string, zusammenfassung: string | null) => {
    if (loading) return
    setActive(true)
    setLoading(true)
    setText('')

    const zusammenfassungHint = zusammenfassung ? `Zusammenfassung: ${zusammenfassung.slice(0, 200)}` : ''
    const message = `Bewerte kurz (2–3 Sätze) die Relevanz dieser Quelle für das Thema "${thema || 'KI in der Bildung'}":\n\nZitation: ${quelle.slice(0, 200)}\n${zusammenfassungHint}`

    try {
      const res = await fetch('/api/labi/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, context: { context: 'research', thema } }),
      })
      if (!res.ok || !res.body) { setText(res.status === 429 ? QUOTA_MESSAGE : 'Fehler beim Laden.'); return }

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let acc = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) {
          const tail = decoder.decode()
          if (tail) { acc += tail; setText(acc) }
          break
        }
        acc += decoder.decode(value, { stream: true })
        setText(acc)
      }
    } catch {
      setText('Verbindungsfehler.')
    } finally {
      setLoading(false)
    }
  }, [loading, thema])

  return { active, loading, text, request }
}

// ---- APA Copy button ----
function ApaCopyBtn({ quelle }: { quelle: string }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard.writeText(quelle).catch(() => undefined)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }
  return (
    <button
      type="button"
      onClick={copy}
      title="APA-7-Zitation kopieren"
      style={{
        display: 'flex', alignItems: 'center', gap: '4px',
        fontSize: '10px', fontWeight: 600,
        color: copied ? '#609D0F' : '#6D6766',
        background: copied ? '#f0fdf4' : 'transparent',
        border: '1px solid',
        borderColor: copied ? '#609D0F' : '#E4E0E0',
        borderRadius: '8px', padding: '3px 8px', cursor: 'pointer',
        transition: 'all .15s',
      }}
    >
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
        {copied
          ? <polyline points="20 6 9 17 4 12"/>
          : <><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></>
        }
      </svg>
      {copied ? 'Kopiert' : 'APA-7'}
    </button>
  )
}

// ---- Source card ----
interface SourceCardProps {
  item: ContentItem
  selected: boolean
  thema: string
  onToggle: () => void
}

function SourceCard({ item, selected, thema, onToggle }: SourceCardProps) {
  const { active, loading, text, request } = useSourceRelevanz(thema)
  const modColor = MODULE_COLORS[item.modul] ?? '#47403C'

  return (
    <div
      style={{
        border: `2px solid ${selected ? modColor : '#E4E0E0'}`,
        borderRadius: '12px',
        background: selected ? `${modColor}08` : '#fff',
        padding: '14px 16px',
        transition: 'border-color .15s, background .15s',
      }}
    >
      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
        {/* Checkbox */}
        <button
          type="button"
          onClick={onToggle}
          aria-label={selected ? 'Quelle abwählen' : 'Quelle auswählen'}
          style={{
            flexShrink: 0, width: 20, height: 20, borderRadius: '5px',
            border: `2px solid ${selected ? modColor : '#BBB6B5'}`,
            background: selected ? modColor : '#fff',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            marginTop: '2px', transition: 'all .12s',
          }}
        >
          {selected && (
            <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
              <polyline points="2 6 5 9 10 3" stroke="#fff" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          )}
        </button>

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontSize: '13px', color: '#2A2623', lineHeight: 1.5, fontWeight: 500, marginBottom: '6px' }}>
            {item.quelle}
          </p>

          {/* Badges row */}
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ background: modColor, color: '#fff', fontSize: '10px', fontWeight: 800, padding: '2px 8px', borderRadius: '10px' }}>
              {item.modul}
            </span>
            <span style={{ background: '#F4F3F3', color: '#6D6766', fontSize: '10px', fontWeight: 600, padding: '2px 8px', borderRadius: '10px', border: '1px solid #E4E0E0' }}>
              {item.materialform}
            </span>
            <span style={{ background: '#F4F3F3', color: '#6D6766', fontSize: '10px', fontWeight: 600, padding: '2px 8px', borderRadius: '10px', border: '1px solid #E4E0E0' }}>
              {KATEGORIE_LABELS[item.kategorie] ?? item.kategorie}
            </span>
            <span style={{ marginLeft: 'auto', display: 'flex', gap: '2px' }}>
              {[1, 2, 3, 4, 5].map((s) => (
                <span key={s} style={{ fontSize: '10px', color: s <= item.sterne ? '#FFFC00' : '#E4E0E0' }}>★</span>
              ))}
            </span>
          </div>

          {item.zusammenfassung && (
            <p style={{ fontSize: '11px', color: '#6D6766', lineHeight: 1.6, marginBottom: '8px' }}>
              {item.zusammenfassung}
            </p>
          )}

          {/* Action row */}
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
            {item.url && (
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{ fontSize: '10px', color: '#6D6766', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '3px' }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = '#2A2623' }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = '#6D6766' }}
              >
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                  <polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
                </svg>
                Quelle öffnen
              </a>
            )}
            <ApaCopyBtn quelle={item.quelle} />
            <button
              type="button"
              onClick={() => { request(item.quelle, item.zusammenfassung).catch(() => undefined) }}
              disabled={loading}
              title="LAbbI bewertet in 2–3 Sätzen, warum diese Quelle für dein Forschungsthema relevant ist"
              style={{
                display: 'flex', alignItems: 'center', gap: '4px',
                fontSize: '10px', fontWeight: 600,
                color: active ? '#2A2623' : '#6D6766',
                background: active ? '#FFFC0022' : 'transparent',
                border: '1px solid',
                borderColor: active ? '#FFFC00' : '#E4E0E0',
                borderRadius: '8px', padding: '3px 8px',
                cursor: loading ? 'default' : 'pointer',
                transition: 'all .15s',
              }}
            >
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7z"/>
                <circle cx="12" cy="9" r="2.5"/>
              </svg>
              {loading ? (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <svg aria-hidden="true" style={{ animation: 'labi-spin 1.1s linear infinite' }} width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7z"/>
                    <circle cx="12" cy="9" r="2.5"/>
                  </svg>
                  Analysiere…
                </span>
              ) : 'Relevanz analysieren'}
            </button>
          </div>

          {/* LAbbI inline comment */}
          {active && (
            <div style={{
              marginTop: '10px', background: '#F4F3F3',
              borderLeft: '3px solid #FFFC00',
              borderRadius: '0 8px 8px 0', padding: '10px 12px',
              fontSize: '12px', color: '#47403C', lineHeight: 1.65,
              whiteSpace: 'pre-wrap',
            }}>
              {text ? stripMarkdown(text) : (
                <div style={{ padding: '4px 0' }}>
                  <LabiSpinner label="Analysiere Relevanz…" size="sm" />
                </div>
              )}
              {text && (
                <span style={{ display: 'block', marginTop: '6px', fontSize: '9px', color: '#918C8C', letterSpacing: '.04em' }}>
                  KI-generiert · Kein Ersatz für Primärquellen
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ---- LAbbI Lückenanalyse ----
function LueckenAnalyse({ selectedModules, thema }: { selectedModules: string[], thema: string }) {
  const [loading, setLoading] = useState(false)
  const [text, setText] = useState('')

  const run = async () => {
    if (loading) return
    setLoading(true)
    setText('')

    const alle = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8']
    const fehlend = alle.filter((m) => !selectedModules.includes(m))

    const themaHint = thema ? ` zum Thema "${thema}"` : ''
    const fehlendLabel = fehlend.length > 0 ? fehlend.join(', ') : 'keine'
    const message = `Der Nutzer hat Quellen aus den Modulen ${selectedModules.join(', ')} ausgewählt${themaHint}.\nFehlende Module: ${fehlendLabel}.\nFühre eine kurze Lückenanalyse durch: Welche Perspektiven oder Themengebiete fehlen? Max. 4 Sätze.`

    try {
      const res = await fetch('/api/labi/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, context: { context: 'research', thema, moduleIds: selectedModules } }),
      })
      if (!res.ok || !res.body) { setText(res.status === 429 ? QUOTA_MESSAGE : 'Fehler.'); return }

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let acc = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) {
          const tail = decoder.decode()
          if (tail) { acc += tail; setText(acc) }
          break
        }
        acc += decoder.decode(value, { stream: true })
        setText(acc)
      }
    } catch {
      setText('Verbindungsfehler.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => { run().catch(() => undefined) }}
        disabled={loading || selectedModules.length === 0}
        title="LAbbI analysiert, welche inhaltlichen Perspektiven in deiner Modulauswahl noch fehlen"
        style={{
          width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
          fontSize: '12px', fontWeight: 600, cursor: loading || selectedModules.length === 0 ? 'default' : 'pointer',
          background: 'transparent', border: '1px dashed',
          borderColor: selectedModules.length === 0 ? '#E4E0E0' : '#FFFC00',
          borderRadius: '8px', padding: '8px 12px', color: '#47403C',
          opacity: selectedModules.length === 0 ? 0.5 : 1,
          transition: 'all .15s',
        }}
      >
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          <line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/>
        </svg>
        {loading ? (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <svg aria-hidden="true" style={{ animation: 'labi-spin 1.1s linear infinite' }} width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7z"/>
              <circle cx="12" cy="9" r="2.5"/>
            </svg>
            Analysiere…
          </span>
        ) : 'Lückenanalyse starten'}
      </button>
      {text && (
        <div style={{
          marginTop: '8px', background: '#F4F3F3', borderLeft: '3px solid #FFFC00',
          borderRadius: '0 8px 8px 0', padding: '10px 12px',
          fontSize: '11px', color: '#47403C', lineHeight: 1.65, whiteSpace: 'pre-wrap',
        }}>
          {stripMarkdown(text)}
          <span style={{ display: 'block', marginTop: '6px', fontSize: '9px', color: '#918C8C', letterSpacing: '.04em' }}>
            KI-generiert · Kein Ersatz für Primärquellen
          </span>
        </div>
      )}
    </div>
  )
}

// ---- LAbbI Quellenauswahl-Panel ----
interface LabiQuellenauswahlProps {
  thema: string
  moduleFiltered: ContentItem[]
  onSelect: (ids: string[]) => void
}

function LabiQuellenauswahl({ thema, moduleFiltered, onSelect }: LabiQuellenauswahlProps) {
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)
  const [isError, setIsError] = useState(false)

  const run = async (): Promise<void> => {
    if (loading || moduleFiltered.length === 0) return
    setLoading(true)
    setMsg(null)
    setIsError(false)
    const effectiveThema = thema.trim() || 'KI in der Bildung'
    const result = await selectItemsByThema(
      effectiveThema,
      moduleFiltered.map((item) => ({ id: item.id, modul: item.modul, quelle: item.quelle })),
    )
    if (result.error) {
      setIsError(true)
      setMsg(result.error.message)
    } else {
      setIsError(false)
      onSelect(result.data)
      setMsg(`LAbbI hat ${result.data.length} Quelle${result.data.length !== 1 ? 'n' : ''} vorgeschlagen — bitte prüfe die Auswahl.`)
    }
    setLoading(false)
  }

  const displayThema = thema.trim()
  const shortThema = displayThema.length > 40 ? `${displayThema.slice(0, 40)}…` : displayThema

  return (
    <div style={{ background: '#fff', border: '2px solid #FFFC00', borderRadius: '14px', padding: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
        <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2A2623" strokeWidth="2.5" strokeLinecap="round">
          <path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7z"/>
          <circle cx="12" cy="9" r="2.5"/>
        </svg>
        <span style={{ fontSize: '12px', fontWeight: 700, color: '#2A2623' }}>LAbbI · Quellenauswahl</span>
      </div>
      <p style={{ fontSize: '10px', color: '#6D6766', margin: '0 0 10px', lineHeight: 1.5 }}>
        {displayThema
          ? <>LAbbI wählt passende Quellen für <strong>{'„'}{shortThema}{'“'}</strong> aus.</>
          : 'LAbbI wählt passende Quellen anhand Ihrer Modulauswahl aus.'}
      </p>
      {loading ? (
        <div style={{ padding: '8px 0' }}>
          <LabiSpinner label="LAbbI wählt aus…" size="sm" />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => { void run() }}
          disabled={moduleFiltered.length === 0}
          style={{
            width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
            fontSize: '12px', fontWeight: 700, cursor: moduleFiltered.length === 0 ? 'default' : 'pointer',
            background: moduleFiltered.length === 0 ? '#F4F3F3' : '#FFFC00',
            color: moduleFiltered.length === 0 ? '#918C8C' : '#2A2623',
            border: 'none', borderRadius: '8px', padding: '9px 12px',
            opacity: moduleFiltered.length === 0 ? 0.6 : 1,
            transition: 'all .15s',
          }}
        >
          <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7z"/>
            <circle cx="12" cy="9" r="2.5"/>
          </svg>
          KI-Auswahl starten
        </button>
      )}
      {msg && (
        <p style={{
          marginTop: '8px', fontSize: '10px', lineHeight: 1.5,
          color: isError ? '#dc2626' : '#609D0F',
          background: isError ? '#FEF2F2' : '#f0fdf4',
          borderRadius: '6px', padding: '6px 8px', margin: '8px 0 0',
        }}>
          {msg}
        </p>
      )}
      {!isError && msg && (
        <p style={{ fontSize: '9px', color: '#918C8C', marginTop: '4px', lineHeight: 1.4 }}>
          KI-generiert · Bitte Auswahl prüfen
        </p>
      )}
    </div>
  )
}

// ---- Main Step2 ----
interface Step2Props {
  allItems: ContentItem[]
}

export function Step2Ergebnisse({ allItems }: Step2Props) {
  const {
    thema, selectedModules, setStep,
    selectedItemIds, toggleItem, selectAllItems, clearItems,
    sortBy, setSortBy,
    filterKategorie, setFilterKategorie,
    filterMaterialform, setFilterMaterialform,
    filterMinSterne, setFilterMinSterne,
  } = useLabStore()


  const moduleFiltered = useMemo(
    () => allItems.filter((item) => (selectedModules as string[]).includes(item.modul)),
    [allItems, selectedModules],
  )

  const filtered = useMemo(() => {
    let result = [...moduleFiltered]
    if (filterKategorie) result = result.filter((i) => i.kategorie === filterKategorie)
    if (filterMaterialform) result = result.filter((i) => i.materialform === filterMaterialform)
    if (filterMinSterne > 0) result = result.filter((i) => i.sterne >= filterMinSterne)
    result.sort((a, b) => {
      if (sortBy === 'sterne') return b.sterne - a.sterne
      if (sortBy === 'modul') return a.modul.localeCompare(b.modul)
      if (sortBy === 'materialform') return a.materialform.localeCompare(b.materialform)
      return a.quelle.localeCompare(b.quelle)
    })
    return result
  }, [moduleFiltered, filterKategorie, filterMaterialform, filterMinSterne, sortBy])

  const selectedInView = filtered.filter((i) => selectedItemIds.includes(i.id))
  const selectedUniqueModules = [...new Set(
    allItems.filter((i) => selectedItemIds.includes(i.id)).map((i) => i.modul)
  )]

  const allFilteredSelected = filtered.length > 0 && filtered.every((i) => selectedItemIds.includes(i.id))

  return (
    <div className="flex flex-col md:grid md:grid-cols-[1fr_360px] gap-7 items-start">
      {/* LEFT — results */}
      <div>
        {/* Heading */}
        <div style={{ marginBottom: '16px' }}>
          <h2 style={{ fontSize: '15px', fontWeight: 700, color: '#2A2623', margin: '0 0 4px' }}>
            Schritt 2: Materialauswahl
          </h2>
          <p style={{ fontSize: '12px', color: '#6D6766', margin: '0 0 8px' }}>
            Wählen Sie besonders relevante Materialien oder lassen Sie die KI gemäß Ihrer Eingabe entscheiden
          </p>
          {thema && (
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: '5px',
              maxWidth: '100%', overflow: 'hidden',
              background: '#2A2623', color: '#FFFC00',
              fontSize: '11px', fontWeight: 600,
              padding: '3px 10px', borderRadius: '20px',
            }}>
              <svg aria-hidden="true" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" style={{ flexShrink: 0 }}>
                <path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7z"/>
                <circle cx="12" cy="9" r="2.5"/>
              </svg>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {thema.length > 40 ? `${thema.slice(0, 40)}…` : thema}
              </span>
            </span>
          )}
        </div>

        {/* Toolbar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
          <button onClick={() => setStep(1)} style={{ fontSize: '12px', color: '#6D6766', background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center', gap: '4px' }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="15 18 9 12 15 6"/></svg>
            Zurück
          </button>
          <span style={{ fontSize: '14px', fontWeight: 700, color: '#2A2623', flex: 1 }}>
            {filtered.length} von {moduleFiltered.length} Quellen
            {thema ? ` · „${thema}"` : ''}
          </span>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            style={{ fontSize: '12px', border: '1px solid #E4E0E0', borderRadius: '8px', padding: '5px 10px', background: '#fff', color: '#2A2623', cursor: 'pointer' }}
          >
            <option value="sterne">Bewertung ↓</option>
            <option value="modul">Modul A–Z</option>
            <option value="materialform">Materialform</option>
            <option value="quelle">Quelle A–Z</option>
          </select>
        </div>

        {/* Filter bar */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
          <select
            value={filterKategorie}
            onChange={(e) => setFilterKategorie(e.target.value)}
            style={{ fontSize: '11px', border: '1px solid #E4E0E0', borderRadius: '20px', padding: '4px 10px', background: filterKategorie ? '#2A2623' : '#F4F3F3', color: filterKategorie ? '#fff' : '#47403C', cursor: 'pointer' }}
          >
            <option value="">Alle Kategorien</option>
            {Object.entries(KATEGORIE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <select
            value={filterMaterialform}
            onChange={(e) => setFilterMaterialform(e.target.value)}
            style={{ fontSize: '11px', border: '1px solid #E4E0E0', borderRadius: '20px', padding: '4px 10px', background: filterMaterialform ? '#2A2623' : '#F4F3F3', color: filterMaterialform ? '#fff' : '#47403C', cursor: 'pointer' }}
          >
            <option value="">Alle Materialformen</option>
            {['PDF', 'Link', 'Video', 'Podcast'].map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#47403C' }}>
            <span>Min.</span>
            {[0, 1, 2, 3, 4, 5].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setFilterMinSterne(s)}
                style={{
                  width: '22px', height: '22px', borderRadius: '50%',
                  border: 'none', cursor: 'pointer', fontSize: '12px',
                  background: filterMinSterne === s ? '#FFFC00' : '#F4F3F3',
                  color: filterMinSterne === s ? '#2A2623' : '#918C8C',
                  fontWeight: filterMinSterne === s ? 800 : 400,
                  transition: 'all .12s',
                }}
              >
                {s === 0 ? '✕' : `${s}★`}
              </button>
            ))}
          </div>

          {/* Select all visible */}
          <button
            type="button"
            onClick={() => {
              if (allFilteredSelected) clearItems()
              else selectAllItems(filtered.map((i) => i.id))
            }}
            className="sm:ml-auto"
            style={{
              fontSize: '11px', fontWeight: 600,
              color: allFilteredSelected ? '#fff' : '#47403C',
              background: allFilteredSelected ? '#2A2623' : '#F4F3F3',
              border: '1px solid',
              borderColor: allFilteredSelected ? '#2A2623' : '#E4E0E0',
              borderRadius: '20px', padding: '4px 12px', cursor: 'pointer',
              transition: 'all .12s',
            }}
          >
            {allFilteredSelected ? 'Alle abwählen' : 'Alle wählen'}
          </button>
        </div>

        {/* Source list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {filtered.map((item) => (
            <SourceCard
              key={item.id}
              item={item}
              selected={selectedItemIds.includes(item.id)}
              thema={thema}
              onToggle={() => toggleItem(item.id)}
            />
          ))}
          {filtered.length === 0 && (
            <div style={{ textAlign: 'center', padding: '48px 0', color: '#918C8C', fontSize: '14px' }}>
              Keine Quellen für die gewählten Filter.
            </div>
          )}
        </div>
      </div>

      {/* RIGHT — sticky sidebar */}
      <div className="md:sticky md:top-[100px] flex flex-col gap-[14px]">
        {/* Selection counter */}
        <div style={{
          background: '#fff', border: '2px solid',
          borderColor: selectedItemIds.length > 0 ? '#FFFC00' : '#E4E0E0',
          borderRadius: '14px', padding: '16px',
          transition: 'border-color .2s',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
            <div>
              <span style={{ fontSize: '22px', fontWeight: 800, color: '#2A2623' }}>{selectedItemIds.length}</span>
              <span style={{ fontSize: '13px', color: '#6D6766', marginLeft: '4px' }}>/ {moduleFiltered.length} Quellen</span>
            </div>
            {selectedItemIds.length > 0 && (
              <button
                type="button"
                onClick={clearItems}
                style={{ fontSize: '10px', color: '#918C8C', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}
              >
                Auswahl leeren
              </button>
            )}
          </div>
          {selectedUniqueModules.length > 0 && (
            <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginBottom: '8px' }}>
              {selectedUniqueModules.map((m) => (
                <span key={m} style={{ background: MODULE_COLORS[m] ?? '#47403C', color: '#fff', fontSize: '10px', fontWeight: 800, padding: '2px 8px', borderRadius: '10px' }}>
                  {m}
                </span>
              ))}
              <span style={{ fontSize: '11px', color: '#6D6766', alignSelf: 'center' }}>
                · {selectedUniqueModules.length} Module
              </span>
            </div>
          )}

          {/* Selected source previews */}
          {selectedInView.length > 0 && (
            <div style={{ maxHeight: '160px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '5px', marginBottom: '10px' }}>
              {allItems.filter((i) => selectedItemIds.includes(i.id)).map((item) => (
                <div key={item.id} style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', background: '#F4F3F3', borderRadius: '6px', padding: '5px 8px' }}>
                  <span style={{ background: MODULE_COLORS[item.modul] ?? '#47403C', color: '#fff', fontSize: '9px', fontWeight: 800, padding: '1px 5px', borderRadius: '5px', flexShrink: 0, marginTop: '1px' }}>{item.modul}</span>
                  <span style={{ fontSize: '10px', color: '#47403C', lineHeight: 1.4, flex: 1, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                    {item.quelle}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#918C8C', fontSize: '12px', flexShrink: 0, lineHeight: 1, padding: '1px 2px' }}
                    aria-label="Entfernen"
                  >×</button>
                </div>
              ))}
            </div>
          )}

          <button
            onClick={() => setStep(3)}
            disabled={selectedItemIds.length === 0}
            style={{
              width: '100%', background: selectedItemIds.length > 0 ? '#2A2623' : '#E4E0E0',
              color: selectedItemIds.length > 0 ? '#fff' : '#918C8C',
              border: 'none', borderRadius: '6px', padding: '11px',
              fontWeight: 700, fontSize: '13px',
              cursor: selectedItemIds.length > 0 ? 'pointer' : 'default',
              transition: 'all .15s',
            }}
          >
            Dokument erstellen →
          </button>
        </div>

        {/* LAbbI Quellenauswahl */}
        <LabiQuellenauswahl
          thema={thema}
          moduleFiltered={moduleFiltered}
          onSelect={selectAllItems}
        />

        {/* LAbbI Lückenanalyse */}
        <div style={{ background: '#fff', border: '1px solid #E4E0E0', borderRadius: '14px', padding: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FFFC00" strokeWidth="2.5" strokeLinecap="round">
              <path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7z"/>
              <circle cx="12" cy="9" r="2.5"/>
            </svg>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#2A2623' }}>LAbbI · Lückenanalyse</span>
          </div>
          <p style={{ fontSize: '10px', color: '#918C8C', margin: '0 0 10px', lineHeight: 1.5 }}>
            KI-generiert · Kann Fehler enthalten · Kein Ersatz für Primärquellen
          </p>
          <LueckenAnalyse
            selectedModules={selectedModules}
            thema={thema}
          />
        </div>
      </div>

      <style>{`
        @keyframes labi-spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}
