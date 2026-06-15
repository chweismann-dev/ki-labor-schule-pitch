'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import type { ContentItem } from '@/db/schema'
import { MODULE_COLORS } from '@/lib/modules'
import { QUOTA_MESSAGE } from '@/lib/quotaError'
import { LabiSpinner } from '@/components/ui/LabiSpinner'

type DocTyp = 'Literaturuebersicht' | 'OnePager' | 'Fortbildungsplan'

interface Props {
  typ: DocTyp
  thema: string
  selectedItems: ContentItem[]
  sessionId: string
  onClose: () => void
}

interface ChatMsg { role: 'user' | 'labi'; text: string }

const DOC_LABELS: Record<DocTyp, string> = {
  Literaturuebersicht: 'Literaturübersicht',
  OnePager: 'OnePager',
  Fortbildungsplan: 'Fortbildungsplan',
}

// ── HTML-Vorschau je Dokumenttyp ─────────────────────────────────────────────

function PreviewLiteraturuebersicht({ items, thema }: { items: ContentItem[]; thema: string }) {
  return (
    <div style={{ fontFamily: 'Georgia, serif', fontSize: '12px', color: '#2A2623', lineHeight: 1.5 }}>
      <div style={{ marginBottom: '14px' }}>
        <div style={{ fontSize: '18px', fontWeight: 700, marginBottom: '3px' }}>Literaturübersicht</div>
        <div style={{ fontSize: '11px', color: '#6D6766' }}>Thema: {thema} · {items.length} Quellen · KI-Labor Schule</div>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10px', tableLayout: 'fixed' }}>
          <colgroup>
            <col style={{ width: '35%' }} />
            <col style={{ width: '8%' }} />
            <col style={{ width: '10%' }} />
            <col style={{ width: '10%' }} />
            <col style={{ width: '37%' }} />
          </colgroup>
          <thead>
            <tr style={{ background: '#F4F3F3' }}>
              {['Quelle (APA 7)', 'Modul', 'Typ', 'Güte', 'Zusammenfassung'].map((h) => (
                <th key={h} style={{ padding: '6px 8px', textAlign: 'left', fontWeight: 700, borderBottom: '2px solid #E4E0E0', color: '#2A2623' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.slice(0, 8).map((item, i) => (
              <tr key={item.id} style={{ background: i % 2 === 0 ? '#fff' : '#F9F8F8' }}>
                <td style={{ padding: '5px 8px', borderBottom: '1px solid #E4E0E0', maxWidth: '200px', color: '#47403C' }}>{item.quelle.slice(0, 80)}{item.quelle.length > 80 ? '…' : ''}</td>
                <td style={{ padding: '5px 8px', borderBottom: '1px solid #E4E0E0' }}>
                  <span style={{ background: MODULE_COLORS[item.modul] ?? '#47403C', color: '#fff', fontSize: '9px', fontWeight: 700, padding: '1px 5px', borderRadius: '4px' }}>{item.modul}</span>
                </td>
                <td style={{ padding: '5px 8px', borderBottom: '1px solid #E4E0E0', color: '#6D6766' }}>{item.materialform}</td>
                <td style={{ padding: '5px 8px', borderBottom: '1px solid #E4E0E0', color: '#6D6766' }}>{'★'.repeat(item.sterne)}</td>
                <td style={{ padding: '5px 8px', borderBottom: '1px solid #E4E0E0', color: '#6D6766', maxWidth: '180px' }}>{(item.zusammenfassung ?? '').slice(0, 100)}{(item.zusammenfassung?.length ?? 0) > 100 ? '…' : ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length > 8 && <div style={{ fontSize: '10px', color: '#918C8C', marginTop: '6px', textAlign: 'center' }}>+ {items.length - 8} weitere Quellen im PDF</div>}
      </div>
    </div>
  )
}

function PreviewOnePager({ items, thema, docText }: { items: ContentItem[]; thema: string; docText: string }) {
  const byModule = items.reduce<Record<string, ContentItem[]>>((acc, item) => {
    acc[item.modul] = [...(acc[item.modul] ?? []), item]; return acc
  }, {})

  return (
    <div style={{ fontFamily: 'Helvetica, Arial, sans-serif', fontSize: '11px', color: '#2A2623' }}>
      <div style={{ background: '#2A2623', padding: '16px 18px', borderRadius: '6px', marginBottom: '14px' }}>
        <div style={{ fontSize: '18px', fontWeight: 700, color: '#FFFC00', marginBottom: '4px' }}>OnePager: {thema.slice(0, 60)}</div>
        <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.65)' }}>{items.length} Quellen · KI-Labor Schule · {new Date().getFullYear()}</div>
      </div>
      {docText ? (
        <div style={{ background: '#F4F3F3', borderLeft: '3px solid #FFFC00', padding: '12px 14px', marginBottom: '14px', fontSize: '11px', color: '#47403C', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
          {docText}
        </div>
      ) : (
        <div style={{ height: '60px', background: '#F4F3F3', borderRadius: '4px', marginBottom: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ color: '#BBB6B5', fontSize: '11px' }}>Zusammenfassung wird generiert…</span>
        </div>
      )}
      {Object.entries(byModule).map(([mod, modItems]) => (
        <div key={mod} style={{ marginBottom: '10px' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#2A2623', borderBottom: '1px solid #FFFC00', paddingBottom: '3px', marginBottom: '6px' }}>{mod} — {modItems.length} Quellen</div>
          {modItems.slice(0, 2).map((item) => (
            <div key={item.id} style={{ paddingLeft: '8px', borderLeft: '2px solid #E4E0E0', marginBottom: '5px' }}>
              <div style={{ fontSize: '9px', fontWeight: 700, color: '#2A2623' }}>{item.quelle.slice(0, 90)}{item.quelle.length > 90 ? '…' : ''}</div>
              <div style={{ fontSize: '8px', color: '#6D6766' }}>{(item.zusammenfassung ?? '').slice(0, 120)}{(item.zusammenfassung?.length ?? 0) > 120 ? '…' : ''}</div>
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

function PreviewFortbildungsplan({ items, thema, docText }: { items: ContentItem[]; thema: string; docText: string }) {
  const moduleIds = [...new Set(items.map((i) => i.modul))].sort()
  const avgSterne = Math.round(items.reduce((s, i) => s + i.sterne, 0) / items.length * 10) / 10

  return (
    <div style={{ fontFamily: 'Helvetica, Arial, sans-serif', fontSize: '11px', color: '#2A2623' }}>
      <div style={{ height: '4px', background: '#FFFC00', borderRadius: '2px', marginBottom: '14px' }} />
      <div style={{ marginBottom: '14px' }}>
        <div style={{ fontSize: '20px', fontWeight: 700, color: '#2A2623', marginBottom: '3px' }}>Fortbildungsplan</div>
        <div style={{ fontSize: '11px', color: '#6D6766', marginBottom: '2px' }}>{thema || 'KI in der Bildung'} · {items.length} Quellen aus {moduleIds.length} Modulen</div>
        <div style={{ fontSize: '9px', color: '#918C8C' }}>KI-Labor Schule · Erstellt am {new Date().toLocaleDateString('de-DE')}</div>
      </div>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
        {[
          { n: items.length, l: 'Quellen' },
          { n: moduleIds.length, l: 'Module' },
          { n: avgSterne, l: 'Ø Bewertung' },
        ].map(({ n, l }) => (
          <div key={l} style={{ flex: 1, border: '1px solid #E4E0E0', borderRadius: '6px', padding: '8px 10px' }}>
            <div style={{ fontSize: '16px', fontWeight: 700 }}>{n}</div>
            <div style={{ fontSize: '8px', color: '#918C8C' }}>{l}</div>
          </div>
        ))}
      </div>
      {docText ? (
        <div>
          <div style={{ fontSize: '12px', fontWeight: 700, borderBottom: '1px solid #E4E0E0', paddingBottom: '4px', marginBottom: '8px' }}>Fortbildungsinhalt</div>
          <div style={{ fontSize: '11px', color: '#47403C', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{docText}</div>
        </div>
      ) : (
        <div style={{ height: '80px', background: '#F4F3F3', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ color: '#BBB6B5', fontSize: '11px' }}>Fortbildungsplan wird generiert…</span>
        </div>
      )}
    </div>
  )
}

function DocPreviewHtml({ typ, thema, docText, items }: { typ: DocTyp; thema: string; docText: string; items: ContentItem[] }) {
  if (typ === 'Literaturuebersicht') return <PreviewLiteraturuebersicht items={items} thema={thema} />
  if (typ === 'OnePager') return <PreviewOnePager items={items} thema={thema} docText={docText} />
  return <PreviewFortbildungsplan items={items} thema={thema} docText={docText} />
}

// ── Modal ────────────────────────────────────────────────────────────────────

export function DocPreviewModal({ typ, thema, selectedItems, sessionId, onClose }: Props) {
  const [docText, setDocText] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [chatMessages, setChatMessages] = useState<ChatMsg[]>([])
  const [input, setInput] = useState('')
  const [downloadLoading, setDownloadLoading] = useState(false)
  const [downloadError, setDownloadError] = useState<string | null>(null)

  const docTextRef = useRef('')
  const historyRef = useRef<{ role: 'user' | 'model'; text: string }[]>([])
  const inputRef = useRef<HTMLInputElement>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  // Ref-guard prevents double-invocation in React StrictMode: refs are synchronous
  // and persist across the two mount cycles that StrictMode triggers in development.
  const isRunningRef = useRef(false)

  useEffect(() => { docTextRef.current = docText }, [docText])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [chatMessages])

  const streamResponse = useCallback(async (userMessage: string) => {
    if (isStreaming) return
    setIsStreaming(true)

    const history = historyRef.current
    setChatMessages((prev) => [...prev, { role: 'user', text: userMessage }, { role: 'labi', text: '' }])

    let acc = ''
    try {
      const res = await fetch('/api/labi/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          context: { context: 'doc', typ, thema },
          history,
        }),
      })
      if (!res.ok || !res.body) throw new Error(res.status === 429 ? 'QUOTA_EXCEEDED' : 'error')
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      for (;;) {
        const { done, value } = await reader.read()
        if (done) {
          const tail = decoder.decode()
          if (tail) {
            acc += tail
            setDocText(acc)
            setChatMessages((prev) => {
              const next = [...prev]
              next[next.length - 1] = { role: 'labi', text: acc }
              return next
            })
          }
          break
        }
        acc += decoder.decode(value, { stream: true })
        setDocText(acc)
        setChatMessages((prev) => {
          const next = [...prev]
          next[next.length - 1] = { role: 'labi', text: acc }
          return next
        })
      }
      historyRef.current = [
        ...history,
        { role: 'user', text: userMessage },
        { role: 'model', text: acc },
      ]
    } catch (err) {
      const msg = err instanceof Error && err.message === 'QUOTA_EXCEEDED' ? QUOTA_MESSAGE : 'Fehler. Bitte versuche es erneut.'
      setChatMessages((prev) => {
        const next = [...prev]
        next[next.length - 1] = { role: 'labi', text: msg }
        return next
      })
    } finally {
      setIsStreaming(false)
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [isStreaming, typ, thema])

  const isLiteratur = typ === 'Literaturuebersicht'

  // Initial generation: server builds the prompt (supports admin overrides).
  // isRunningRef is checked synchronously so StrictMode's double-mount cannot
  // trigger a second fetch call before the first one has started.
  const streamDocInit = useCallback(async () => {
    if (isLiteratur) return
    if (isRunningRef.current) return
    isRunningRef.current = true
    setIsStreaming(true)
    let acc = ''
    try {
      const res = await fetch('/api/labi/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: '',
          context: { context: 'doc-init', typ, thema, itemIds: selectedItems.map((i) => i.id) },
          history: [],
        }),
      })
      if (!res.ok || !res.body) throw new Error(res.status === 429 ? 'QUOTA_EXCEEDED' : 'error')
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      for (;;) {
        const { done, value } = await reader.read()
        if (done) {
          const tail = decoder.decode()
          if (tail) { acc += tail; setDocText(acc) }
          break
        }
        acc += decoder.decode(value, { stream: true })
        setDocText(acc)
      }
      // Seed history so follow-ups have context
      historyRef.current = [
        { role: 'user', text: 'Dokument erstellen' },
        { role: 'model', text: acc },
      ]
    } catch (err) {
      const msg = err instanceof Error && err.message === 'QUOTA_EXCEEDED' ? QUOTA_MESSAGE : 'Fehler beim Generieren. Bitte erneut versuchen.'
      setDocText(msg)
    } finally {
      isRunningRef.current = false
      setIsStreaming(false)
    }
  }, [typ, thema, selectedItems, isLiteratur])

  useEffect(() => {
    // Intentional: streamDocInit is async and called once on mount (protected by isRunningRef)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void streamDocInit()
  }, [streamDocInit])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isStreaming) return
    void streamResponse(input)
    setInput('')
  }

  const handleDownload = async () => {
    setDownloadLoading(true)
    setDownloadError(null)
    try {
      const res = await fetch('/api/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          typ,
          thema,
          itemIds: selectedItems.map((i) => i.id),
          docText: docTextRef.current || undefined,
        }),
      })
      if (!res.ok) throw new Error('PDF-Generierung fehlgeschlagen')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${DOC_LABELS[typ].replace(/ü/g, 'ue')}-${Date.now()}.pdf`
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      setDownloadError(err instanceof Error ? err.message : 'Download fehlgeschlagen.')
    } finally {
      setDownloadLoading(false)
    }
  }

  // Chat messages to display: the init result is stored in docText, not in
  // chatMessages, so the list starts empty and only shows user<->LAbbI exchanges.
  const visibleMessages = chatMessages

  // Whether the initial generation is still in progress (no text yet)
  const isInitialLoading = isStreaming && docText === ''

  // Chat panel becomes available once the document text has been generated
  const isChatReady = docText !== '' && !isInitialLoading

  const renderMessageContent = (msg: (typeof chatMessages)[0]) => {
    const isLabiLoading = msg.role === 'labi' && !msg.text
    if (isLabiLoading) {
      return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', opacity: 0.8 }}>
          <svg aria-hidden="true" style={{ animation: 'labi-spin 1.1s linear infinite' }} width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#6D6766" strokeWidth="2.5" strokeLinecap="round">
            <path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7z"/>
            <circle cx="12" cy="9" r="2.5"/>
          </svg>
          <span style={{ fontSize: '10px', color: '#6D6766' }}>LAbbI schreibt…</span>
        </span>
      )
    }

    if (msg.role === 'labi') {
      return <span style={{ fontSize: '10px', color: '#6D6766' }}>Dokument aktualisiert ✓</span>
    }

    return msg.text
  }

  const renderRightPanel = () => {
    if (isLiteratur) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, gap: '16px', padding: '28px 20px', textAlign: 'center' }}>
          <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#2A2623', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFFC00" strokeWidth="2.5" strokeLinecap="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
            </svg>
          </div>
          <div>
            <p style={{ fontSize: '13px', fontWeight: 700, color: '#2A2623', margin: '0 0 6px' }}>Bereit zum Download</p>
            <p style={{ fontSize: '11px', color: '#6D6766', margin: 0, lineHeight: 1.5 }}>{selectedItems.length} Quellen aus der Wissensdatenbank werden als tabellarische Literaturübersicht exportiert.</p>
          </div>
          <p style={{ fontSize: '10px', color: '#BBB6B5', margin: 0 }}>Kein KI-Inhalt — nur kuratierte Quellen</p>
        </div>
      )
    }

    if (isInitialLoading) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, gap: '16px', padding: '32px 24px' }}>
          <LabiSpinner label="LAbbI generiert dein Dokument…" size="md" />
          <p style={{ fontSize: '10px', color: '#BBB6B5', margin: 0, textAlign: 'center', maxWidth: '180px', lineHeight: 1.5 }}>
            Das kann einige Sekunden dauern. KI-Inhalte bitte vor dem Download prüfen.
          </p>
        </div>
      )
    }

    return (
      <>
        {isChatReady && (
          <div style={{ padding: '12px 14px', borderBottom: '1px solid #E4E0E0', flexShrink: 0 }}>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#2A2623' }}>Mit LAbbI bearbeiten</div>
            <div style={{ fontSize: '10px', color: '#6D6766', marginTop: '2px' }}>Teile LAbbI mit, was du ändern möchtest. Der Dokumenttext wird aktualisiert.</div>
          </div>
        )}

        <div style={{ flex: 1, overflowY: 'auto', padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {visibleMessages.map((msg, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
              <div style={{
                maxWidth: '85%', borderRadius: msg.role === 'user' ? '12px 12px 2px 12px' : '2px 12px 12px 12px',
                padding: '8px 11px', fontSize: '11px', lineHeight: 1.55,
                background: msg.role === 'user' ? '#2A2623' : '#fff',
                color: msg.role === 'user' ? '#fff' : '#2A2623',
                border: msg.role === 'labi' ? '1px solid #E4E0E0' : 'none',
                boxShadow: '0 1px 3px rgba(0,0,0,.06)',
              }}>
                {renderMessageContent(msg)}
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        <div style={{ padding: '8px 14px', borderTop: '1px solid #E4E0E0', fontSize: '9px', color: '#918C8C', flexShrink: 0 }}>
          KI-generiert · Inhalte prüfen vor dem Download
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '8px 14px', borderTop: '1px solid #E4E0E0', display: 'flex', gap: '4px', flexShrink: 0 }}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Änderungen mitteilen…"
            disabled={isStreaming}
            style={{
              flex: 1, border: '1px solid #E4E0E0', borderRadius: '4px', padding: '6px 8px',
              fontSize: '11px', fontFamily: 'inherit', color: '#2A2623',
              background: isStreaming ? '#E4E0E0' : '#fff',
              opacity: isStreaming ? 0.6 : 1,
              cursor: isStreaming ? 'not-allowed' : 'text',
            }}
          />
          <button
            type="submit"
            disabled={isStreaming || !input.trim()}
            style={{
              background: !isStreaming && input.trim() ? '#FFFC00' : '#E4E0E0',
              border: 'none', borderRadius: '4px', padding: '6px 10px', fontSize: '11px',
              fontWeight: 600, color: '#2A2623', cursor: !isStreaming && input.trim() ? 'pointer' : 'not-allowed',
              transition: 'all 100ms',
            }}
          >
            Senden
          </button>
        </form>
      </>
    )
  }

  return (
    <div
      style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'stretch', justifyContent: 'center', padding: 'clamp(8px, 3vw, 20px)' }}
      onClick={onClose}
    >
      {/* dot-blink keyframe scoped inside the modal */}
      <style>{`@keyframes dot-blink { 0%, 80%, 100% { opacity: 0.2; transform: scale(0.8); } 40% { opacity: 1; transform: scale(1); } }`}</style>

      <div
        style={{
          background: '#fff', borderRadius: '16px',
          width: '100%', maxWidth: '1100px',
          height: '100%',
          display: 'flex', flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 24px 80px rgba(0,0,0,0.35)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 20px', borderBottom: '1px solid #E4E0E0', background: '#2A2623', flexShrink: 0 }}>
          <div style={{ width: '4px', height: '24px', background: '#FFFC00', borderRadius: '2px' }} />
          <span style={{ fontSize: '14px', fontWeight: 700, color: '#fff', flexShrink: 0 }}>{DOC_LABELS[typ]} · Vorschau</span>
          {thema && <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', marginLeft: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0, flex: '0 1 auto' }}>– {thema.length > 30 ? `${thema.slice(0, 30)}…` : thema}</span>}
          <button onClick={onClose} style={{ marginLeft: 'auto', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px', width: 30, height: 30, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }} aria-label="Schließen">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        {/* Body: preview + chat */}
        <div className="flex flex-col md:grid md:grid-cols-[1fr_340px] overflow-hidden min-h-0 flex-1">

          {/* Left: Document preview */}
          <div className="overflow-auto p-6 border-b md:border-b-0 md:border-r border-[#E4E0E0] min-h-0 max-h-[45vh] md:max-h-none">
            <DocPreviewHtml typ={typ} thema={thema} docText={docText} items={selectedItems} />
          </div>

          {/* Right: info panel (Literaturübersicht) or chat (others) */}
          <div className="flex flex-col overflow-hidden flex-1 md:flex-none" style={{ background: '#F4F3F3' }}>
            {renderRightPanel()}
          </div>
        </div>

        {/* Footer: Download */}
        <div style={{ padding: '12px 20px', borderTop: '1px solid #E4E0E0', display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
          {downloadError && <span style={{ fontSize: '11px', color: '#dc2626', flex: 1 }}>{downloadError}</span>}
          {!downloadError && <span style={{ fontSize: '10px', color: '#918C8C', flex: 1 }}>Wenn du mit dem Inhalt zufrieden bist, lade das fertige PDF herunter.</span>}
          <button
            type="button"
            onClick={() => void handleDownload()}
            disabled={downloadLoading || isStreaming || (!isLiteratur && !docText)}
            style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              background: downloadLoading || isStreaming || (!isLiteratur && !docText) ? '#E4E0E0' : '#2A2623',
              color: downloadLoading || isStreaming || (!isLiteratur && !docText) ? '#918C8C' : '#fff',
              border: 'none', borderRadius: '10px', padding: '10px 20px',
              fontWeight: 700, fontSize: '13px',
              cursor: downloadLoading || isStreaming || (!isLiteratur && !docText) ? 'not-allowed' : 'pointer',
              transition: 'all .15s', flexShrink: 0,
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            {downloadLoading ? 'Generiere PDF…' : 'PDF herunterladen'}
          </button>
        </div>
      </div>
    </div>
  )
}
