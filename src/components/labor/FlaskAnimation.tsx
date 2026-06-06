'use client'

import type { ModuleId } from '@/store/useLabStore'

const MODULE_COLORS: Record<ModuleId, string> = {
  M1: '#309AAF', M2: '#68108C', M3: '#DD6F06', M4: '#FD4D4D',
  M5: '#609D0F', M6: '#C761EC', M7: '#508CF1', M8: '#094954',
}

const MODULE_LABELS: Record<ModuleId, string> = {
  M1: 'KI im Bildungskontext',    M2: 'Recht & Datenschutz',
  M3: 'Prompting',                M4: 'Verantwortung',
  M5: 'KI fortbilden',            M6: 'Aufgabenformate',
  M7: 'Technologische Grundlagen', M8: 'Lernen & fördern',
}

// Badge grid inside flask body: 2 columns × 4 rows, bottom to top
const BADGE_POS: readonly [number, number][] = [
  [50, 163], [84, 163],
  [50, 149], [84, 149],
  [50, 135], [84, 135],
  [50, 121], [84, 121],
]

const FLASK_BOTTOM = 178  // bottom y of fillable area
const FLASK_HEIGHT = 106  // fillable px (body: y 72–178)

// Bubble definitions — static positions/timings
const BUBBLES = [
  { cx: 55,  dur: '2.1s', r: 2.5 },
  { cx: 84,  dur: '2.7s', r: 2.0 },
  { cx: 70,  dur: '1.9s', r: 3.0 },
  { cx: 104, dur: '3.1s', r: 1.8 },
] as const

interface FlaskAnimationProps {
  fillPercent: number
  selectedModules: ModuleId[]
}

function buildWaveValues(topY: number, amp: number): string {
  const v1 = `M0,${topY + amp} Q40,${topY - amp} 80,${topY + amp} Q120,${topY - amp} 160,${topY + amp} L160,215 L0,215 Z`
  const v2 = `M0,${topY - amp} Q40,${topY + amp} 80,${topY - amp} Q120,${topY + amp} 160,${topY - amp} L160,215 L0,215 Z`
  return `${v1};${v2};${v1}`
}

export function FlaskAnimation({ fillPercent, selectedModules }: FlaskAnimationProps) {
  const fill = Math.min(100, Math.max(0, fillPercent))
  const liquidTopY = FLASK_BOTTOM - (fill / 100) * FLASK_HEIGHT
  const waveValues = fill > 0 ? buildWaveValues(liquidTopY, 5) : ''

  return (
    <div style={{ background: '#fff', border: '1px solid #E4E0E0', borderRadius: '16px', padding: '20px', textAlign: 'center' }}>

      {/* ── Title ── */}
      <p style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.1em', color: '#918C8C', marginBottom: '16px' }}>
        Forschungsmix
      </p>

      {/* ── Flask SVG ── */}
      <div style={{ display: 'inline-block', marginBottom: '14px' }}>
        <svg width="160" height="215" viewBox="0 0 160 215" aria-hidden="true">
          <defs>
            <clipPath id="flkBodyClip">
              <path d="M62,72 L28,158 Q22,175 40,178 L120,178 Q138,175 132,158 L98,72 Z" />
            </clipPath>
          </defs>

          {/* Neck */}
          <rect x="62" y="12" width="36" height="62" rx="4" fill="#F4F3F3" stroke="#BBB6B5" strokeWidth="1.5" />
          <rect x="68" y="16" width="12" height="54" rx="2" fill="white" opacity="0.55" />

          {/* Body background */}
          <path
            d="M62,72 L28,158 Q22,175 40,178 L120,178 Q138,175 132,158 L98,72 Z"
            fill="#F4F3F3" stroke="#BBB6B5" strokeWidth="1.5"
          />

          {/* ── Liquid layer ── */}
          <g clipPath="url(#flkBodyClip)">
            {fill > 0 && (
              <>
                {/* Solid fill — transitions via CSS */}
                <rect
                  x="0" y={liquidTopY} width="160" height={FLASK_BOTTOM - liquidTopY + 10}
                  fill="#FFFC00" opacity="0.72"
                  style={{ transition: 'y 0.5s cubic-bezier(0.4,0,0.2,1), height 0.5s cubic-bezier(0.4,0,0.2,1)' }}
                />

                {/* Animated wave surface */}
                <path fill="rgba(255,252,0,0.42)">
                  <animate attributeName="d" values={waveValues} dur="1.8s" repeatCount="indefinite" />
                </path>

                {/* Glass highlight streak */}
                <rect x="38" y="75" width="5" height="95" rx="2" fill="white" opacity="0.18" />

                {/* Module badges inside liquid */}
                {selectedModules.slice(0, 8).map((m, i) => {
                  const pos = BADGE_POS[i]
                  if (!pos || pos[1] < liquidTopY + 8) return null
                  return (
                    <g key={m}>
                      <rect x={pos[0]} y={pos[1] - 9} width="26" height="13" rx="4"
                        fill={MODULE_COLORS[m]} opacity="0.92" />
                      <text x={pos[0] + 13} y={pos[1]} textAnchor="middle" fontSize="7.5"
                        fill="white" fontFamily="sans-serif" fontWeight="bold">
                        {m}
                      </text>
                    </g>
                  )
                })}

                {/* Rising bubbles */}
                {BUBBLES.map((b, i) => {
                  const startCy = FLASK_BOTTOM - 5
                  const endCy = liquidTopY + 10
                  return (
                    <circle key={i} cx={b.cx} cy={startCy} r={b.r} fill="white" opacity="0.5">
                      <animate
                        attributeName="cy"
                        values={`${startCy};${endCy};${startCy}`}
                        dur={b.dur}
                        repeatCount="indefinite"
                      />
                      <animate
                        attributeName="opacity"
                        values="0.5;0;0.5"
                        dur={b.dur}
                        repeatCount="indefinite"
                      />
                    </circle>
                  )
                })}
              </>
            )}
          </g>

          {/* Empty hint */}
          {fill === 0 && (
            <text x="80" y="130" textAnchor="middle" fontSize="9" fill="#BBB6B5" fontFamily="sans-serif">
              <tspan x="80" dy="0">Schwerpunkte</tspan>
              <tspan x="80" dy="14">wählen</tspan>
            </text>
          )}

          {/* Graduation marks */}
          <line x1="112" y1="107" x2="120" y2="107" stroke="#BBB6B5" strokeWidth="1.5" />
          <line x1="115" y1="125" x2="120" y2="125" stroke="#E4E0E0" strokeWidth="1" />
          <line x1="112" y1="143" x2="120" y2="143" stroke="#BBB6B5" strokeWidth="1.5" />
          <text x="122" y="110" fontSize="7" fill="#918C8C" fontFamily="sans-serif">75%</text>
          <text x="122" y="146" fontSize="7" fill="#918C8C" fontFamily="sans-serif">25%</text>

          {/* Body outline redrawn on top of liquid */}
          <path
            d="M62,72 L28,158 Q22,175 40,178 L120,178 Q138,175 132,158 L98,72 Z"
            fill="none" stroke="#2A2623" strokeWidth="1.5" strokeOpacity="0.15"
          />

          {/* Stopper */}
          <rect x="60" y="8" width="40" height="8" rx="3" fill="#E4E0E0" stroke="#BBB6B5" strokeWidth="1.5" />
        </svg>
      </div>

      {/* ── Progress bar ── */}
      <div style={{ marginBottom: '14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#918C8C', marginBottom: '4px' }}>
          <span>Mixstärke</span>
          <span style={{ fontWeight: 700, color: fill > 0 ? '#2A2623' : '#918C8C' }}>
            {Math.round(fill)}%
          </span>
        </div>
        <div style={{ height: '6px', borderRadius: '3px', background: '#F4F3F3', overflow: 'hidden' }}>
          <div style={{
            height: '100%',
            borderRadius: '3px',
            background: 'linear-gradient(90deg, #FFFC00, #F0A000)',
            width: `${fill}%`,
            transition: 'width 0.5s cubic-bezier(0.4,0,0.2,1)',
          }} />
        </div>
      </div>

      {/* ── Module ingredient list ── */}
      <div style={{ textAlign: 'left' }}>
        {selectedModules.length === 0 ? (
          <p style={{ fontSize: '12px', color: '#BBB6B5', fontStyle: 'italic', textAlign: 'center', padding: '8px 0' }}>
            Noch keine Auswahl
          </p>
        ) : (
          <>
            <p style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.08em', color: '#BBB6B5', marginBottom: '6px' }}>
              Schwerpunkte
            </p>
            {selectedModules.map((m) => (
              <div key={m} style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                padding: '4px 0', borderBottom: '1px dashed #F4F3F3',
                fontSize: '11px', color: '#47403C',
              }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '2px', background: MODULE_COLORS[m], flexShrink: 0 }} />
                <span>
                  <strong style={{ color: MODULE_COLORS[m] }}>{m}</strong>
                  {' – '}
                  {MODULE_LABELS[m]}
                </span>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  )
}
