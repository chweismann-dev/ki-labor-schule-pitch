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

function StreamBody({ text, loading, loadingLabel }: { text: string; loading: boolean; loadingLabel: string }) {
  if (text) {
    return (
      <pre style={{ fontSize: '11px', color: '#47403C', lineHeight: 1.7, margin: 0, whiteSpace: 'pre-wrap', fontFamily: 'inherit', overflowWrap: 'break-word', wordBreak: 'break-word' }}>
        {text}
        <span style={{ display: 'block', marginTop: '8px', fontSize: '9px', color: '#918C8C' }}>KI-generiert</span>
      </pre>
    )
  }
  if (loading) {
    return <DotLoader label={loadingLabel} />
  }
  return <p style={{ fontSize: '12px', color: '#BBB6B5', fontStyle: 'italic', margin: 0 }}>Thema eingeben und generieren.</p>
}

const WORKFLOW_STEPS = [
  { n: 1, label: 'Lernziele formulieren' },
  { n: 2, label: 'Evaluationsbogen erstellen' },
  { n: 3, label: 'Präsentationsmodus starten' },
]

interface Station3Props {
  thema: string
}

export function Station3({ thema }: Station3Props) {
  const [lernzielThema, setLernzielThema] = useState(thema)
  const [evalFokus, setEvalFokus] = useState('')
  const [praesMode, setPraesMode] = useState(false)
  const lernziele = useStreamingText()
  const evaluation = useStreamingText()

  const runLernziele = () => {
    const msg = `Erstelle 4 SMART-Lernziele für eine Fortbildung zum Thema "${lernzielThema || 'KI in der Bildung'}".\n\nSMART bedeutet: Spezifisch, Messbar, Attraktiv, Realistisch, Terminiert.\nFormat: Für jedes Lernziel eine Zeile, beginnend mit "Die Teilnehmenden können …"\nNiveau: Fortbildung für Lehrkräfte, anspruchsvoll aber praxisnah.`
    lernziele.run(msg).catch(() => undefined)
  }

  const runEvaluation = () => {
    const fokusHint = evalFokus ? `\nBewertungsfokus: ${evalFokus}` : ''
    const msg = `Erstelle einen Evaluationsbogen für eine Fortbildung zu "${lernzielThema || 'KI in der Bildung'}".${fokusHint}\n\nDer Bogen soll enthalten:\n1. Bewertung der Fortbildungsinhalte (Skala 1–5, 4 Items)\n2. Bewertung der Methodik (Skala 1–5, 3 Items)\n3. Transferbezug: Was nehme ich in meinen Unterricht mit? (offen)\n4. Gesamtnote und freier Kommentar\n\nFormat: tabellarisch, für Papierausdruck geeignet.`
    evaluation.run(msg).catch(() => undefined)
  }

  if (praesMode) {
    return (
      <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: '#1a1816', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px' }}>
        <div style={{ maxWidth: '800px', width: '100%', textAlign: 'center' }}>
          <p style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '.15em', textTransform: 'uppercase', color: 'rgba(255,252,0,0.7)', marginBottom: '20px' }}>
            Präsentationsmodus · KI-Labor Schule
          </p>
          <h1 style={{ fontSize: '48px', fontWeight: 900, color: '#fff', lineHeight: 1.2, marginBottom: '24px' }}>
            {lernzielThema || 'KI in der Bildung'}
          </h1>
          <div style={{ height: '3px', background: '#FFFC00', width: '80px', margin: '0 auto 32px' }} />
          {lernziele.text && (
            <div style={{ textAlign: 'left', background: 'rgba(255,255,255,0.06)', borderRadius: '12px', padding: '24px', marginBottom: '24px' }}>
              <p style={{ fontSize: '14px', fontWeight: 700, color: 'rgba(255,252,0,0.8)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '.06em' }}>Lernziele</p>
              <pre style={{ fontSize: '15px', color: 'rgba(255,255,255,0.9)', lineHeight: 1.8, margin: 0, whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}>
                {lernziele.text}
              </pre>
            </div>
          )}
          <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.2)', letterSpacing: '.06em' }}>KI-generiert · Kein Ersatz für Primärquellen</p>
        </div>
        <button onClick={() => setPraesMode(false)} style={{ position: 'fixed', top: '20px', right: '20px', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px', padding: '8px 14px', color: '#fff', fontSize: '12px', cursor: 'pointer', fontWeight: 600 }}>
          ✕ Beenden
        </button>
      </div>
    )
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

      {/* Thema-Eingabe */}
      <div>
        <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#47403C', marginBottom: '4px' }}>
          Fortbildungsthema
        </label>
        <input
          type="text"
          value={lernzielThema}
          onChange={(e) => setLernzielThema(e.target.value)}
          placeholder="z.B. KI-Tools kritisch beurteilen"
          style={{ width: '100%', fontSize: '13px', border: '1px solid #E4E0E0', borderRadius: '8px', padding: '9px 12px', color: '#2A2623', outline: 'none', boxSizing: 'border-box' }}
        />
      </div>

      {/* Schritt 1 + 2 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <div style={{ background: '#fff', border: '1px solid #E4E0E0', borderRadius: '12px', overflow: 'hidden' }}>
          <div style={{ padding: '11px 14px', borderBottom: '1px solid #E4E0E0', display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
            <span style={{
              width: 22, height: 22, borderRadius: '50%', background: '#F4F3F3', color: '#2A2623',
              fontSize: '10px', fontWeight: 900, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '1px',
            }}>1</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontWeight: 700, fontSize: '13px', color: '#2A2623', margin: 0 }}>SMART-Lernziele</p>
              <p style={{ fontSize: '10px', color: '#6D6766', margin: '2px 0 0' }}>Spezifisch · Messbar · Realistisch</p>
            </div>
            <button type="button" onClick={runLernziele} disabled={lernziele.loading} style={{ fontSize: '11px', fontWeight: 600, background: '#FFFC00', color: '#2A2623', border: 'none', borderRadius: '8px', padding: '5px 12px', cursor: lernziele.loading ? 'default' : 'pointer', flexShrink: 0 }}>
              {lernziele.loading ? 'Generiere…' : 'Generieren'}
            </button>
          </div>
          <div style={{ padding: '12px 14px', minHeight: '100px', maxHeight: '380px', overflowY: 'auto' }}>
            <StreamBody text={lernziele.text} loading={lernziele.loading} loadingLabel="LAbbI formuliert Lernziele …" />
          </div>
        </div>

        <div style={{ background: '#fff', border: '1px solid #E4E0E0', borderRadius: '12px', overflow: 'hidden' }}>
          <div style={{ padding: '11px 14px', borderBottom: '1px solid #E4E0E0', display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
            <span style={{
              width: 22, height: 22, borderRadius: '50%', background: '#F4F3F3', color: '#2A2623',
              fontSize: '10px', fontWeight: 900, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '1px',
            }}>2</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontWeight: 700, fontSize: '13px', color: '#2A2623', margin: 0 }}>Evaluationsbogen</p>
              <p style={{ fontSize: '10px', color: '#6D6766', margin: '2px 0 0' }}>Feedback · Transfer · Gesamteindruck</p>
            </div>
            <button type="button" onClick={runEvaluation} disabled={evaluation.loading} style={{ fontSize: '11px', fontWeight: 600, background: '#FFFC00', color: '#2A2623', border: 'none', borderRadius: '8px', padding: '5px 12px', cursor: evaluation.loading ? 'default' : 'pointer', flexShrink: 0 }}>
              {evaluation.loading ? 'Erstelle…' : 'Bogen erstellen'}
            </button>
          </div>
          <div>
            <div style={{ padding: '8px 14px 0' }}>
              <input type="text" value={evalFokus} onChange={(e) => setEvalFokus(e.target.value)} placeholder="Bewertungsfokus (optional)" style={{ width: '100%', fontSize: '11px', border: '1px solid #E4E0E0', borderRadius: '6px', padding: '5px 8px', color: '#2A2623', outline: 'none', boxSizing: 'border-box' }} />
            </div>
            <div style={{ padding: '10px 14px', minHeight: '80px', maxHeight: '400px', overflowY: 'auto' }}>
              <StreamBody text={evaluation.text} loading={evaluation.loading} loadingLabel="LAbbI erstellt Bogen …" />
            </div>
          </div>
        </div>
      </div>

      {/* Schritt 3: Präsentationsmodus */}
      <div style={{ background: '#1a1816', borderRadius: '14px', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '14px' }}>
        <span style={{
          width: 26, height: 26, borderRadius: '50%', background: 'rgba(255,252,0,0.15)', border: '1.5px solid rgba(255,252,0,0.4)',
          color: '#FFFC00', fontSize: '11px', fontWeight: 900,
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>3</span>
        <div style={{ flex: 1 }}>
          <p style={{ fontWeight: 700, fontSize: '14px', color: '#fff', margin: '0 0 2px' }}>Präsentationsmodus</p>
          <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', margin: 0 }}>Vollbild — minimales UI, Thema und Lernziele im Fokus</p>
        </div>
        <button type="button" onClick={() => setPraesMode(true)} style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0, background: '#FFFC00', color: '#2A2623', border: 'none', borderRadius: '10px', padding: '10px 20px', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>
          </svg>
          Vollbild starten
        </button>
      </div>

      <PromptGenerator
        title="Prompt-Generator · Workshop & Unterricht"
        description="Erstelle Prompts für KI-gestützte Workshop-Aktivitäten und Unterrichtsszenarien"
        fields={[
          { key: 'szenario', label: 'Workshop-Szenario oder Unterrichtssituation', placeholder: 'z.B. Gruppenarbeit zur Beurteilung von KI-generierten Texten', multiline: true },
          { key: 'methode', label: 'Gewünschte Methode', placeholder: 'z.B. Think-Pair-Share, Fishbowl, Stationenlernen' },
          { key: 'ziel', label: 'Lernziel', placeholder: 'z.B. Kritische KI-Kompetenz entwickeln' },
        ]}
        systemContext="Du bist ein Experte für aktive Lernmethoden, Workshop-Design und KI-Didaktik im Bildungsbereich. Erstelle Prompts, die Lehrkräfte und Fortbildner dabei unterstützen, interaktive Workshop-Aktivitäten und KI-gestützte Unterrichtsszenarien zu gestalten."
      />

    </div>
  )
}
