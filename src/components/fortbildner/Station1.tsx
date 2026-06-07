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
        body: JSON.stringify({ message, context: { context: 'general' } }),
      })
      if (!res.ok || !res.body) { setText('Fehler.'); return }
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let acc = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        acc += decoder.decode(value, { stream: true })
        setText(acc)
      }
    } catch { setText('Verbindungsfehler.') }
    finally { setLoading(false) }
  }

  return { text, loading, run }
}

interface Station1Props {
  selectedQuellenTitles: string[]
  thema: string
}

export function Station1({ selectedQuellenTitles, thema }: Station1Props) {
  const analyse = useStreamingText()
  const fragen = useStreamingText()
  const clustering = useStreamingText()

  const quellenBlock = selectedQuellenTitles.length > 0
    ? selectedQuellenTitles.slice(0, 10).map((t, i) => `${i + 1}. ${t}`).join('\n')
    : 'Keine Quellen aus dem KI-Labor vorhanden.'

  const runAnalyse = () => {
    const msg = `Analysiere die folgenden Quellen zum Thema "${thema || 'KI in der Bildung'}" und fasse ihre Kernaussagen zusammen. Was sagen die Quellen gemeinsam? Wo gibt es Unterschiede?\n\nQuellen:\n${quellenBlock}\n\nAntworte strukturiert in max. 300 Wörtern.`
    analyse.run(msg).catch(() => undefined)
  }

  const runFragen = () => {
    const msg = `Generiere 5 wissenschaftlich fundierte Diskussionsfragen für eine Fortbildung zum Thema "${thema || 'KI in der Bildung'}" basierend auf diesen Quellen:\n${quellenBlock}\n\nDie Fragen sollen zum kritischen Nachdenken anregen und für Lehrkräfte und Fortbildner relevant sein.`
    fragen.run(msg).catch(() => undefined)
  }

  const runClustering = () => {
    const msg = `Gruppiere die folgenden Quellen thematisch in 2–4 Cluster. Gib jedem Cluster einen prägnanten Titel und liste die zugehörigen Quellen auf.\n\nQuellen:\n${quellenBlock}`
    clustering.run(msg).catch(() => undefined)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <p style={{ fontSize: '14px', color: '#6D6766', lineHeight: 1.6, margin: 0 }}>
        Analysiere deine ausgewählten Quellen aus dem KI-Labor. Lass LAbbI die Inhalte zusammenfassen, Diskussionsfragen generieren und verwandte Quellen clustern.
      </p>

      {selectedQuellenTitles.length === 0 && (
        <div style={{ background: '#F4F3F3', border: '1px solid #E4E0E0', borderRadius: '8px', padding: '10px 14px', fontSize: '12px', color: '#6D6766', display: 'flex', gap: '8px', alignItems: 'center' }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#918C8C" strokeWidth="2" strokeLinecap="round">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          LAbbI analysiert ohne spezifische Quellengrundlage — lade oben Quellen für bessere Ergebnisse.
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <StreamBlock
          title="Was sagen die Quellen?"
          btnLabel="Analyse starten"
          text={analyse.text}
          loading={analyse.loading}
          onRun={runAnalyse}
        />
        <StreamBlock
          title="Diskussionsfragen generieren"
          btnLabel="Fragen generieren"
          text={fragen.text}
          loading={fragen.loading}
          onRun={runFragen}
        />
      </div>

      <StreamBlock
        title="Quellen-Clustering"
        btnLabel="Cluster berechnen"
        text={clustering.text}
        loading={clustering.loading}
        onRun={runClustering}
        wide
      />

      <PromptGenerator
        title="Prompt-Generator · Quellenanalyse"
        description="Erstelle maßgeschneiderte Prompts für die Analyse deiner Quellen mit KI-Tools"
        fields={[
          { key: 'thema', label: 'Thema der Fortbildung', placeholder: 'z.B. Einsatz von KI im Sprachunterricht' },
          { key: 'ziel', label: 'Analyseziel', placeholder: 'z.B. Gemeinsamkeiten und Widersprüche in der Forschung herausarbeiten' },
          { key: 'zielgruppe', label: 'Zielgruppe', placeholder: 'z.B. Gymnasiallehrkräfte, Sekundarstufe II' },
        ]}
        systemContext="Du bist ein Experte für wissenschaftliche Quellenanalyse und Fortbildungsdesign im Bildungsbereich. Erstelle Prompts, die Lehrkräfte und Fortbildner dabei unterstützen, wissenschaftliche Quellen zu KI in der Bildung mit KI-Tools zu analysieren."
      />
    </div>
  )
}

interface StreamBlockProps {
  title: string
  btnLabel: string
  text: string
  loading: boolean
  onRun: () => void
  wide?: boolean
}

function StreamBlockBody({ text, loading, btnLabel }: { text: string; loading: boolean; btnLabel: string }) {
  if (text) {
    return (
      <p style={{ fontSize: '12px', color: '#47403C', lineHeight: 1.7, margin: 0, whiteSpace: 'pre-wrap' }}>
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

function StreamBlock({ title, btnLabel, text, loading, onRun, wide }: StreamBlockProps) {
  return (
    <div
      style={{
        background: '#fff', border: '1px solid #E4E0E0', borderRadius: '12px',
        overflow: 'hidden',
        ...(wide ? { gridColumn: '1 / -1' } : {}),
      }}
    >
      <div style={{ padding: '12px 14px', borderBottom: '1px solid #E4E0E0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <p style={{ fontWeight: 700, fontSize: '13px', color: '#2A2623', margin: 0 }}>{title}</p>
        <button
          type="button"
          onClick={onRun}
          disabled={loading}
          style={{
            display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: 600,
            background: '#FFFC00', color: '#2A2623',
            border: 'none', borderRadius: '8px', padding: '5px 12px',
            cursor: loading ? 'default' : 'pointer',
            transition: 'all .15s',
          }}
        >
          {loading ? 'LAbbI denkt…' : btnLabel}
        </button>
      </div>
      <div style={{ padding: '12px 14px', minHeight: '80px' }}>
        <StreamBlockBody text={text} loading={loading} btnLabel={btnLabel} />
      </div>
    </div>
  )
}
