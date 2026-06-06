'use client'

import { useState } from 'react'

interface PromptField {
  key: string
  label: string
  placeholder: string
  multiline?: boolean
}

interface PromptGeneratorProps {
  title: string
  description: string
  fields: PromptField[]
  systemContext: string
}

export function PromptGenerator({ title, description, fields, systemContext }: PromptGeneratorProps) {
  const [values, setValues] = useState<Record<string, string>>({})
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  const allFilled = fields.every((f) => values[f.key]?.trim())

  const generate = async () => {
    if (!allFilled || loading) return

    setLoading(true)
    setResult('')

    const inputSummary = fields.map((f) => `${f.label}: ${values[f.key]}`).join('\n')

    const message = `${systemContext}

Nutzereingaben:
${inputSummary}

Erstelle präzise, wissenschaftlich fundierte Prompts die der Nutzer direkt in einem KI-System (z.B. ChatGPT, Gemini) einsetzen kann. Liefere 3 verschiedene Prompts, nummeriert, je in einem Codeblock.`

    try {
      const res = await fetch('/api/labi/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, context: { context: 'general' } }),
      })
      if (!res.ok || !res.body) { setResult('Fehler beim Generieren.'); return }

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let acc = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        acc += decoder.decode(value, { stream: true })
        setResult(acc)
      }
    } catch {
      setResult('Verbindungsfehler. Bitte versuche es erneut.')
    } finally {
      setLoading(false)
    }
  }

  const handleGenerate = () => { generate().catch(() => undefined) }

  const copyAll = () => {
    navigator.clipboard.writeText(result).catch(() => undefined)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div style={{ background: '#fff', border: '1px solid #E4E0E0', borderRadius: '14px', overflow: 'hidden' }}>
      {/* Header */}
      <div style={{
        padding: '14px 18px', background: '#F4F3F3', borderBottom: '1px solid #E4E0E0',
        display: 'flex', alignItems: 'center', gap: '10px',
      }}>
        <div style={{
          width: 28, height: 28, borderRadius: '50%', background: '#FFFC00',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2A2623" strokeWidth="2.5" strokeLinecap="round">
            <path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7z"/>
            <circle cx="12" cy="9" r="2.5"/>
          </svg>
        </div>
        <div>
          <p style={{ fontWeight: 700, fontSize: '13px', color: '#2A2623', margin: 0 }}>{title}</p>
          <p style={{ fontSize: '11px', color: '#6D6766', margin: 0 }}>{description}</p>
        </div>
      </div>

      <div style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {fields.map((f) => (
          <div key={f.key}>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#47403C', marginBottom: '4px' }}>
              {f.label}
            </label>
            {f.multiline ? (
              <textarea
                value={values[f.key] ?? ''}
                onChange={(e) => setValues((prev) => ({ ...prev, [f.key]: e.target.value }))}
                placeholder={f.placeholder}
                rows={3}
                style={{ width: '100%', fontSize: '12px', border: '1px solid #E4E0E0', borderRadius: '8px', padding: '8px 12px', resize: 'vertical', outline: 'none', fontFamily: 'inherit', color: '#2A2623', boxSizing: 'border-box' }}
              />
            ) : (
              <input
                type="text"
                value={values[f.key] ?? ''}
                onChange={(e) => setValues((prev) => ({ ...prev, [f.key]: e.target.value }))}
                placeholder={f.placeholder}
                style={{ width: '100%', fontSize: '12px', border: '1px solid #E4E0E0', borderRadius: '8px', padding: '8px 12px', outline: 'none', fontFamily: 'inherit', color: '#2A2623', boxSizing: 'border-box' }}
              />
            )}
          </div>
        ))}

        <button
          type="button"
          onClick={handleGenerate}
          disabled={loading || !allFilled}
          style={{
            alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: '6px',
            fontSize: '12px', fontWeight: 700, cursor: loading ? 'default' : 'pointer',
            background: allFilled && !loading ? '#2A2623' : '#E4E0E0',
            color: allFilled && !loading ? '#fff' : '#918C8C',
            border: 'none', borderRadius: '8px', padding: '9px 16px', transition: 'all .15s',
          }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <polygon points="5 3 19 12 5 21 5 3"/>
          </svg>
          {loading ? 'LAbbI generiert…' : 'Prompts generieren'}
        </button>

        {(result || loading) && (
          <div style={{ background: '#1a1816', borderRadius: '10px', padding: '14px 16px', position: 'relative' }}>
            {result && (
              <button
                type="button"
                onClick={copyAll}
                style={{
                  position: 'absolute', top: '10px', right: '10px',
                  display: 'flex', alignItems: 'center', gap: '4px',
                  fontSize: '10px', fontWeight: 600,
                  color: copied ? '#22C55E' : 'rgba(255,255,255,0.5)',
                  background: 'rgba(255,255,255,0.08)', border: 'none',
                  borderRadius: '6px', padding: '4px 8px', cursor: 'pointer',
                }}
              >
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  {copied
                    ? <polyline points="20 6 9 17 4 12"/>
                    : <><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></>
                  }
                </svg>
                {copied ? 'Kopiert' : 'Alles kopieren'}
              </button>
            )}
            <pre style={{
              fontSize: '11px', color: 'rgba(255,255,255,0.85)', lineHeight: 1.7,
              margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word',
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            }}>
              {result || <DotLoader />}
            </pre>
            {result && (
              <p style={{ marginTop: '10px', fontSize: '9px', color: 'rgba(255,255,255,0.25)', letterSpacing: '.04em' }}>
                KI-generiert · Prompts vor der Nutzung auf fachliche Korrektheit prüfen
              </p>
            )}
          </div>
        )}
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

function DotLoader() {
  return (
    <span style={{ display: 'inline-flex', gap: '3px' }}>
      {[0, 1, 2].map((j) => (
        <span key={j} style={{ width: '5px', height: '5px', background: 'rgba(255,255,255,0.3)', borderRadius: '50%', animation: `dot-blink 1.2s ${j * 0.2}s ease-in-out infinite` }} />
      ))}
    </span>
  )
}
