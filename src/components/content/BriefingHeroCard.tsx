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
  const [chatOpen, setChatOpen] = useState(false)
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
          <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)', letterSpacing: '.03em', flexShrink: 0 }}>{date}</span>
        </div>

        {/* Briefing section */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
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
            aria-label={briefingText ? 'Daily Briefing lesen' : undefined}
          >
            {title ? (
              <>
                <span style={{ fontSize: '8px', fontWeight: 800, letterSpacing: '.1em', textTransform: 'uppercase', color: 'rgba(255,252,0,0.55)', display: 'block', marginBottom: '5px' }}>
                  Daily Briefing
                </span>
                <p style={{ fontSize: '13px', fontWeight: 700, color: '#fff', lineHeight: 1.45, margin: 0 }}>
                  {title}
                </p>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', marginTop: '6px' }}>
                  <span style={{ fontSize: '10px', color: 'rgba(255,252,0,0.6)', letterSpacing: '.04em', flexShrink: 0 }}>Artikel lesen →</span>
                  <span style={{ fontSize: '9px', color: 'rgba(255,255,255,0.22)', letterSpacing: '.02em' }}>KI-generiert · Kein Ersatz für Primärquellen</span>
                </div>
              </>
            ) : (
              <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', lineHeight: 1.55, fontStyle: 'italic', margin: 0 }}>
                {itemCount} kuratierte Quellen zu KI & Bildung — bereit für Ihre Recherche.
              </p>
            )}
          </button>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }} />
            <span style={{ fontSize: '9px', fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.35)', whiteSpace: 'nowrap' }}>
              Material analysieren und Forschen mithilfe Künstlicher Intelligenz
            </span>
            <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }} />
          </div>

          {/* KI-Labor CTA — erster Eintrag */}
          <Link
            href="/labor"
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              background: 'rgba(255,252,0,0.12)', border: '1px solid rgba(255,252,0,0.3)',
              borderRadius: '8px', padding: '10px 14px', textDecoration: 'none',
              transition: 'background .15s',
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.background = 'rgba(255,252,0,0.22)' }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.background = 'rgba(255,252,0,0.12)' }}
          >
            <div>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#fff', display: 'block' }}>KI-Labor öffnen</span>
              <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.5)' }}>Recherche &amp; Dokumente in 3 Schritten</span>
            </div>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="rgba(255,252,0,.9)" strokeWidth="2.5" strokeLinecap="round">
              <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
            </svg>
          </Link>

          {/* Material analyse */}
          <MaterialAnalyseRow />
        </div>

        {/* Chat row */}
        <button
          type="button"
          onClick={() => setChatOpen(true)}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '20px', padding: '8px 8px 8px 14px', fontSize: '12px', color: 'rgba(255,255,255,0.55)', outline: 'none', cursor: 'pointer', width: '100%', textAlign: 'left', transition: 'background .15s' }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.16)' }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.1)' }}
        >
          <span>Unterhalte Dich mit LAbbI über KI und Bildung…</span>
          <span style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#FFFC00', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path d="M14 8L2 2l3 6-3 6 12-6z" fill="#2A2623" />
            </svg>
          </span>
        </button>
      </div>

      {open && briefingText && (
        <BriefingModal text={briefingText} sources={sources} onClose={() => setOpen(false)} />
      )}
      {chatOpen && (
        <LabiChatModal mode="general" onClose={() => setChatOpen(false)} />
      )}
    </>
  )
}
