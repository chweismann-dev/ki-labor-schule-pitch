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
          <Image
            src="/labi.png"
            alt="LAbbI"
            width={32}
            height={32}
            style={{ borderRadius: '50%', border: '1.5px solid #FFFC00', objectFit: 'contain' }}
          />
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
          <p className="text-bw-gray4 text-sm text-center mt-8">
            Stelle mir eine Frage zu KI & Bildung
          </p>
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
          placeholder="Frag LAbbI…"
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
