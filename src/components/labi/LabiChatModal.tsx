'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import Image from 'next/image'
import { MODULES, MODULE_COLORS } from '@/lib/modules'
import { QUOTA_MESSAGE } from '@/lib/quotaError'

type MaterialBody =
  | { type: 'url'; url: string }
  | { type: 'file'; data: string; mimeType: 'application/pdf' | 'text/plain'; name: string }

type Props =
  | { onClose: () => void; mode: 'general'; initialMessage?: string }
  | { onClose: () => void; mode: 'material'; body: MaterialBody; name: string }

interface Message { role: 'user' | 'labi'; text: string }

function stripMarkdown(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
}

export function LabiChatModal(props: Props) {
  const { onClose } = props
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [chatModuleId, setChatModuleId] = useState<string | undefined>(undefined)
  const messagesRef = useRef<Message[]>([])
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  // Capture mount-time props in refs so effects don't re-fire
  const modeRef = useRef(props.mode)
  const bodyRef = useRef(props.mode === 'material' ? props.body : null)
  const nameRef = useRef(props.mode === 'material' ? props.name : '')
  const initialMsgRef = useRef(props.mode === 'general' ? (props.initialMessage ?? null) : null)

  const addMessage = (msg: Message) => {
    setMessages((prev) => {
      const next = [...prev, msg]
      messagesRef.current = next
      return next
    })
  }

  const updateLastMessage = (text: string) => {
    setMessages((prev) => {
      const next = [...prev]
      next[next.length - 1] = { ...next[next.length - 1]!, text }
      messagesRef.current = next
      return next
    })
  }

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  // Material mode: fetch analysis on mount
  useEffect(() => {
    if (modeRef.current !== 'material' || !bodyRef.current) return
    setIsStreaming(true)
    addMessage({ role: 'labi', text: '' })

    const run = async () => {
      try {
        const res = await fetch('/api/labi/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(bodyRef.current),
        })
        if (!res.ok || !res.body) throw new Error('error')
        const reader = res.body.getReader()
        const decoder = new TextDecoder()
        let acc = ''
        for (;;) {
          const { done, value } = await reader.read()
          if (done) {
            const tail = decoder.decode()
            if (tail) { acc += tail; updateLastMessage(acc) }
            break
          }
          acc += decoder.decode(value, { stream: true })
          updateLastMessage(acc)
        }
      } catch {
        updateLastMessage('Analyse fehlgeschlagen. Bitte schließe das Fenster und versuche es erneut.')
      } finally {
        setIsStreaming(false)
        setTimeout(() => inputRef.current?.focus(), 100)
      }
    }
    void run()
  }, []) // intentional: only on mount

  const sendChatMessage = useCallback(async (text: string, moduleId?: string) => {
    if (isStreaming || !text.trim()) return
    const resolvedModuleId = moduleId ?? chatModuleId

    const current = messagesRef.current
    // Build history: for material mode, prefix with synthetic user turn
    let history: { role: 'user' | 'model'; text: string }[]
    if (modeRef.current === 'material' && current.length > 0) {
      history = [
        { role: 'user', text: `Ich habe dir Material zur Analyse eingereicht: "${nameRef.current}"` },
        ...current.map((m) => ({ role: m.role === 'user' ? 'user' as const : 'model' as const, text: m.text })),
      ]
    } else {
      history = current.map((m) => ({ role: m.role === 'user' ? 'user' as const : 'model' as const, text: m.text }))
    }

    addMessage({ role: 'user', text })
    setIsStreaming(true)
    addMessage({ role: 'labi', text: '' })

    let acc = ''
    try {
      const res = await fetch('/api/labi/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          context: { context: 'chat', moduleId: resolvedModuleId },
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
          if (tail) { acc += tail; updateLastMessage(acc) }
          break
        }
        acc += decoder.decode(value, { stream: true })
        updateLastMessage(acc)
      }
    } catch (err) {
      const isQuota = err instanceof Error && err.message === 'QUOTA_EXCEEDED'
      updateLastMessage(isQuota ? QUOTA_MESSAGE : 'Fehler. Bitte versuche es erneut.')
    } finally {
      setIsStreaming(false)
    }
  }, [isStreaming, chatModuleId])

  // Keep a ref to sendChatMessage so the mount-effect below can call the initial message
  const sendChatRef = useRef(sendChatMessage)
  useEffect(() => { sendChatRef.current = sendChatMessage }, [sendChatMessage])

  // General mode with initialMessage: auto-send on mount
  useEffect(() => {
    if (!initialMsgRef.current) return
    sendChatRef.current(initialMsgRef.current).catch(() => undefined)
  }, []) // intentional: only on mount

  const handleModuleSelect = (moduleId: string, moduleName: string) => {
    setChatModuleId(moduleId)
    void sendChatMessage(`Ich möchte über Modul ${moduleId} "${moduleName}" sprechen.`, moduleId)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return
    void sendChatMessage(input)
    setInput('')
  }

  const showModuleChips = props.mode === 'general' && messages.length === 0 && !initialMsgRef.current

  return (
    <div
      style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,0.72)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}
      onClick={onClose}
    >
      <div
        style={{ background: '#1a1816', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '16px', width: '100%', maxWidth: '640px', maxHeight: '88vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 24px 80px rgba(0,0,0,0.6)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Yellow accent */}
        <div style={{ height: '3px', background: '#FFFC00', flexShrink: 0 }} />

        {/* Header */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
          <span style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Image src="/labi-hell.png" alt="LAbbI" width={30} height={30} className="object-contain" />
          </span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '14px', fontWeight: 700, color: '#fff' }}>LAbbI</div>
            <div style={{ fontSize: '10px', color: '#22C55E', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '5px' }}>
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#22C55E', display: 'inline-block' }} />
              {props.mode === 'material' ? `Analysiert: ${props.name}` : 'Aktiv'}
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '8px', width: 32, height: 32, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }} aria-label="Schließen">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {/* Module chips (general mode, no messages yet) */}
        {showModuleChips && (
          <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)', flexShrink: 0 }}>
            <div style={{ fontSize: '11px', fontWeight: 600, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: '10px' }}>
              Über welches Modul möchtest du sprechen?
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {MODULES.map((m) => (
                <button
                  key={m.id}
                  onClick={() => handleModuleSelect(m.id, m.name)}
                  style={{ padding: '4px 10px', background: `${MODULE_COLORS[m.id]}22`, border: `1px solid ${MODULE_COLORS[m.id]}`, borderRadius: '6px', fontSize: '11px', fontWeight: 600, color: '#fff', cursor: 'pointer', transition: 'opacity .15s' }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = '0.75' }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = '1' }}
                >
                  {m.id} · {m.name}
                </button>
              ))}
            </div>
            <div style={{ marginTop: '10px', fontSize: '11px', color: 'rgba(255,255,255,0.3)' }}>
              Oder schreibe direkt unten eine Frage.
            </div>
          </div>
        )}

        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {messages.length === 0 && props.mode === 'general' && (
            <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '12px', textAlign: 'center', marginTop: '8px' }}>
              Wähle ein Modul oder stelle eine Frage.
            </div>
          )}
          {messages.map((msg, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start', gap: '8px' }}>
              {msg.role === 'labi' && (
                <span style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>
                  <Image src="/labi-hell.png" alt="LAbbI" width={20} height={20} className="object-contain" />
                </span>
              )}
              <div style={{
                maxWidth: '82%', borderRadius: msg.role === 'user' ? '16px 16px 4px 16px' : '4px 16px 16px 16px',
                padding: '10px 14px', fontSize: '13px', lineHeight: 1.65, whiteSpace: 'pre-wrap',
                background: msg.role === 'user' ? '#FFFC00' : 'rgba(255,255,255,0.08)',
                color: msg.role === 'user' ? '#2A2623' : 'rgba(255,255,255,0.88)',
              }}>
                {msg.role === 'labi' && !msg.text
                  ? <span style={{ opacity: 0.4, animation: 'pulse 1.2s ease infinite' }}>…</span>
                  : stripMarkdown(msg.text)
                }
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Disclaimer */}
        <div style={{ padding: '8px 20px', borderTop: '1px solid rgba(255,255,255,0.08)', borderBottom: '1px solid rgba(255,255,255,0.08)', flexShrink: 0 }}>
          <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.25)', letterSpacing: '.04em', margin: 0, textAlign: 'center' }}>
            KI-generiert · LAbbI kann Fehler machen · Alle Angaben bitte eigenständig überprüfen
          </p>
          <p style={{ fontSize: '10px', color: 'rgba(255,252,0,0.45)', letterSpacing: '.03em', margin: '4px 0 0', textAlign: 'center' }}>
            Keine personenbezogenen Daten eingeben (Schülernamen, E-Mails u. ä.) — Nachrichten werden an Google Gemini übermittelt.
          </p>
        </div>

        {/* Input */}
        <form onSubmit={handleSubmit} style={{ padding: '12px 16px', display: 'flex', gap: '8px', flexShrink: 0 }}>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={props.mode === 'material' ? 'Rückfrage zum Material…' : 'Stelle eine Frage…'}
            disabled={isStreaming}
            style={{ flex: 1, background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '10px', padding: '9px 14px', fontSize: '13px', color: '#fff', outline: 'none', opacity: isStreaming ? 0.6 : 1 }}
          />
          <button
            type="submit"
            disabled={isStreaming || !input.trim()}
            style={{ width: 38, height: 38, borderRadius: '10px', background: isStreaming || !input.trim() ? 'rgba(255,255,255,0.08)' : '#FFFC00', border: 'none', cursor: isStreaming || !input.trim() ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, opacity: isStreaming || !input.trim() ? 0.4 : 1 }}
            aria-label="Senden"
          >
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
              <path d="M14 8L2 2l3 6-3 6 12-6z" fill={isStreaming || !input.trim() ? 'rgba(255,255,255,.5)' : '#2A2623'} />
            </svg>
          </button>
        </form>
      </div>
    </div>
  )
}
