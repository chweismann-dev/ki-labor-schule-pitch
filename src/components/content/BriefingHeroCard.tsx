'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import type { SourceContext } from '@/agents/labi'

interface Props {
  briefingText: string | null
  sources: SourceContext[]
  itemCount: number
}

const MODULE_COLORS: Record<string, string> = {
  M1: '#309AAF', M2: '#68108C', M3: '#DD6F06', M4: '#FD4D4D',
  M5: '#609D0F', M6: '#C761EC', M7: '#508CF1', M8: '#094954',
}

function extractTitle(text: string): string {
  return text.split('\n').find((l) => l.trim().length > 0) ?? text.slice(0, 80)
}

function formatDate(): string {
  return new Date().toLocaleDateString('de-DE', { day: '2-digit', month: 'long', year: 'numeric' })
}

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
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: 'rgba(0,0,0,0.72)', backdropFilter: 'blur(6px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '24px',
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: '#1a1816', border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: '16px', maxWidth: '600px', width: '100%',
          overflow: 'hidden', boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
          maxHeight: '90vh', display: 'flex', flexDirection: 'column',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Yellow accent bar */}
        <div style={{ height: '3px', background: '#FFFC00', flexShrink: 0 }} />

        <div style={{ padding: '24px 28px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 40, height: 40, borderRadius: '50%', background: 'rgba(255,255,255,0.08)', flexShrink: 0 }}>
              <Image src="/labi-hell.png" alt="LAbbI" width={30} height={30} style={{ objectFit: 'contain' }} />
            </span>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#fff' }}>LAbbI · Daily Briefing</div>
              <div style={{ fontSize: '10px', color: 'rgba(255,252,0,0.6)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.08em', marginTop: '2px' }}>
                {formatDate()}
              </div>
            </div>
            <button
              onClick={onClose}
              style={{
                marginLeft: 'auto', background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.15)', borderRadius: '8px',
                width: '32px', height: '32px', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}
              aria-label="Schließen"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="2.5" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>

          {/* Article */}
          <div style={{ borderLeft: '3px solid #FFFC00', paddingLeft: '16px' }}>
            {title && (
              <p style={{ fontSize: '16px', fontWeight: 700, color: '#fff', lineHeight: 1.4, marginBottom: body ? '12px' : 0 }}>
                {title}
              </p>
            )}
            {body && (
              <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.8)', lineHeight: 1.75 }}>
                {body}
              </p>
            )}
          </div>

          {/* Sources */}
          {sources.length > 0 && (
            <div>
              <div style={{ fontSize: '9px', fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)', marginBottom: '8px' }}>
                Quellen dieses Artikels
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {sources.map((s, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex', alignItems: 'flex-start', gap: '8px',
                      background: 'rgba(255,255,255,0.04)', borderRadius: '8px',
                      padding: '8px 10px',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '9px', fontWeight: 800, flexShrink: 0,
                        padding: '2px 6px', borderRadius: '4px', marginTop: '1px',
                        background: MODULE_COLORS[s.modul] ?? '#47403C', color: '#fff',
                      }}
                    >
                      {s.modul}
                    </span>
                    {s.url ? (
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ fontSize: '11px', color: 'rgba(255,255,255,0.6)', lineHeight: 1.5, textDecoration: 'none' }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,252,0,0.8)' }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,255,255,0.6)' }}
                      >
                        {s.quelle.length > 100 ? `${s.quelle.slice(0, 100)}…` : s.quelle}
                      </a>
                    ) : (
                      <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.6)', lineHeight: 1.5 }}>
                        {s.quelle.length > 100 ? `${s.quelle.slice(0, 100)}…` : s.quelle}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Disclaimer */}
          <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.25)', letterSpacing: '.04em', lineHeight: 1.5 }}>
            KI-generiert anhand kuratierter Inhalte · Kein Ersatz für Primärquellen
          </p>
        </div>
      </div>
    </div>
  )
}

export function BriefingHeroCard({ briefingText, sources, itemCount }: Props) {
  const [open, setOpen] = useState(false)
  const title = briefingText ? extractTitle(briefingText) : null
  const date = formatDate()

  return (
    <>
      <div
        style={{
          background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)',
          borderRadius: '12px', padding: '20px',
          display: 'flex', flexDirection: 'column', gap: '14px',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 52, height: 52, borderRadius: '50%', background: 'rgba(255,255,255,0.08)', flexShrink: 0 }}>
            <Image src="/labi-hell.png" alt="LAbbI" width={40} height={40} style={{ objectFit: 'contain' }} />
          </span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '15px', fontWeight: 700, color: '#fff' }}>LAbbI</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#22C55E', display: 'inline-block', animation: 'pulse-green 1.8s ease infinite' }} />
              <span style={{ fontSize: '11px', color: '#22C55E', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em' }}>Aktiv</span>
            </div>
          </div>
        </div>

        {/* Briefing section */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {/* Section header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', paddingBottom: '8px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
            <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#FFFC00', flexShrink: 0, animation: 'pulse-yellow 2s ease infinite' }} />
            <span style={{ fontSize: '10px', fontWeight: 800, letterSpacing: '.1em', textTransform: 'uppercase', color: 'rgba(255,252,0,0.85)', flex: 1 }}>Daily Briefing</span>
            <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)' }}>{date}</span>
          </div>

          {/* Clickable briefing card — only title as preview */}
          <button
            onClick={() => briefingText && setOpen(true)}
            style={{
              all: 'unset',
              display: 'block',
              background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
              borderLeft: '3px solid #FFFC00', borderRadius: '0 8px 8px 0',
              padding: '10px 14px',
              cursor: briefingText ? 'pointer' : 'default',
              textAlign: 'left', width: '100%', boxSizing: 'border-box',
              transition: 'background .15s',
            }}
            onMouseEnter={(e) => { if (briefingText) (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.10)' }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.06)' }}
            aria-label={briefingText ? 'Tagesartikel öffnen' : undefined}
          >
            <div style={{ fontSize: '9px', fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: 'rgba(255,252,0,0.5)', marginBottom: '6px' }}>
              Tagesartikel
            </div>
            {title ? (
              <>
                <p style={{ fontSize: '13px', fontWeight: 700, color: '#fff', lineHeight: 1.45, margin: 0 }}>
                  {title}
                </p>
                <p style={{ fontSize: '10px', color: 'rgba(255,252,0,0.6)', marginTop: '6px', letterSpacing: '.04em' }}>
                  Artikel lesen →
                </p>
                <p style={{ fontSize: '9px', color: 'rgba(255,255,255,0.25)', marginTop: '4px', letterSpacing: '.03em' }}>
                  KI-generiert · Kein Ersatz für Primärquellen
                </p>
              </>
            ) : (
              <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', lineHeight: 1.55, fontStyle: 'italic', margin: 0 }}>
                {itemCount} kuratierte Quellen zu KI & Bildung — bereit für Ihre Recherche.
              </p>
            )}
          </button>

          {/* Quick links */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            {[
              { icon: 'search', label: 'Quellen zu einem Thema finden', sub: 'Recherche starten' },
              { icon: 'book', label: 'Literaturübersicht erstellen', sub: 'Dokument erzeugen' },
            ].map((p) => (
              <Link
                key={p.icon}
                href="/labor"
                style={{ display: 'flex', alignItems: 'center', gap: '9px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '8px 11px', textDecoration: 'none' }}
              >
                <span style={{ width: '22px', height: '22px', borderRadius: '5px', background: 'rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.7)" strokeWidth="2" strokeLinecap="round">
                    {p.icon === 'search'
                      ? <><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></>
                      : <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></>
                    }
                  </svg>
                </span>
                <span style={{ fontSize: '11.5px', color: 'rgba(255,255,255,0.75)', lineHeight: 1.4, flex: 1 }}>
                  <strong style={{ color: 'rgba(255,255,255,0.95)', fontWeight: 600, display: 'block' }}>{p.sub}</strong>
                  {p.label}
                </span>
                <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.25)' }}>›</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Input row */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <input
            type="text"
            placeholder="Unterhalte Dich mit LAbbI über KI und Bildung..."
            disabled
            style={{ flex: 1, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '20px', padding: '8px 14px', fontSize: '12px', color: '#fff', outline: 'none', cursor: 'not-allowed', opacity: 0.6 }}
          />
          <button
            disabled
            style={{ width: '34px', height: '34px', borderRadius: '50%', background: '#FFFC00', border: 'none', cursor: 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, opacity: 0.6 }}
            aria-label="Senden"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M14 8L2 2l3 6-3 6 12-6z" fill="#2A2623" />
            </svg>
          </button>
        </div>
      </div>

      {open && briefingText && (
        <BriefingModal text={briefingText} sources={sources} onClose={() => setOpen(false)} />
      )}
    </>
  )
}
