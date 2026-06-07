'use client'

import { useState, useRef } from 'react'
import { DotLoader } from '@/components/ui/DotLoader'
import { QUOTA_MESSAGE } from '@/lib/quotaError'

function getMimeType(file: File): 'application/pdf' | 'text/plain' {
  if (file.type === 'application/pdf') return 'application/pdf'
  return 'text/plain'
}

async function fileToBase64(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer()
  const uint8 = new Uint8Array(arrayBuffer)
  let binary = ''
  const chunkSize = 8192
  for (let i = 0; i < uint8.length; i += chunkSize) {
    binary += String.fromCharCode(...uint8.subarray(i, i + chunkSize))
  }
  return btoa(binary)
}

const PaperclipIcon = ({ color }: { color: string }) => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48"/>
  </svg>
)

const CloseIcon = () => (
  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.5)" strokeWidth="2.5" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
)

export function MaterialAnalyseRow() {
  const [urlInput, setUrlInput] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState('')
  const [error, setError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const hasInput = urlInput.trim().length > 0 || selectedFile !== null

  const clearFile = () => {
    setSelectedFile(null)
    setError(null)
    if (fileRef.current) fileRef.current.value = ''
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 3 * 1024 * 1024) {
      setError('Datei zu groß (max. 3 MB)')
      return
    }
    setSelectedFile(file)
    setUrlInput('')
    setResult('')
    setError(null)
  }

  const handleAnalyse = async () => {
    if (loading || !hasInput) return
    setResult('')
    setError(null)
    setLoading(true)

    try {
      let body: unknown
      if (selectedFile) {
        const data = await fileToBase64(selectedFile)
        body = { type: 'file', data, mimeType: getMimeType(selectedFile), name: selectedFile.name }
      } else {
        body = { type: 'url', url: urlInput.trim() }
      }

      const res = await fetch('/api/labi/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      if (res.status === 429) { setError(QUOTA_MESSAGE); return }
      if (!res.ok || !res.body) { setError('Analyse fehlgeschlagen. Bitte erneut versuchen.'); return }

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        setResult((prev) => prev + decoder.decode(value, { stream: true }))
      }
    } catch {
      setError('Verbindungsfehler. Bitte erneut versuchen.')
    } finally {
      setLoading(false)
    }
  }

  const triggerAnalyse = () => { handleAnalyse().catch(() => undefined) }
  const inputHighlighted = urlInput.trim().length > 0
  const fileSelected = selectedFile !== null

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
      {/* Section divider */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }} />
        <span style={{
          fontSize: '9px', fontWeight: 700, letterSpacing: '.1em',
          textTransform: 'uppercase', color: 'rgba(255,255,255,0.35)', whiteSpace: 'nowrap',
        }}>
          Material analysieren
        </span>
        <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }} />
      </div>

      {/* Input row */}
      <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
        <input
          type="text"
          value={urlInput}
          onChange={(e) => { setUrlInput(e.target.value); if (fileSelected) clearFile() }}
          onKeyDown={(e) => { if (e.key === 'Enter') triggerAnalyse() }}
          placeholder="URL einfügen oder Datei wählen…"
          disabled={loading}
          style={{
            flex: 1, background: 'rgba(255,255,255,0.08)',
            border: `1px solid ${inputHighlighted ? 'rgba(255,252,0,0.4)' : 'rgba(255,255,255,0.15)'}`,
            borderRadius: '8px', padding: '7px 10px',
            fontSize: '11px', color: '#fff', outline: 'none',
            opacity: loading ? 0.6 : 1,
          }}
        />

        {/* File upload */}
        <label
          title="PDF oder Textdatei hochladen (max. 3 MB)"
          style={{
            width: '30px', height: '30px', borderRadius: '7px', flexShrink: 0,
            background: fileSelected ? 'rgba(255,252,0,0.15)' : 'rgba(255,255,255,0.08)',
            border: `1px solid ${fileSelected ? 'rgba(255,252,0,0.5)' : 'rgba(255,255,255,0.15)'}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: loading ? 'not-allowed' : 'pointer',
          }}
        >
          <input
            ref={fileRef}
            type="file"
            accept=".pdf,.txt,.md"
            style={{ display: 'none' }}
            onChange={handleFileSelect}
            disabled={loading}
          />
          <PaperclipIcon color={fileSelected ? 'rgba(255,252,0,.9)' : 'rgba(255,255,255,.7)'} />
        </label>

        {/* Send button */}
        <button
          type="button"
          onClick={triggerAnalyse}
          disabled={loading || !hasInput}
          title="Von LAbbI analysieren lassen"
          style={{
            width: '30px', height: '30px', borderRadius: '7px', flexShrink: 0,
            background: hasInput && !loading ? '#FFFC00' : 'rgba(255,255,255,0.08)',
            border: 'none',
            cursor: loading || !hasInput ? 'not-allowed' : 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            opacity: !hasInput || loading ? 0.5 : 1,
            transition: 'background .15s',
          }}
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path d="M14 8L2 2l3 6-3 6 12-6z" fill={hasInput && !loading ? '#2A2623' : 'rgba(255,255,255,.5)'} />
          </svg>
        </button>
      </div>

      {/* Selected file indicator */}
      {selectedFile && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <PaperclipIcon color="rgba(255,252,0,.7)" />
          <span style={{
            fontSize: '10px', color: 'rgba(255,252,0,0.7)',
            flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {selectedFile.name}
          </span>
          <button
            type="button"
            onClick={clearFile}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' }}
            aria-label="Datei entfernen"
          >
            <CloseIcon />
          </button>
        </div>
      )}

      {loading && <DotLoader label="LAbbI analysiert…" />}

      {error && (
        <div style={{
          fontSize: '11px', color: '#FCA5A5',
          background: 'rgba(220,38,38,0.15)', borderRadius: '6px',
          padding: '7px 10px', lineHeight: 1.55,
        }}>
          {error}
        </div>
      )}

      {result && (
        <div style={{
          background: 'rgba(255,255,255,0.06)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderLeft: '3px solid #FFFC00',
          borderRadius: '0 8px 8px 0',
          padding: '10px 12px',
          fontSize: '11.5px', color: 'rgba(255,255,255,0.85)', lineHeight: 1.7,
          maxHeight: '200px', overflowY: 'auto',
          whiteSpace: 'pre-wrap',
        }}>
          {result}{loading && <span style={{ opacity: 0.5 }}>▋</span>}
        </div>
      )}
    </div>
  )
}
