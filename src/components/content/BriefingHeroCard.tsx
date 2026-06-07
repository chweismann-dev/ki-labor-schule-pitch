'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import type { SourceContext } from '@/agents/labi'
import { MODULE_COLORS } from '@/lib/modules'
import { MaterialAnalyseRow } from './MaterialAnalyseRow'
import { LabiChatModal } from '@/components/labi/LabiChatModal'

interface Props {
  briefingText: string | null
  sources: SourceContext[]
  itemCount: number
}

function extractTitle(text: string): string {
  return text.split('\n').find((l) => l.trim().length > 0) ?? text.slice(0, 80)
}

function formatDate(): string {
  return new Date().toLocaleDateString('de-DE', { day: '2-digit', month: 'long', year: 'numeric' })
}

// ── Briefing fullscreen modal (unchanged) ────────────────────────────────────

function BriefingModal({ text, sources, onClose }: { text: string; sources: SourceContext[]; onClose: () => void }) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  const lines = text.split('\n').filter(Boolean)
  const title = lines[0] ?? ''
  const body = lines.slice(1).join('\n').trim()

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,0.72)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }} onClick={onClose}>
      <div style={{ background: '#1a1816', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '16px', maxWidth: '600px', width: '100%', overflow: 'hidden', boxShadow: '0 24px 80px rgba(0,0,0,0.6)', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ height: '3px', background: '#FFFC00', flexShrink: 0 }} />
        <div style={{ padding: '24px 28px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Image src="/labi-hell.png" alt="LAbbI" width={30} height={30} style={{ objectFit: 'contain' }} />
            </span>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#fff' }}>LAbbI · Daily Briefing</div>
              <div style={{ fontSize: '10px', color: 'rgba(255,252,0,0.6)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.08em', marginTop: '2px' }}>{formatDate()}</div>
            </div>
            <button onClick={onClose} style={{ marginLeft: 'auto', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '8px', width: 32, height: 32, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }} aria-label="Schließen">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
          <div style={{ borderLeft: '3px solid #FFFC00', paddingLeft: '16px' }}>
            {title && <p style={{ fontSize: '16px', fontWeight: 700, color: '#fff', lineHeight: 1.4, marginBottom: body ? '12px' : 0 }}>{title}</p>}
            {body && <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.8)', lineHeight: 1.75 }}>{body}</p>}
          </div>
          {sources.length > 0 && (
            <div>
              <div style={{ fontSize: '9px', fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)', marginBottom: '8px' }}>Quellen dieses Artikels</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {sources.map((s, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', background: 'rgba(255,255,255,0.04)', borderRadius: '8px', padding: '8px 10px' }}>
                    <span style={{ fontSize: '9px', fontWeight: 800, flexShrink: 0, padding: '2px 6px', borderRadius: '4px', marginTop: '1px', background: MODULE_COLORS[s.modul] ?? '#47403C', color: '#fff' }}>{s.modul}</span>
                    {s.url ? (
                      <a href={s.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: '11px', color: 'rgba(255,255,255,0.6)', lineHeight: 1.5, textDecoration: 'none' }} onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,252,0,0.8)' }} onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,255,255,0.6)' }}>
                        {s.quelle.length > 100 ? `${s.quelle.slice(0, 100)}…` : s.quelle}
                      </a>
                    ) : (
                      <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.6)', lineHeight: 1.5 }}>{s.quelle.length > 100 ? `${s.quelle.slice(0, 100)}…` : s.quelle}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
          <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.25)', letterSpacing: '.04em', lineHeight: 1.5 }}>KI-generiert anhand kuratierter Inhalte · Kein Ersatz für Primärquellen</p>
        </div>
      </div>
    </div>
  )
}

// ── Hero card ────────────────────────────────────────────────────────────────

type Tab = 'artikel' | 'analyse' | 'chat'

const CHAT_SUGGESTIONS = [
  'Forschungsstand: KI in der Lehrerbildung',
  'Ethischer KI-Einsatz im Unterricht',
  'Wie funktionieren große Sprachmodelle?',
]

export function BriefingHeroCard({ briefingText, sources, itemCount }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('artikel')
  const [briefingOpen, setBriefingOpen] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [chatInitialMessage, setChatInitialMessage] = useState<string | undefined>(undefined)

  const title = briefingText ? extractTitle(briefingText) : null
  const date = formatDate()

  const openChat = (msg?: string) => { setChatInitialMessage(msg); setChatOpen(true) }
  const closeChat = () => { setChatOpen(false); setChatInitialMessage(undefined) }

  const TAB_LABELS: Record<Tab, string> = { artikel: 'Tagesartikel', analyse: 'Analysieren', chat: 'Besprechen' }

  return (
    <>
      <div style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '12px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>

        {/* ── Header ── */}
        <div style={{ padding: '13px 16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Image src="/labi-hell.png" alt="LAbbI" width={30} height={30} style={{ objectFit: 'contain' }} />
          </span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '14px', fontWeight: 700, color: '#fff' }}>LAbbI</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: '2px' }}>
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#22C55E', display: 'inline-block', animation: 'pulse-green 1.8s ease infinite' }} />
              <span style={{ fontSize: '10px', color: '#22C55E', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em' }}>Aktiv</span>
            </div>
          </div>
          <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.28)', letterSpacing: '.03em' }}>{date}</span>
        </div>

        {/* ── Tab bar ── */}
        <div style={{ display: 'flex', background: 'rgba(0,0,0,0.18)', borderTop: '1px solid rgba(255,255,255,0.07)', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
          {(Object.keys(TAB_LABELS) as Tab[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              style={{
                flex: 1, padding: '10px 4px', fontSize: '11px',
                fontWeight: activeTab === tab ? 700 : 500,
                color: activeTab === tab ? '#fff' : 'rgba(255,255,255,0.38)',
                background: 'none', border: 'none',
                borderBottom: `2px solid ${activeTab === tab ? '#FFFC00' : 'transparent'}`,
                cursor: 'pointer', transition: 'color .15s',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px',
              }}
              onMouseEnter={(e) => { if (activeTab !== tab) (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.65)' }}
              onMouseLeave={(e) => { if (activeTab !== tab) (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.38)' }}
            >
              {TAB_LABELS[tab]}
              {/* Dot: new briefing available */}
              {tab === 'artikel' && briefingText && activeTab !== 'artikel' && (
                <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#FFFC00', display: 'inline-block', flexShrink: 0 }} />
              )}
            </button>
          ))}
        </div>

        {/* ── Tab content ── */}
        <div style={{ padding: '16px', minHeight: '148px', display: 'flex', flexDirection: 'column', gap: '10px' }}>

          {/* Tagesartikel */}
          {activeTab === 'artikel' && (
            <button
              type="button"
              onClick={() => briefingText && setBriefingOpen(true)}
              style={{
                all: 'unset', display: 'flex', flexDirection: 'column', gap: '8px',
                background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
                borderLeft: '3px solid #FFFC00', borderRadius: '0 8px 8px 0',
                padding: '12px 14px', cursor: briefingText ? 'pointer' : 'default',
                width: '100%', boxSizing: 'border-box', transition: 'background .15s',
              }}
              onMouseEnter={(e) => { if (briefingText) (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.10)' }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.06)' }}
              aria-label={briefingText ? 'Tagesartikel öffnen' : undefined}
            >
              {/* Meta row — "Daily Briefing" belongs to the article, not the whole card */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#FFFC00', flexShrink: 0, animation: 'pulse-yellow 2s ease infinite' }} />
                <span style={{ fontSize: '9px', fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: 'rgba(255,252,0,0.7)' }}>
                  Daily Briefing
                </span>
                <span style={{ fontSize: '9px', color: 'rgba(255,255,255,0.25)', marginLeft: 'auto' }}>KI-generiert</span>
              </div>
              {title ? (
                <>
                  <p style={{ fontSize: '13px', fontWeight: 700, color: '#fff', lineHeight: 1.45, margin: 0 }}>{title}</p>
                  <p style={{ fontSize: '10px', color: 'rgba(255,252,0,0.65)', margin: 0, letterSpacing: '.04em' }}>Artikel lesen →</p>
                </>
              ) : (
                <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.45)', lineHeight: 1.55, fontStyle: 'italic', margin: 0 }}>
                  {itemCount} kuratierte Quellen zu KI & Bildung — Tagesartikel wird täglich aktualisiert.
                </p>
              )}
            </button>
          )}

          {/* Analysieren */}
          {activeTab === 'analyse' && (
            <>
              <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.45)', lineHeight: 1.6, margin: 0 }}>
                URL oder Datei eingeben — LAbbI analysiert den Inhalt und erklärt seine Relevanz für KI&nbsp;&amp;&nbsp;Bildung.
              </p>
              <MaterialAnalyseRow />
            </>
          )}

          {/* Besprechen */}
          {activeTab === 'chat' && (
            <>
              <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.45)', lineHeight: 1.6, margin: 0 }}>
                Wissenschaftliche Fragen zu KI&nbsp;&amp;&nbsp;Bildung — LAbbI antwortet mit Quellenangaben.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                {CHAT_SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => openChat(s)}
                    style={{
                      textAlign: 'left', fontSize: '11.5px', color: 'rgba(255,255,255,0.75)',
                      background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px', padding: '8px 12px', cursor: 'pointer', transition: 'border-color .12s',
                    }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.3)' }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.1)' }}
                  >
                    {s} →
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => openChat()}
                  style={{ textAlign: 'left', fontSize: '11px', color: 'rgba(255,252,0,0.7)', background: 'none', border: 'none', cursor: 'pointer', padding: '4px 0', letterSpacing: '.03em' }}
                >
                  Alle Themen & Module →
                </button>
              </div>
            </>
          )}
        </div>

        {/* ── Persistent KI-Labor CTA ── */}
        <Link
          href="/labor"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '11px 16px', borderTop: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,252,0,0.06)', textDecoration: 'none', transition: 'background .15s' }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.background = 'rgba(255,252,0,0.13)' }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.background = 'rgba(255,252,0,0.06)' }}
        >
          <span style={{ fontSize: '12px', fontWeight: 700, color: '#FFFC00' }}>KI-Labor öffnen</span>
          <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)' }}>Recherche &amp; Dokumente in 3 Schritten →</span>
        </Link>
      </div>

      {briefingOpen && briefingText && <BriefingModal text={briefingText} sources={sources} onClose={() => setBriefingOpen(false)} />}
      {chatOpen && <LabiChatModal mode="general" initialMessage={chatInitialMessage} onClose={closeChat} />}
    </>
  )
}
