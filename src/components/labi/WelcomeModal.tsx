'use client'

import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'

const STORAGE_KEY = 'ki-labor-welcomed-v1'

interface InfoCardProps {
  icon: React.ReactNode
  title: string
  text: string
  accentColor: string
}

function InfoCard({ icon, title, text, accentColor }: InfoCardProps) {
  return (
    <div style={{
      flex: 1,
      background: '#F4F3F3',
      borderRadius: '12px',
      padding: '14px 12px',
      borderTop: `3px solid ${accentColor}`,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
        <span style={{ color: accentColor, display: 'flex', flexShrink: 0 }}>{icon}</span>
        <span style={{ fontSize: '11px', fontWeight: 800, color: '#2A2623', letterSpacing: '.01em' }}>{title}</span>
      </div>
      <p style={{ fontSize: '11px', color: '#6D6766', lineHeight: 1.6, margin: 0 }}>{text}</p>
    </div>
  )
}

export function WelcomeModal({ gateUnlocked }: { gateUnlocked: boolean }) {
  const [visible, setVisible] = useState(false)

  // dismiss vor den useEffects deklariert (wegen exhaustive-deps)
  const dismiss = useCallback(() => {
    localStorage.setItem(STORAGE_KEY, '1')
    setVisible(false)
  }, [])

  // localStorage-Check via setTimeout-Callback (vermeidet SonarJS set-state-in-effect)
  useEffect(() => {
    if (!gateUnlocked) return
    const timer = setTimeout(() => {
      if (!localStorage.getItem(STORAGE_KEY)) setVisible(true)
    }, 0)
    return () => clearTimeout(timer)
  }, [gateUnlocked])

  // ESC-Handler (App-Konvention: ESC schließt alles)
  useEffect(() => {
    if (!visible) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') dismiss() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [visible, dismiss])

  if (!visible) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Willkommen im KI-Labor Schule"
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(42,38,35,0.75)',
        backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '16px',
      }}
    >
      <div
        style={{
          width: '560px', maxWidth: '95vw',
          background: '#fff',
          borderRadius: '22px',
          overflow: 'hidden',
          boxShadow: '0 40px 120px rgba(42,38,35,0.38), 0 8px 32px rgba(42,38,35,0.18)',
          animation: 'welcome-enter 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        }}
      >
        {/* ── Header ── */}
        <div style={{
          background: 'radial-gradient(ellipse at 50% 140%, #3D3430 0%, #2A2623 55%)',
          padding: 'clamp(20px, 5vw, 32px)',
          textAlign: 'center',
          position: 'relative',
        }}>
          {/* Beta badge */}
          <div style={{
            position: 'absolute', top: '16px', right: '16px',
            background: '#FFFC00', color: '#2A2623',
            fontSize: '9px', fontWeight: 900,
            padding: '4px 11px', borderRadius: '20px',
            letterSpacing: '.12em', textTransform: 'uppercase',
          }}>
            Beta
          </div>

          {/* LAbbI Avatar with glow */}
          <div style={{ position: 'relative', display: 'inline-block', marginBottom: '16px' }}>
            <div style={{
              position: 'absolute', inset: '-6px',
              borderRadius: '50%',
              background: 'conic-gradient(from 0deg, #FFFC00, #FFE500, transparent 50%, #FFFC00 75%, #FFE500)',
              animation: 'spin-slow 6s linear infinite',
              opacity: 0.65,
            }} />
            <div style={{
              position: 'relative',
              width: 80, height: 80,
              borderRadius: '50%',
              border: '3px solid #FFFC00',
              background: '#352E2A',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 0 2px #2A2623, 0 0 28px rgba(255,252,0,0.22)',
            }}>
              <Image
                src="/labi-hell.png"
                alt="LAbbI"
                width={58}
                height={58}
                style={{ objectFit: 'contain', animation: 'labi-float 3s ease-in-out infinite' }}
              />
              <div style={{
                position: 'absolute', bottom: 5, right: 5,
                width: 13, height: 13, borderRadius: '50%',
                background: '#22C55E',
                border: '2.5px solid #2A2623',
                boxShadow: '0 0 6px rgba(34,197,94,0.65)',
              }} />
            </div>
          </div>

          <h2 style={{
            color: '#fff', margin: '0 0 6px',
            fontSize: '21px', fontWeight: 800, letterSpacing: '-.01em',
          }}>
            Willkommen im KI-Labor Schule!
          </h2>
          <p style={{ color: '#918C8C', margin: 0, fontSize: '13px' }}>
            Ich bin{' '}
            <span style={{ color: '#FFFC00', fontWeight: 700 }}>LAbbI</span>
            {' '}– Ihre KI-Assistentin für Recherche und Fortbildung
          </p>
        </div>

        {/* ── Body ── */}
        <div style={{ padding: 'clamp(16px, 5vw, 28px)' }}>
          {/* LAbbI speech */}
          <div style={{
            background: '#F4F3F3',
            borderRadius: '14px',
            borderLeft: '3px solid #FFFC00',
            padding: '16px 18px',
            marginBottom: '18px',
          }}>
            <p style={{ fontSize: '13.5px', color: '#2A2623', lineHeight: 1.75, margin: '0 0 10px' }}>
              Schön, dass Sie da sind! Ich begleite Sie bei der wissenschaftlichen Recherche zu{' '}
              <strong>KI in der Bildung in Baden-Württemberg</strong> – von der Wissensdatenbank über das
              geführte Recherche-Labor bis zur KI-gestützten Dokumentenerstellung.
            </p>
            <p style={{ fontSize: '13.5px', color: '#47403C', lineHeight: 1.75, margin: 0 }}>
              Bevor wir starten, ein kurzer Überblick über diese Testversion:
            </p>
          </div>

          {/* Info cards */}
          <div className="flex flex-col sm:flex-row gap-[10px] mb-[22px]">
            <InfoCard
              accentColor="#DD6F06"
              title="Beta-Testversion"
              text="Aktiv in Entwicklung – einige Funktionen sind noch eingeschränkt und werden kontinuierlich verbessert."
              icon={
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 3h6m-6 0v8l-4.5 7.5a1 1 0 0 0 .9 1.5h13.2a1 1 0 0 0 .9-1.5L15 11V3"/>
                  <line x1="7" y1="14" x2="17" y2="14"/>
                </svg>
              }
            />
            <InfoCard
              accentColor="#309AAF"
              title="Google Gemini Flash"
              text="Meine Antworten basieren auf Googles Gemini Flash – einem schnellen, leistungsstarken KI-Modell."
              icon={
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M12 2l2.09 6.26L21 10l-6.91 2.09L12 18.8l-2.09-6.71L3 10l6.91-1.74L12 2z"/>
                </svg>
              }
            />
            <InfoCard
              accentColor="#609D0F"
              title="Token-Limit"
              text="Tägliches KI-Kontingent (kostenlose Version). Reset täglich ~9 Uhr MEZ. Bei Erschöpfung bitte kurz warten."
              icon={
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <circle cx="12" cy="12" r="10"/>
                  <polyline points="12 6 12 12 16 14"/>
                </svg>
              }
            />
          </div>

          {/* CTA */}
          <button
            onClick={dismiss}
            style={{
              width: '100%',
              background: '#FFFC00',
              color: '#2A2623',
              border: 'none',
              borderRadius: '10px',
              padding: '15px',
              fontWeight: 800,
              fontSize: '15px',
              cursor: 'pointer',
              letterSpacing: '.01em',
              transition: 'transform .12s, box-shadow .12s',
            }}
            onMouseEnter={(e) => {
              const btn = e.currentTarget as HTMLButtonElement
              btn.style.transform = 'translateY(-2px)'
              btn.style.boxShadow = '0 8px 24px rgba(255,252,0,0.4)'
            }}
            onMouseLeave={(e) => {
              const btn = e.currentTarget as HTMLButtonElement
              btn.style.transform = ''
              btn.style.boxShadow = ''
            }}
          >
            Verstanden – viel Spaß beim Testen!
          </button>

          <p style={{ textAlign: 'center', fontSize: '11px', color: '#BBB6B5', margin: '10px 0 0' }}>
            Dieser Hinweis erscheint nur einmalig · ESC zum Schließen
          </p>
        </div>
      </div>

      <style>{`
        @keyframes welcome-enter {
          from { opacity: 0; transform: translateY(32px) scale(0.95); }
          to   { opacity: 1; transform: translateY(0)    scale(1);    }
        }
        @keyframes labi-float {
          0%, 100% { transform: translateY(0);    }
          50%      { transform: translateY(-4px); }
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg);   }
          to   { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}
