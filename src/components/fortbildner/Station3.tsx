'use client'

import { useState } from 'react'
import { PromptGenerator } from './PromptGenerator'
import { DotLoader } from '@/components/ui/DotLoader'
import { MarkdownOutput } from '@/components/ui/MarkdownOutput'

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
    return <MarkdownOutput text={text} fontSize="11px" />
  }
  if (loading) {
    return <DotLoader label={loadingLabel} />
  }
  return <p style={{ fontSize: '12px', color: '#BBB6B5', fontStyle: 'italic', margin: 0 }}>Auf &ldquo;Generieren&rdquo; klicken um zu starten.</p>
}

const WORKFLOW_STEPS = [
  { n: 1, label: 'Lernziele formulieren' },
  { n: 2, label: 'Evaluationsbogen erstellen' },
]

interface Station3Props {
  thema: string
}

export function Station3({ thema }: Station3Props) {
  const [evalFokus, setEvalFokus] = useState('')
  const lernziele = useStreamingText()
  const evaluation = useStreamingText()
  const themaLabel = thema.trim() || 'KI in der Bildung'

  const runLernziele = () => {
    const msg = `Erstelle 4 SMART-Lernziele für eine Fortbildung zum Thema "${themaLabel}".\n\nSMART bedeutet: Spezifisch, Messbar, Attraktiv, Realistisch, Terminiert.\nFormat: Für jedes Lernziel eine Zeile, beginnend mit "Die Teilnehmenden können …"\nNiveau: Fortbildung für Lehrkräfte, anspruchsvoll aber praxisnah.`
    lernziele.run(msg).catch(() => undefined)
  }

  const runEvaluation = () => {
    const fokusHint = evalFokus ? `\nBewertungsfokus: ${evalFokus}` : ''
    const msg = `Erstelle einen Evaluationsbogen für eine Fortbildung zu "${themaLabel}".${fokusHint}\n\nDer Bogen soll enthalten:\n1. Bewertung der Fortbildungsinhalte (Skala 1–5, 4 Items)\n2. Bewertung der Methodik (Skala 1–5, 3 Items)\n3. Transferbezug: Was nehme ich in meinen Unterricht mit? (offen)\n4. Gesamtnote und freier Kommentar\n\nFormat: tabellarisch, für Papierausdruck geeignet.`
    evaluation.run(msg).catch(() => undefined)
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
