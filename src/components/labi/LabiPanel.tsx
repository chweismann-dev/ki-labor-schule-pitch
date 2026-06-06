'use client'

import { useRef, useEffect, useState } from 'react'
import Image from 'next/image'
import { useLabiChat } from './useLabiChat'
import { LabiMessage } from './LabiMessage'

interface LabiPanelProps {
  onClose: () => void
}

export function LabiPanel({ onClose }: LabiPanelProps) {
  const { messages, isStreaming, sendMessage } = useLabiChat({ context: 'general' })
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return
    void sendMessage(input)
    setInput('')
  }

  return (
    <div className="w-80 bg-white rounded-2xl shadow-2xl border border-bw-gray2 flex flex-col overflow-hidden">
      <div className="bg-bw-black px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 32, height: 32, borderRadius: '50%', background: 'rgba(255,255,255,0.1)', flexShrink: 0 }}>
            <Image src="/labi-hell.png" alt="LAbbI" width={24} height={24} style={{ objectFit: 'contain' }} />
          </span>
          <div>
            <p className="text-white text-sm font-bold">LAbbI</p>
            <p className="text-xs flex items-center gap-1" style={{ color: '#22C55E' }}>
              <span className="w-1.5 h-1.5 rounded-full animate-pulse inline-block" style={{ background: '#22C55E' }} />
              Aktiv
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-white/60 hover:text-white text-xl leading-none"
          aria-label="Chat schließen"
        >
          ×
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[200px] max-h-[400px]">
        {messages.length === 0 && (
          <div className="flex flex-col gap-2 mt-4">
            <p className="text-bw-gray5 text-xs text-center mb-1">
              Wie kann ich dir helfen?
            </p>
            {[
              'Wie funktioniert das KI-Labor?',
              'Was finde ich in der Wissensdatenbank?',
              'Wie erstelle ich ein PDF-Dokument?',
            ].map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => { void sendMessage(suggestion); setInput('') }}
                className="text-left text-xs text-bw-gray6 border border-bw-gray2 rounded-lg px-3 py-2 hover:border-bw-black hover:bg-bw-gray1 transition-colors"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}
        {messages.map((msg, i) => (
          <LabiMessage key={i} role={msg.role} text={msg.text} />
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="px-3 py-2 text-center">
        <span className="text-xs" style={{ color: '#918C8C', letterSpacing: '.03em' }}>
          KI-generiert · Kein Ersatz für Primärquellen
        </span>
      </div>

      <form onSubmit={handleSubmit} className="p-3 border-t border-bw-gray2 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Wie kann ich helfen?"
          disabled={isStreaming}
          className="flex-1 text-sm border border-bw-gray2 rounded-lg px-3 py-2 focus:outline-none focus:border-bw-black disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={isStreaming || !input.trim()}
          className="bg-bw-yellow text-bw-black rounded-lg px-3 py-2 text-sm font-bold hover:opacity-90 disabled:opacity-40 transition-opacity"
          aria-label="Senden"
        >
          →
        </button>
      </form>
    </div>
  )
}
