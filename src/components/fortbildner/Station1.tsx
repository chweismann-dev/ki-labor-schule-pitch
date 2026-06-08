'use client'

import { useState } from 'react'
import { PromptGenerator } from './PromptGenerator'
import { DotLoader } from '@/components/ui/DotLoader'

function useStreamingText() {
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)

  const run = async (message: string) => {
    if (loading) return
    setLoading(true)
    setText('')
    try {
      const res = await fetch('/api/labi/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, context: { context: 'chat' } }),
      })
      if (!res.ok || !res.body) {
        setText(res.status === 429 ? 'Zu viele Anfragen — bitte kurz warten.' : 'Fehler beim Generieren. Bitte erneut versuchen.')
        return
      }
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
      if (!acc) setText('Keine Antwort erhalten — bitte erneut versuchen.')
    } catch { setText('Verbindungsfehler. Bitte erneut versuchen.') }
    finally { setLoading(false) }
  }

  return { text, loading, run }
}

type QuellenItem = { quelle: string; zusammenfassung: string | null; modul: string }

interface Station1Props {
  selectedQuellenItems: QuellenItem[]
  thema: string
}

const WORKFLOW_STEPS = [
  { n: 1, label: 'Kernaussagen analysieren' },
  { n: 2, label: 'Diskussionsfragen generieren' },
  { n: 3, label: 'Quellen clustern (optional)' },
]

const MAX_QUELLEN_ANALYSE = 10

function buildQuellenBlock(items: QuellenItem[]): string {
  if (items.length === 0) return 'Keine Quellen geladen — antworte allgemein zum Thema.'
  return items.slice(0, MAX_QUELLEN_ANALYSE).map((item, i) => {
    const summary = item.zusammenfassung?.trim() ? `\n   Zusammenfassung: ${item.zusammenfassung.slice(0, 200)}` : ''
    return `${i + 1}. [${item.modul}] ${item.quelle}${summary}`
  }).join('\n')
}

export function Station1({ selectedQuellenItems, thema }: Station1Props) {
  const analyse = useStreamingText()
  const fragen = useStreamingText()
  const clustering = useStreamingText()

  const quellenBlock = buildQuellenBlock(selectedQuellenItems)
  const hasQuellen = selectedQuellenItems.length > 0
  const isCapped = selectedQuellenItems.length > MAX_QUELLEN_ANALYSE

  const runAnalyse = () => {
    const quellenHinweis = hasQuellen ? 'Die folgenden kuratierten Quellen (mit Zusammenfassungen) stehen zur Analyse bereit:' : 'Keine Quellen geladen — antworte allgemein zum Thema.'
    const msg = `Analysiere die Kernaussagen der folgenden Quellen zum Thema "${thema || 'KI in der Bildung'}". Was sagen die Quellen gemeinsam aus? Wo gibt es Unterschiede oder Spannungsfelder?\n\n${quellenHinweis}\n${quellenBlock}\n\nAntworte strukturiert in max. 300 Wörtern. Kein Markdown.`
    analyse.run(msg).catch(() => undefined)
  }

  const runFragen = () => {
    const msg = `Generiere 5 wissenschaftlich fundierte Diskussionsfragen für eine Fortbildung zum Thema "${thema || 'KI in der Bildung'}" auf Basis dieser Quellen:\n${quellenBlock}\n\nDie Fragen sollen zum kritischen Nachdenken anregen und für Lehrkräfte und Fortbildner in BaWü relevant sein. Kein Markdown.`
    fragen.run(msg).catch(() => undefined)
  }

  const runClustering = () => {
    const msg = `Gruppiere die folgenden Quellen thematisch in 2–4 Cluster. Gib jedem Cluster einen prägnanten Titel und liste die zugehörigen Quellentitel auf.\n\nQuellen:\n${quellenBlock}\n\nKein Markdown.`
    clustering.run(msg).catch(() => undefined)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* Workflow-Übersicht */}
      <div style={{ background: '#F9F8F8', border: '1px solid #E4E0E0', borderRadius: '10px', padding: '14px 16px' }}>
        <p style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: '#918C8C', margin: '0 0 10px' }}>
          So gehst du vor
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          {WORKFLOW_STEPS.map((step, i) => (
            <div key={step.n} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{
                width: 22, height: 22, borderRadius: '50%', background: '#2A2623', color: '#FFFC00',
                fontSize: '10px', fontWeight: 900, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}>{step.n}</span>
              <span style={{ fontSize: '12px', color: '#47403C', fontWeight: step.n === 1 ? 600 : 400 }}>{step.label}</span>
              {i < WORKFLOW_STEPS.length - 1 && (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#BBB6B5" strokeWidth="2.5" strokeLinecap="round">
                  <polyline points="9 18 15 12 9 6"/>
                </svg>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Quellen-Status */}
      {isCapped && (
        <div style={{ background: '#FEF3C7', border: '1px solid #FCD34D', borderRadius: '8px', padding: '10px 14px', fontSize: '12px', color: '#92400e', display: 'flex', gap: '8px', alignItems: 'center' }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#92400e" strokeWidth="2" strokeLinecap="round">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
          Für die Analyse werden die ersten {MAX_QUELLEN_ANALYSE} von {selectedQuellenItems.length} Quellen verwendet. Für bessere Ergebnisse empfehlen sich 5–{MAX_QUELLEN_ANALYSE} Quellen.
        </div>
      )}
      {selectedQuellenItems.length === 0 && (
        <div style={{ background: '#F4F3F3', border: '1px solid #E4E0E0', borderRadius: '8px', padding: '10px 14px', fontSize: '12px', color: '#6D6766', display: 'flex', gap: '8px', alignItems: 'center' }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#918C8C" strokeWidth="2" strokeLinecap="round">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          Keine Quellen geladen — LAbbI antwortet allgemein. Lade Quellen oben in der Vorbereitung für quellenbasierte Ergebnisse.
        </div>
      )}

      {/* Schritt 1 + 2 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <StreamBlock
          step={1}
          title="Kernaussagen analysieren"
          btnLabel="Analyse starten"
          text={analyse.text}
          loading={analyse.loading}
          onRun={runAnalyse}
          hint="Was sagen die Quellen? Gemeinsamkeiten und Unterschiede."
        />
        <StreamBlock
          step={2}
          title="Diskussionsfragen"
          btnLabel="Fragen generieren"
          text={fragen.text}
          loading={fragen.loading}
          onRun={runFragen}
          hint="5 Fragen für kritisches Nachdenken in der Fortbildung."
        />
      </div>

      {/* Schritt 3 */}
      <StreamBlock
        step={3}
        title="Quellen-Clustering"
        btnLabel="Cluster berechnen"
        text={clustering.text}
        loading={clustering.loading}
        onRun={runClustering}
        hint="Gruppiere Quellen in 2–4 thematische Cluster."
        wide
        optional
      />

      {/* Prompt-Generator */}
      <PromptGenerator
        title="Prompt-Generator · Quellenanalyse"
        description="Erstelle maßgeschneiderte Prompts für die Analyse deiner Quellen mit KI-Tools"
        fields={[
          { key: 'thema', label: 'Thema der Fortbildung', placeholder: 'z.B. Einsatz von KI im Sprachunterricht' },
          { key: 'ziel', label: 'Analyseziel', placeholder: 'z.B. Gemeinsamkeiten und Widersprüche herausarbeiten' },
          { key: 'zielgruppe', label: 'Zielgruppe', placeholder: 'z.B. Gymnasiallehrkräfte, Sekundarstufe II' },
        ]}
        systemContext="Du bist ein Experte für wissenschaftliche Quellenanalyse und Fortbildungsdesign im Bildungsbereich. Erstelle Prompts, die Lehrkräfte und Fortbildner dabei unterstützen, wissenschaftliche Quellen zu KI in der Bildung mit KI-Tools zu analysieren."
      />
    </div>
  )
}

interface StreamBlockProps {
  step: number
  title: string
  btnLabel: string
  text: string
  loading: boolean
  onRun: () => void
  hint: string
  wide?: boolean
  optional?: boolean
}

function StreamBlockBody({ text, loading, btnLabel }: { text: string; loading: boolean; btnLabel: string }) {
  if (text) {
    return (
      <p style={{ fontSize: '12px', color: '#47403C', lineHeight: 1.7, margin: 0, whiteSpace: 'pre-wrap', overflowWrap: 'break-word', wordBreak: 'break-word' }}>
        {text}
        <span style={{ display: 'block', marginTop: '8px', fontSize: '9px', color: '#918C8C', letterSpacing: '.04em' }}>
          KI-generiert · Kein Ersatz für Primärquellen
        </span>
      </p>
    )
  }
  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#918C8C', padding: '8px 0' }}>
        <DotLoader />
        LAbbI analysiert …
      </div>
    )
  }
  return (
    <p style={{ fontSize: '12px', color: '#BBB6B5', fontStyle: 'italic', margin: 0 }}>
      Klicke auf &ldquo;{btnLabel}&rdquo; um zu beginnen.
    </p>
  )
}

function StreamBlock({ step, title, btnLabel, text, loading, onRun, hint, wide, optional }: StreamBlockProps) {
  return (
    <div style={{
      background: '#fff', border: '1px solid #E4E0E0', borderRadius: '12px',
      overflow: 'hidden',
      ...(wide ? { gridColumn: '1 / -1' } : {}),
    }}>
      <div style={{ padding: '11px 14px', borderBottom: '1px solid #E4E0E0', display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
        <span style={{
          width: 22, height: 22, borderRadius: '50%', background: '#F4F3F3', color: '#2A2623',
          fontSize: '10px', fontWeight: 900, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '1px',
        }}>{step}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <p style={{ fontWeight: 700, fontSize: '13px', color: '#2A2623', margin: 0 }}>{title}</p>
            {optional && (
              <span style={{ fontSize: '9px', color: '#918C8C', background: '#F4F3F3', border: '1px solid #E4E0E0', borderRadius: '4px', padding: '1px 5px' }}>optional</span>
            )}
          </div>
          <p style={{ fontSize: '10px', color: '#6D6766', margin: '2px 0 0', lineHeight: 1.4 }}>{hint}</p>
        </div>
        <button
          type="button"
          onClick={onRun}
          disabled={loading}
          style={{
            display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: 600,
            background: '#FFFC00', color: '#2A2623',
            border: 'none', borderRadius: '8px', padding: '5px 12px',
            cursor: loading ? 'default' : 'pointer',
            transition: 'all .15s', flexShrink: 0,
          }}
        >
          {loading ? 'LAbbI denkt…' : btnLabel}
        </button>
      </div>
      <div style={{ padding: '12px 14px', minHeight: '80px', maxHeight: '400px', overflowY: 'auto' }}>
        <StreamBlockBody text={text} loading={loading} btnLabel={btnLabel} />
      </div>
    </div>
  )
}
