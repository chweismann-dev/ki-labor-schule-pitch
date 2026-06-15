'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import Image from 'next/image'
import type { ContentItem } from '@/db/schema'
import { QUOTA_MESSAGE } from '@/lib/quotaError'
import { MODULE_COLORS } from '@/lib/modules'
import { stripMarkdown } from '@/lib/stripMarkdown'

interface Message {
  role: 'user' | 'model'
  content: string
}

interface Props {
  source: Pick<ContentItem, 'id' | 'quelle' | 'zusammenfassung' | 'modul' | 'materialform' | 'sterne' | 'url'>
  onClose: () => void
}

function parseTitle(quelle: string): { title: string; author: string } {
  const yearMatch = quelle.match(/\(\d{4}[a-z]?\)/)
  const idx = yearMatch?.index ?? -1
  let author = idx > 0 ? quelle.slice(0, idx).trimEnd() : ''
  while (author.endsWith('.') || author.endsWith(',')) author = author.slice(0, -1).trimEnd()
  const afterYear = idx >= 0 ? quelle.slice(idx + (yearMatch?.[0].length ?? 0)).replace(/^\.\s*/, '').trim() : quelle
  const title = afterYear.split(/\.\s/)[0]?.trim() ?? quelle.slice(0, 80)
  return { title, author }
}

export function SourceChatModal({ source, onClose }: Props) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      content: `Guten Tag! Ich bin LAbbI. Ich habe die Quelle **„${parseTitle(source.quelle).title}"** geladen. Was möchten Sie wissen — zum Inhalt, zur Methodik oder zur Relevanz für Ihre Arbeit?`,
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const modColor = MODULE_COLORS[source.modul] ?? '#47403C'
  const { title, author } = parseTitle(source.quelle)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    inputRef.current?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const sendMessage = useCallback(async () => {
    const text = input.trim()
    if (!text || loading) return

    const userMsg: Message = { role: 'user', content: text }
    const next = [...messages, userMsg]
    setMessages(next)
    setInput('')
    setLoading(true)

    const modelMsg: Message = { role: 'model', content: '' }
    setMessages([...next, modelMsg])

    try {
      const res = await fetch('/api/labi/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sourceId: source.id, messages: next }),
      })

      if (!res.ok || !res.body) {
        const msg = res.status === 429
          ? QUOTA_MESSAGE
          : 'Es tut mir leid – die KI-Antwort konnte nicht geladen werden. Bitte versuchen Sie es erneut.'
        setMessages((prev) => {
          const updated = [...prev]
          updated[updated.length - 1] = { role: 'model', content: msg }
          return updated
        })
        return
      }

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let accumulated = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) {
          const tail = decoder.decode()
          if (tail) {
            accumulated += tail
            const finalText = accumulated
            setMessages((prev) => {
              const updated = [...prev]
              updated[updated.length - 1] = { role: 'model', content: finalText }
              return updated
            })
          }
          break
        }
        accumulated += decoder.decode(value, { stream: true })
        const finalText = accumulated
        setMessages((prev) => {
          const updated = [...prev]
          updated[updated.length - 1] = { role: 'model', content: finalText }
          return updated
        })
      }
    } catch {
      setMessages((prev) => {
        const updated = [...prev]
        updated[updated.length - 1] = { role: 'model', content: 'Verbindungsfehler. Bitte versuchen Sie es erneut.' }
        return updated
      })
    } finally {
      setLoading(false)
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [input, loading, messages, source.id])

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void sendMessage() }
  }

  return (
    <div
      style={{ position: 'fixed', inset: 0, zIndex: 900, background: 'rgba(42,38,35,.55)', backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      onClick={onClose}
    >
      <div
        style={{ width: '720px', maxWidth: '95vw', height: 'min(600px, 85vh)', maxHeight: '90vh', background: '#fff', borderRadius: '16px', boxShadow: '0 24px 80px rgba(42,38,35,.28)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ borderBottom: '2px solid #2A2623', padding: '16px 20px', display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
          <div style={{ width: '6px', height: '48px', borderRadius: '3px', background: modColor, flexShrink: 0, marginTop: '2px' }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
              <span style={{ background: modColor, color: '#fff', fontSize: '10px', fontWeight: 800, padding: '1px 7px', borderRadius: '10px' }}>{source.modul}</span>
              <span style={{ fontSize: '10px', color: '#6D6766', textTransform: 'uppercase', letterSpacing: '.06em' }}>{source.materialform}</span>
            </div>
            <div style={{ fontWeight: 700, fontSize: '15px', color: '#2A2623', lineHeight: 1.3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {title}
            </div>
            {author && <div style={{ fontSize: '12px', color: '#6D6766', marginTop: '2px' }}>{author}</div>}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
            {source.url && (
              <a href={source.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: '12px', color: '#6D6766', textDecoration: 'underline' }}>
                Quelle öffnen ↗
              </a>
            )}
            <button onClick={onClose} style={{ background: 'transparent', border: 'none', cursor: 'pointer', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6D6766', fontSize: '18px' }} aria-label="Schließen">
              ×
            </button>
          </div>
        </div>

        {/* LAbbI identity bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 20px', background: '#F4F3F3', borderBottom: '1px solid #E4E0E0' }}>
          <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 24, height: 24, borderRadius: '50%', background: '#E4E0E0', flexShrink: 0 }}>
            <Image src="/labi.png" alt="LAbbI" width={17} height={17} style={{ objectFit: 'contain' }} />
          </span>
          <span style={{ fontSize: '12px', fontWeight: 700, color: '#2A2623' }}>LAbbI</span>
          <span style={{ fontSize: '11px', color: '#6D6766' }}>· Quellenbasierte Diskussion</span>
          <span style={{ marginLeft: 'auto', fontSize: '9px', color: '#918C8C', letterSpacing: '.03em' }}>
            KI-generiert · Kein Ersatz für Primärquellen
          </span>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {messages.map((msg, i) => (
            <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}>
              {msg.role === 'model' && (
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 28, height: 28, borderRadius: '50%', background: '#F4F3F3', flexShrink: 0, marginTop: '2px' }}>
                  <Image src="/labi.png" alt="LAbbI" width={20} height={20} style={{ objectFit: 'contain' }} />
                </span>
              )}
              <div style={{
                maxWidth: '75%',
                background: msg.role === 'user' ? '#2A2623' : '#F4F3F3',
                color: msg.role === 'user' ? '#fff' : '#47403C',
                borderRadius: msg.role === 'user' ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                padding: '10px 14px',
                fontSize: '13px',
                lineHeight: 1.55,
                whiteSpace: 'pre-wrap',
              }}>
                {msg.role === 'model' ? stripMarkdown(msg.content) : msg.content || (loading && i === messages.length - 1 ? (
                  <span style={{ display: 'inline-flex', gap: '4px', alignItems: 'center' }}>
                    <span className="dot-pulse" />
                  </span>
                ) : '')}
                {!msg.content && loading && i === messages.length - 1 && (
                  <span style={{ display: 'inline-flex', gap: '3px' }}>
                    {[0, 1, 2].map((j) => (
                      <span key={j} style={{ width: '6px', height: '6px', background: '#918C8C', borderRadius: '50%', animation: `dot-blink 1.2s ${j * 0.2}s ease-in-out infinite` }} />
                    ))}
                  </span>
                )}
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* PII-Hinweis */}
        <div style={{ padding: '6px 20px', borderTop: '1px solid #E4E0E0', background: '#FFFDE0' }}>
          <p style={{ fontSize: '10px', color: '#6D6766', margin: 0, letterSpacing: '.03em' }}>
            Keine personenbezogenen Daten eingeben — Nachrichten werden an Google Gemini übermittelt.
          </p>
        </div>

        {/* Input */}
        <div style={{ padding: '12px 20px', borderTop: '1px solid #E4E0E0', display: 'flex', gap: '8px' }}>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Fragen Sie LAbbI zu dieser Quelle …"
            disabled={loading}
            style={{ flex: 1, border: '1px solid #E4E0E0', borderRadius: '20px', padding: '9px 16px', fontSize: '13px', color: '#47403C', outline: 'none', background: loading ? '#F4F3F3' : '#fff' }}
          />
          <button
            onClick={() => void sendMessage()}
            disabled={loading || !input.trim()}
            style={{ width: '38px', height: '38px', borderRadius: '50%', background: input.trim() && !loading ? '#FFFC00' : '#E4E0E0', border: 'none', cursor: input.trim() && !loading ? 'pointer' : 'default', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'background .15s' }}
            aria-label="Senden"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M14 8L2 2l3 6-3 6 12-6z" fill="#2A2623" />
            </svg>
          </button>
        </div>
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
