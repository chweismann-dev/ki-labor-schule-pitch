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

function StreamBody({ text, loading, placeholder }: { text: string; loading: boolean; placeholder: string }) {
  if (text) {
    return (
      <pre style={{ fontSize: '11px', color: '#47403C', lineHeight: 1.7, margin: 0, whiteSpace: 'pre-wrap', fontFamily: 'inherit', overflowWrap: 'break-word', wordBreak: 'break-word' }}>
        {text}
        <span style={{ display: 'block', marginTop: '8px', fontSize: '9px', color: '#918C8C', letterSpacing: '.04em' }}>
          KI-generiert · Inhaltlich prüfen
        </span>
      </pre>
    )
  }
  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#918C8C', padding: '8px 0' }}>
        <DotLoader /> {placeholder}
      </div>
    )
  }
  return <p style={{ fontSize: '12px', color: '#BBB6B5', fontStyle: 'italic', margin: 0 }}>Parameter eingeben und generieren.</p>
}

const WORKFLOW_STEPS = [
  { n: 1, label: 'Rahmenbedingungen festlegen' },
  { n: 2, label: 'Fortbildungsplan generieren' },
  { n: 3, label: 'Handout erstellen' },
]

type QuellenItem = { quelle: string; zusammenfassung: string | null; modul: string }

interface Station2Props {
  thema: string
  selectedQuellenItems: QuellenItem[]
}

export function Station2({ thema, selectedQuellenItems }: Station2Props) {
  const [fortbildungsDauer, setFortbildungsDauer] = useState('90')
  const [zielgruppe, setZielgruppe] = useState('')
  const lernziele = useStreamingText()
  const handout = useStreamingText()

  const quellenBlock = selectedQuellenItems.length > 0
    ? '\n\nEmpfohlene Quellen (mit kuratierten Zusammenfassungen):\n' + selectedQuellenItems.slice(0, 8).map((item, i) => {
        const summary = item.zusammenfassung?.trim() ? ` – ${item.zusammenfassung.slice(0, 150)}` : ''
        return `${i + 1}. [${item.modul}] ${item.quelle}${summary}`
      }).join('\n')
    : ''

  const runLernziele = () => {
    const zielgruppeLabel = zielgruppe || 'Lehrkräfte allgemein'
    const msg = `Erstelle einen strukturierten Fortbildungsplan für das Thema "${thema || 'KI in der Bildung'}".\nDauer: ${fortbildungsDauer} Minuten\nZielgruppe: ${zielgruppeLabel}\n\nDer Plan soll enthalten:\n1. 3–5 SMART-Lernziele\n2. Zeitplanung mit Phasen (Einstieg, Erarbeitung, Sicherung)\n3. Empfohlene Methoden je Phase${quellenBlock}\n\nFormat: übersichtlich, für Fortbildner direkt nutzbar. Kein Markdown.`
    lernziele.run(msg).catch(() => undefined)
  }

  const runHandout = () => {
    const zielgruppeLabel = zielgruppe || 'Lehrkräfte'
    const msg = `Erstelle ein Teilnehmer-Handout für eine Fortbildung zu "${thema || 'KI in der Bildung'}" (${fortbildungsDauer} Min.) für ${zielgruppeLabel}.${quellenBlock}\n\nDas Handout soll enthalten:\n- Thema und Lernziele (kurz)\n- 3–4 Kernthesen/Kernaussagen\n- Reflexionsfragen für die eigene Unterrichtspraxis\n- Weiterführende Ressourcen (2–3 Links/Titel)\n\nStil: kompakt, DIN A4, eine Seite, für Teilnehmer. Kein Markdown.`
    handout.run(msg).catch(() => undefined)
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

      {/* Schritt 1: Rahmenbedingungen */}
      <div style={{ background: '#fff', border: '1px solid #E4E0E0', borderRadius: '12px', overflow: 'hidden' }}>
        <div style={{ padding: '11px 14px', borderBottom: '1px solid #E4E0E0', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{
            width: 22, height: 22, borderRadius: '50%', background: '#F4F3F3', color: '#2A2623',
            fontSize: '10px', fontWeight: 900, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>1</span>
          <div>
            <p style={{ fontWeight: 700, fontSize: '13px', color: '#2A2623', margin: 0 }}>Rahmenbedingungen</p>
            <p style={{ fontSize: '10px', color: '#6D6766', margin: '2px 0 0' }}>Lege Dauer und Zielgruppe fest — danach Plan und Handout generieren.</p>
          </div>
        </div>
        <div style={{ padding: '14px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#47403C', marginBottom: '4px' }}>
              Dauer (Minuten)
            </label>
            <select
              value={fortbildungsDauer}
              onChange={(e) => setFortbildungsDauer(e.target.value)}
              style={{ width: '100%', fontSize: '13px', border: '1px solid #E4E0E0', borderRadius: '8px', padding: '8px 10px', background: '#fff', color: '#2A2623' }}
            >
              {['45', '60', '90', '120', '180', '240'].map((d) => (
                <option key={d} value={d}>{d} Minuten</option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#47403C', marginBottom: '4px' }}>
              Zielgruppe
            </label>
            <input
              type="text"
              value={zielgruppe}
              onChange={(e) => setZielgruppe(e.target.value)}
              placeholder="z.B. Grundschullehrkräfte"
              style={{ width: '100%', fontSize: '13px', border: '1px solid #E4E0E0', borderRadius: '8px', padding: '8px 10px', color: '#2A2623', boxSizing: 'border-box', outline: 'none' }}
            />
          </div>
        </div>
      </div>

      {/* Schritt 2 + 3 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <div style={{ background: '#fff', border: '1px solid #E4E0E0', borderRadius: '12px', overflow: 'hidden' }}>
          <div style={{ padding: '11px 14px', borderBottom: '1px solid #E4E0E0', display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
            <span style={{
              width: 22, height: 22, borderRadius: '50%', background: '#F4F3F3', color: '#2A2623',
              fontSize: '10px', fontWeight: 900, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '1px',
            }}>2</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontWeight: 700, fontSize: '13px', color: '#2A2623', margin: 0 }}>Fortbildungsplan</p>
              <p style={{ fontSize: '10px', color: '#6D6766', margin: '2px 0 0' }}>Lernziele · Zeitplanung · Methoden</p>
            </div>
            <button type="button" onClick={runLernziele} disabled={lernziele.loading} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: 600, background: '#FFFC00', color: '#2A2623', border: 'none', borderRadius: '8px', padding: '5px 12px', cursor: lernziele.loading ? 'default' : 'pointer', flexShrink: 0 }}>
              {lernziele.loading ? 'Erstelle…' : 'Plan erstellen'}
            </button>
          </div>
          <div style={{ padding: '12px 14px', minHeight: '120px', maxHeight: '480px', overflowY: 'auto' }}>
            <StreamBody text={lernziele.text} loading={lernziele.loading} placeholder="LAbbI erstellt Plan …" />
          </div>
        </div>

        <div style={{ background: '#fff', border: '1px solid #E4E0E0', borderRadius: '12px', overflow: 'hidden' }}>
          <div style={{ padding: '11px 14px', borderBottom: '1px solid #E4E0E0', display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
            <span style={{
              width: 22, height: 22, borderRadius: '50%', background: '#F4F3F3', color: '#2A2623',
              fontSize: '10px', fontWeight: 900, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '1px',
            }}>3</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontWeight: 700, fontSize: '13px', color: '#2A2623', margin: 0 }}>Teilnehmer-Handout</p>
              <p style={{ fontSize: '10px', color: '#6D6766', margin: '2px 0 0' }}>Kernthesen · Reflexion · Ressourcen</p>
            </div>
            <button type="button" onClick={runHandout} disabled={handout.loading} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: 600, background: '#FFFC00', color: '#2A2623', border: 'none', borderRadius: '8px', padding: '5px 12px', cursor: handout.loading ? 'default' : 'pointer', flexShrink: 0 }}>
              {handout.loading ? 'Erstelle…' : 'Handout erstellen'}
            </button>
          </div>
          <div style={{ padding: '12px 14px', minHeight: '120px', maxHeight: '480px', overflowY: 'auto' }}>
            <StreamBody text={handout.text} loading={handout.loading} placeholder="LAbbI erstellt Handout …" />
          </div>
        </div>
      </div>

      <PromptGenerator
        title="Prompt-Generator · Fortbildungsmaterial"
        description="Generiere Prompts für die Erstellung von Fortbildungsmaterial mit KI-Tools"
        fields={[
          { key: 'thema', label: 'Fortbildungsthema', placeholder: 'z.B. Ethische Fragen beim KI-Einsatz im Unterricht' },
          { key: 'zielgruppe', label: 'Zielgruppe & Vorwissen', placeholder: 'z.B. Berufsschullehrkräfte ohne KI-Vorwissen' },
          { key: 'materialart', label: 'Gewünschtes Material', placeholder: 'z.B. Fallstudien, Quiz, Gruppenaufgaben, Präsentation' },
        ]}
        systemContext="Du bist ein Experte für Fortbildungsdesign und KI-gestützte Materialerstellung im Bildungsbereich. Erstelle Prompts, die Lehrkräfte und Fortbildner dabei unterstützen, hochwertiges Fortbildungsmaterial zu KI in der Bildung mit KI-Tools zu erstellen."
      />
    </div>
  )
}
