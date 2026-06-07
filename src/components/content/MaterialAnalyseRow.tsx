'use client'

import { useState, useRef } from 'react'
import { LabiChatModal } from '@/components/labi/LabiChatModal'

type MaterialBody =
  | { type: 'url'; url: string }
  | { type: 'file'; data: string; mimeType: 'application/pdf' | 'text/plain'; name: string }

function getMimeType(file: File): 'application/pdf' | 'text/plain' {
  return file.type === 'application/pdf' ? 'application/pdf' : 'text/plain'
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

export function MaterialAnalyseRow() {
  const [urlInput, setUrlInput] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [preparing, setPreparing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [modalConfig, setModalConfig] = useState<{ body: MaterialBody; name: string } | null>(null)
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
    if (file.size > 3 * 1024 * 1024) { setError('Datei zu groß (max. 3 MB)'); return }
    setSelectedFile(file)
    setUrlInput('')
    setError(null)
  }

  const handleAnalyse = () => {
    if (!hasInput || preparing) return
    setError(null)

    if (selectedFile) {
      setPreparing(true)
      fileToBase64(selectedFile)
        .then((data) => {
          setModalConfig({
            body: { type: 'file', data, mimeType: getMimeType(selectedFile), name: selectedFile.name },
            name: selectedFile.name,
          })
        })
        .catch(() => { setError('Datei konnte nicht gelesen werden.') })
        .finally(() => { setPreparing(false) })
    } else {
      const url = urlInput.trim()
      setModalConfig({ body: { type: 'url', url }, name: url })
    }
  }

  const inputHighlighted = urlInput.trim().length > 0
  const fileSelected = selectedFile !== null

  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
        {/* Section divider */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }} />
          <span style={{ fontSize: '9px', fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.35)', whiteSpace: 'nowrap' }}>
            Webseite oder Datei von LAbbI analysieren lassen
          </span>
          <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }} />
        </div>

        {/* Input row */}
        <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
          <input
            type="text"
            value={urlInput}
            onChange={(e) => { setUrlInput(e.target.value); if (fileSelected) clearFile() }}
            onKeyDown={(e) => { if (e.key === 'Enter') handleAnalyse() }}
            placeholder="URL einfügen – LAbbI liest, fasst zusammen und beantwortet Fragen"
            title="Füge eine Webseite (URL) ein oder lade eine PDF/Textdatei hoch. LAbbI analysiert den Inhalt, erklärt seine Relevanz für KI & Bildung und beantwortet deine Fragen dazu."
            disabled={preparing}
            style={{
              flex: 1, background: 'rgba(255,255,255,0.08)',
              border: `1px solid ${inputHighlighted ? 'rgba(255,252,0,0.4)' : 'rgba(255,255,255,0.15)'}`,
              borderRadius: '8px', padding: '7px 10px', fontSize: '11px', color: '#fff', outline: 'none',
              opacity: preparing ? 0.6 : 1,
            }}
          />
          <label
            title="PDF oder Textdatei hochladen (max. 3 MB)"
            style={{ width: '30px', height: '30px', borderRadius: '7px', flexShrink: 0, background: fileSelected ? 'rgba(255,252,0,0.15)' : 'rgba(255,255,255,0.08)', border: `1px solid ${fileSelected ? 'rgba(255,252,0,0.5)' : 'rgba(255,255,255,0.15)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: preparing ? 'not-allowed' : 'pointer' }}
          >
            <input ref={fileRef} type="file" accept=".pdf,.txt,.md" style={{ display: 'none' }} onChange={handleFileSelect} disabled={preparing} />
            <PaperclipIcon color={fileSelected ? 'rgba(255,252,0,.9)' : 'rgba(255,255,255,.7)'} />
          </label>
          <button
            type="button"
            onClick={handleAnalyse}
            disabled={preparing || !hasInput}
            title="Von LAbbI analysieren lassen"
            style={{ width: '30px', height: '30px', borderRadius: '7px', flexShrink: 0, background: hasInput && !preparing ? '#FFFC00' : 'rgba(255,255,255,0.08)', border: 'none', cursor: preparing || !hasInput ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: !hasInput || preparing ? 0.5 : 1, transition: 'background .15s' }}
          >
            {preparing ? (
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.6)" strokeWidth="2.5" strokeLinecap="round">
                <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4"/>
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <path d="M14 8L2 2l3 6-3 6 12-6z" fill={hasInput ? '#2A2623' : 'rgba(255,255,255,.5)'} />
              </svg>
            )}
          </button>
        </div>

        {/* File indicator */}
        {selectedFile && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <PaperclipIcon color="rgba(255,252,0,.7)" />
            <span style={{ fontSize: '10px', color: 'rgba(255,252,0,0.7)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {selectedFile.name}
            </span>
            <button type="button" onClick={clearFile} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' }} aria-label="Datei entfernen">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.5)" strokeWidth="2.5" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        )}

        {error && (
          <div style={{ fontSize: '11px', color: '#FCA5A5', background: 'rgba(220,38,38,0.15)', borderRadius: '6px', padding: '7px 10px', lineHeight: 1.55 }}>
            {error}
          </div>
        )}
      </div>

      {/* Chat modal */}
      {modalConfig && (
        <LabiChatModal
          mode="material"
          body={modalConfig.body}
          name={modalConfig.name}
          onClose={() => setModalConfig(null)}
        />
      )}
    </>
  )
}
