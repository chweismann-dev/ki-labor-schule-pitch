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

// ── Briefing fullscreen modal ────────────────────────────────────────────────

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

export function BriefingHeroCard({ briefingText, sources, itemCount }: Props) {
  const [briefingOpen, setBriefingOpen] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)

  const title = briefingText ? extractTitle(briefingText) : null
  const date = formatDate()

  return (
    <>
      <div style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '12px', overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: 0 }}>

        {/* ── Header: Avatar + Name/Status/Chat-Button + Datum ── */}
        <div style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Avatar */}
          <span style={{ width: 44, height: 44, borderRadius: '50%', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Image src="/labi-hell.png" alt="LAbbI" width={32} height={32} style={{ objectFit: 'contain' }} />
          </span>

          {/* Name + Status + Chat-Button */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '5px' }}>
            <div style={{ fontSize: '14px', fontWeight: 700, color: '#fff', lineHeight: 1 }}>LAbbI</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22C55E', display: 'inline-block', animation: 'pulse-green 1.8s ease infinite' }} />
                <span style={{ fontSize: '10px', color: '#22C55E', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em' }}>Aktiv</span>
              </div>
              <button
                type="button"
                onClick={() => setChatOpen(true)}
                style={{ fontSize: '10px', fontWeight: 600, color: 'rgba(255,255,255,0.7)', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.18)', borderRadius: '5px', padding: '2px 8px', cursor: 'pointer', letterSpacing: '.03em', transition: 'border-color .12s, color .12s' }}
                onMouseEnter={(e) => { const b = e.currentTarget; b.style.borderColor = 'rgba(255,255,255,0.4)'; b.style.color = '#fff' }}
                onMouseLeave={(e) => { const b = e.currentTarget; b.style.borderColor = 'rgba(255,255,255,0.18)'; b.style.color = 'rgba(255,255,255,0.7)' }}
              >
                Chatten →
              </button>
            </div>
          </div>

          {/* Datum */}
          <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.25)', letterSpacing: '.03em', flexShrink: 0 }}>{date}</span>
        </div>

        {/* ── Daily Briefing Artikel ── */}
        <button
          type="button"
          onClick={() => { if (briefingText) setBriefingOpen(true) }}
          disabled={!briefingText}
          style={{
            all: 'unset', display: 'flex', flexDirection: 'column', gap: '7px',
            margin: '0 16px', padding: '12px 14px',
            background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
            borderLeft: '3px solid #FFFC00', borderRadius: '0 8px 8px 0',
            cursor: briefingText ? 'pointer' : 'default',
            boxSizing: 'border-box', transition: 'background .15s',
          }}
          onMouseEnter={(e) => { if (briefingText) (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.10)' }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.06)' }}
          aria-label={briefingText ? 'Daily Briefing lesen' : undefined}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#FFFC00', flexShrink: 0, animation: 'pulse-yellow 2s ease infinite' }} />
            <span style={{ fontSize: '9px', fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: 'rgba(255,252,0,0.7)' }}>Daily Briefing</span>
            <span style={{ fontSize: '9px', color: 'rgba(255,255,255,0.22)', marginLeft: 'auto' }}>KI-generiert</span>
          </div>
          {title ? (
            <>
              <p style={{ fontSize: '12px', fontWeight: 700, color: '#fff', lineHeight: 1.45, margin: 0 }}>{title}</p>
              <span style={{ fontSize: '10px', color: 'rgba(255,252,0,0.6)', letterSpacing: '.04em' }}>Artikel lesen →</span>
            </>
          ) : (
            <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', lineHeight: 1.55, fontStyle: 'italic', margin: 0 }}>
              {itemCount} kuratierte Quellen · Artikel erscheint täglich
            </p>
          )}
        </button>

        {/* ── Material analysieren ── */}
        <div style={{ margin: '12px 16px 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.08)' }} />
            <span style={{ fontSize: '9px', fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)', whiteSpace: 'nowrap' }}>Material analysieren</span>
            <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.08)' }} />
          </div>
          <MaterialAnalyseRow />
        </div>

        {/* ── KI-Labor CTA ── */}
        <Link
          href="/labor"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '12px 0 0', padding: '11px 16px', borderTop: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,252,0,0.06)', textDecoration: 'none', transition: 'background .15s' }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.background = 'rgba(255,252,0,0.13)' }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.background = 'rgba(255,252,0,0.06)' }}
        >
          <span style={{ fontSize: '12px', fontWeight: 700, color: '#FFFC00' }}>KI-Labor öffnen</span>
          <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)' }}>Recherche &amp; Dokumente in 3 Schritten →</span>
        </Link>
      </div>

      {briefingOpen && briefingText && <BriefingModal text={briefingText} sources={sources} onClose={() => setBriefingOpen(false)} />}
      {chatOpen && <LabiChatModal mode="general" onClose={() => setChatOpen(false)} />}
    </>
  )
}
