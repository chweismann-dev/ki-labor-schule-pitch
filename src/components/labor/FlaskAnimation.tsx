'use client'

interface FlaskAnimationProps {
  fillPercent: number
}

// Erlenmeyer flask SVG animation modeled after the reference image.
// fillPercent (0-100) drives the liquid level and glow intensity.
export function FlaskAnimation({ fillPercent }: FlaskAnimationProps) {
  const fill = Math.min(100, Math.max(0, fillPercent))
  const g = fill / 100 // glow factor 0…1

  // Liquid top y-coordinate: 225 = bottom of body, 92 = bottom of neck
  // fillable height = 133px
  const liquidTop = 225 - (fill / 100) * 133

  const sparkles = [
    { cx: 68,  cy: 172, r: 2.2, d: '0s',   t: '2.6s' },
    { cx: 118, cy: 188, r: 1.6, d: '0.7s', t: '3.4s' },
    { cx: 84,  cy: 158, r: 2.8, d: '1.3s', t: '2.1s' },
    { cx: 142, cy: 202, r: 1.8, d: '0.3s', t: '4.0s' },
    { cx: 52,  cy: 198, r: 1.5, d: '1.9s', t: '2.9s' },
    { cx: 104, cy: 166, r: 3.2, d: '2.5s', t: '3.6s' },
    { cx: 162, cy: 177, r: 2.0, d: '1.0s', t: '2.3s' },
    { cx: 42,  cy: 185, r: 1.5, d: '3.1s', t: '3.1s' },
    { cx: 93,  cy: 213, r: 2.4, d: '0.5s', t: '2.8s' },
    { cx: 158, cy: 196, r: 1.8, d: '2.1s', t: '3.8s' },
    { cx: 76,  cy: 145, r: 1.4, d: '1.6s', t: '4.2s' },
    { cx: 130, cy: 160, r: 2.0, d: '0.9s', t: '2.5s' },
  ] as const

  return (
    <div style={{ position: 'relative', width: 200, height: 310 }}>
      <svg
        viewBox="0 0 200 310"
        width="200"
        height="310"
        style={{ overflow: 'visible' }}
        aria-hidden="true"
      >
        <defs>
          {/* ── Clip paths ── */}
          <clipPath id="fcFull">
            <path d="M88 18 L88 90 C74 102 28 145 20 182 L20 236 Q20 244 28 244 L172 244 Q180 244 180 236 L180 182 C172 145 126 102 112 90 L112 18 Z" />
          </clipPath>
          <clipPath id="fcBody">
            <path d="M88 90 C74 102 28 145 20 182 L20 236 Q20 244 28 244 L172 244 Q180 244 180 236 L180 182 C172 145 126 102 112 90 Z" />
          </clipPath>
          <clipPath id="fcNeck">
            <rect x="84" y="18" width="32" height="76" />
          </clipPath>

          {/* ── Gradients ── */}
          <radialGradient id="fcOuterHalo" cx="50%" cy="72%" r="55%">
            <stop offset="0%"   stopColor="#FFFC00" stopOpacity={0.28 * g} />
            <stop offset="45%"  stopColor="#FF9900" stopOpacity={0.13 * g} />
            <stop offset="100%" stopColor="#FF4400" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="fcLiquid" cx="38%" cy="45%" r="65%">
            <stop offset="0%"   stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="15%"  stopColor="#FFFD80" stopOpacity="1" />
            <stop offset="40%"  stopColor="#FFFC00" stopOpacity="1" />
            <stop offset="72%"  stopColor="#FFAA00" stopOpacity="1" />
            <stop offset="100%" stopColor="#6B3D00" stopOpacity="1" />
          </radialGradient>

          <linearGradient id="fcInterior" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%"   stopColor="#080500" />
            <stop offset="50%"  stopColor="#130C00" />
            <stop offset="100%" stopColor="#080500" />
          </linearGradient>

          <linearGradient id="fcGlassBody" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%"   stopColor="#FFFC00" stopOpacity="0.08" />
            <stop offset="18%"  stopColor="#FFFFFF" stopOpacity="0.04" />
            <stop offset="82%"  stopColor="#FFFFFF" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#FFFC00" stopOpacity="0.06" />
          </linearGradient>

          {/* ── Filters ── */}
          <filter id="fcEdge"    x="-30%" y="-15%" width="160%" height="130%">
            <feGaussianBlur stdDeviation="3.5" result="b" />
            <feComposite in="SourceGraphic" in2="b" operator="over" />
          </filter>
          <filter id="fcSparkle" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="2" result="b" />
            <feComposite in="SourceGraphic" in2="b" operator="over" />
          </filter>
          <filter id="fcHelix" x="-100%" y="-30%" width="300%" height="160%">
            <feGaussianBlur stdDeviation="4" result="b" />
            <feComposite in="SourceGraphic" in2="b" operator="over" />
          </filter>
          <filter id="fcRing" x="-25%" y="-120%" width="150%" height="340%">
            <feGaussianBlur stdDeviation="6" result="b" />
            <feComposite in="SourceGraphic" in2="b" operator="over" />
          </filter>
          <filter id="fcSurface" x="-20%" y="-200%" width="140%" height="500%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>

        {/* ══ LAYER 1: Outer halo glow ══ */}
        {fill > 0 && (
          <ellipse
            cx="100" cy="205" rx="128" ry="95"
            fill="url(#fcOuterHalo)"
            style={{ animation: 'fcHaloPulse 3.5s ease-in-out infinite alternate' }}
          />
        )}

        {/* ══ LAYER 2: Orbital rings ══ */}
        {fill > 8 && (
          <>
            <g style={{ transformOrigin: '100px 238px', animation: 'fcRingA 9s linear infinite' }}>
              <ellipse cx="100" cy="238" rx="100" ry="22"
                fill="none" stroke="#FFFC00" strokeWidth="2.2"
                strokeOpacity={0.55 * g} strokeDasharray="28 14"
                filter="url(#fcRing)"
              />
            </g>
            {fill > 28 && (
              <g style={{ transformOrigin: '100px 238px', animation: 'fcRingA 6s linear infinite reverse' }}>
                <ellipse cx="100" cy="238" rx="78" ry="14"
                  fill="none" stroke="#FFB800" strokeWidth="1.5"
                  strokeOpacity={0.38 * g} strokeDasharray="18 20"
                  filter="url(#fcRing)"
                />
              </g>
            )}
          </>
        )}

        {/* ══ LAYER 3: Dark glass interior ══ */}
        <path
          d="M88 18 L88 90 C74 102 28 145 20 182 L20 236 Q20 244 28 244 L172 244 Q180 244 180 236 L180 182 C172 145 126 102 112 90 L112 18 Z"
          fill="url(#fcInterior)"
        />

        {/* ══ LAYER 4: Liquid fill ══ */}
        {fill > 0 && (
          <rect
            x="0" y={liquidTop} width="200" height="260"
            fill="url(#fcLiquid)"
            clipPath="url(#fcBody)"
            style={{ transition: 'y 0.75s cubic-bezier(.34,1.08,.64,1)' }}
          />
        )}

        {fill > 90 && (
          <rect
            x="88" y={Math.max(18, 18 + (100 - fill) * 7.6)} width="24"
            height={Math.min(76, (fill - 90) * 7.6)}
            fill="#FFFC00" opacity="0.92"
            clipPath="url(#fcNeck)"
          />
        )}

        {/* ══ LAYER 5: Wave surface ══ */}
        {fill > 0 && fill < 98 && (
          <g clipPath="url(#fcBody)">
            <g style={{ animation: 'fcWave1 3.2s linear infinite' }}>
              <path
                d={`M-200,${liquidTop} Q-175,${liquidTop - 11} -150,${liquidTop} Q-125,${liquidTop + 11} -100,${liquidTop} Q-75,${liquidTop - 11} -50,${liquidTop} Q-25,${liquidTop + 11} 0,${liquidTop} Q25,${liquidTop - 11} 50,${liquidTop} Q75,${liquidTop + 11} 100,${liquidTop} Q125,${liquidTop - 11} 150,${liquidTop} Q175,${liquidTop + 11} 200,${liquidTop} Q225,${liquidTop - 11} 250,${liquidTop} Q275,${liquidTop + 11} 300,${liquidTop} Q325,${liquidTop - 11} 350,${liquidTop} L350,290 L-200,290 Z`}
                fill="#FFFC00" opacity="0.88"
              />
            </g>
            <g style={{ animation: 'fcWave2 5s linear infinite' }}>
              <path
                d={`M-200,${liquidTop + 4} Q-162,${liquidTop - 7} -124,${liquidTop + 4} Q-86,${liquidTop + 15} -48,${liquidTop + 4} Q-10,${liquidTop - 7} 28,${liquidTop + 4} Q66,${liquidTop + 15} 104,${liquidTop + 4} Q142,${liquidTop - 7} 180,${liquidTop + 4} Q218,${liquidTop + 15} 256,${liquidTop + 4} Q294,${liquidTop - 7} 332,${liquidTop + 4} L332,290 L-200,290 Z`}
                fill="#FFE000" opacity="0.52"
              />
            </g>
          </g>
        )}

        {/* ══ LAYER 6: Bubbles ══ */}
        {fill > 4 && (
          <g clipPath="url(#fcBody)">
            <circle cx="62"  cy="218" r="5.5" fill="rgba(255,252,0,0.12)" stroke="rgba(255,252,0,0.55)" strokeWidth="1.1" style={{ animation: 'fcBubA 3.8s 0.0s ease-in infinite' }} />
            <circle cx="108" cy="226" r="3.8" fill="rgba(255,252,0,0.18)" stroke="rgba(255,252,0,0.52)" strokeWidth="0.9" style={{ animation: 'fcBubB 2.9s 0.8s ease-in infinite' }} />
            <circle cx="83"  cy="220" r="7.0" fill="rgba(255,252,0,0.09)" stroke="rgba(255,252,0,0.38)" strokeWidth="1.3" style={{ animation: 'fcBubA 4.8s 1.6s ease-in infinite' }} />
            <circle cx="133" cy="222" r="4.2" fill="rgba(255,252,0,0.15)" stroke="rgba(255,252,0,0.48)" strokeWidth="0.9" style={{ animation: 'fcBubB 3.4s 2.3s ease-in infinite' }} />
            <circle cx="54"  cy="228" r="3.2" fill="rgba(255,252,0,0.22)" stroke="rgba(255,252,0,0.58)" strokeWidth="0.7" style={{ animation: 'fcBubA 2.6s 3.1s ease-in infinite' }} />
            <circle cx="148" cy="216" r="6.0" fill="rgba(255,252,0,0.10)" stroke="rgba(255,252,0,0.38)" strokeWidth="1.1" style={{ animation: 'fcBubB 4.2s 0.5s ease-in infinite' }} />
            <circle cx="96"  cy="232" r="2.8" fill="rgba(255,252,0,0.28)" stroke="rgba(255,252,0,0.62)" strokeWidth="0.6" style={{ animation: 'fcBubA 2.2s 1.2s ease-in infinite' }} />
          </g>
        )}

        {/* ══ LAYER 7: Sparkle particles ══ */}
        {fill > 0 && (
          <g clipPath="url(#fcBody)" filter="url(#fcSparkle)">
            {sparkles.map((sp, i) => (
              <circle key={i} cx={sp.cx} cy={sp.cy} r={sp.r}
                fill="white" opacity="0"
                style={{ animation: `fcSpark ${sp.t} ${sp.d} ease-in-out infinite` }}
              />
            ))}
          </g>
        )}

        {/* ══ LAYER 8: Energy helix in neck ══ */}
        {fill > 0 && (
          <g clipPath="url(#fcFull)" filter="url(#fcHelix)">
            <path
              d="M100 90 Q110 100 100 110 Q90 120 100 130 Q110 140 100 150 Q90 160 100 170 Q110 180 100 190"
              fill="none" stroke="rgba(255,255,210,0.85)" strokeWidth="2.2"
              strokeDasharray="9 6" strokeLinecap="round"
              style={{ animation: 'fcHelixFlow 1.8s linear infinite', opacity: Math.max(0.25, g) }}
            />
            <path
              d="M100 90 Q90 100 100 110 Q110 120 100 130 Q90 140 100 150 Q110 160 100 170 Q90 180 100 190"
              fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.2"
              strokeDasharray="7 8" strokeLinecap="round"
              style={{ animation: 'fcHelixFlow 1.8s 0.5s linear infinite', opacity: Math.max(0.15, g * 0.7) }}
            />
          </g>
        )}

        {/* Energy wisps rising above neck */}
        {fill > 18 && (
          <g filter="url(#fcHelix)" style={{ opacity: Math.min(1, g * 1.4) }}>
            <path
              d="M100 18 Q109 7 100 -4 Q91 -15 100 -26 Q109 -37 100 -48"
              fill="none" stroke="rgba(255,252,0,0.75)" strokeWidth="1.8"
              strokeDasharray="8 6" strokeLinecap="round"
              style={{ animation: 'fcHelixFlow 1.4s linear infinite' }}
            />
            <path
              d="M100 18 Q91 6 100 -6 Q109 -18 100 -30"
              fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="1.1"
              strokeDasharray="6 7" strokeLinecap="round"
              style={{ animation: 'fcHelixFlow 1.4s 0.4s linear infinite' }}
            />
          </g>
        )}

        {/* ══ LAYER 9: Glass outline with edge glow ══ */}
        <rect x="88" y="18" width="24" height="76"
          fill="none" stroke="rgba(255,220,60,0.65)" strokeWidth="1.5"
          filter="url(#fcEdge)"
        />
        <path
          d="M88 90 C74 102 28 145 20 182 L20 236 Q20 244 28 244 L172 244 Q180 244 180 236 L180 182 C172 145 126 102 112 90"
          fill="none" stroke="rgba(255,220,60,0.7)" strokeWidth="1.8"
          strokeLinecap="round" strokeLinejoin="round"
          filter="url(#fcEdge)"
        />

        {/* ══ LAYER 10: Glass surface overlay ══ */}
        <path
          d="M88 18 L88 90 C74 102 28 145 20 182 L20 236 Q20 244 28 244 L172 244 Q180 244 180 236 L180 182 C172 145 126 102 112 90 L112 18 Z"
          fill="url(#fcGlassBody)"
        />

        {/* ══ LAYER 11: Glass highlights ══ */}
        <line x1="93" y1="26" x2="93" y2="82"
          stroke="rgba(255,255,255,0.65)" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M34 158 C31 177 30 200 31 220"
          stroke="rgba(255,255,255,0.48)" strokeWidth="5" strokeLinecap="round" fill="none" />
        <path d="M162 178 C164 196 164 212 162 228"
          stroke="rgba(255,255,255,0.18)" strokeWidth="3" strokeLinecap="round" fill="none" />
        <rect x="88" y="18" width="24" height="4" rx="1"
          fill="rgba(255,255,255,0.35)" />

        {/* ══ LAYER 12: Liquid surface glow ══ */}
        {fill > 2 && fill < 97 && (
          <ellipse
            cx="100" cy={liquidTop} rx="58" ry="5"
            fill={`rgba(255,252,0,${0.55 + g * 0.35})`}
            clipPath="url(#fcBody)"
            filter="url(#fcSurface)"
            style={{ animation: 'fcSurfGlow 2.8s ease-in-out infinite alternate' }}
          />
        )}

        {/* ══ LAYER 13: Cork / stopper ══ */}
        <rect x="82" y="7" width="36" height="15" rx="4.5" fill="#2A2623" />
        <rect x="88" y="11" width="24" height="5" rx="2" fill="rgba(255,255,255,0.07)" />
        <rect x="82" y="7" width="36" height="15" rx="4.5"
          fill="none" stroke="rgba(255,200,0,0.5)" strokeWidth="1" />
        <rect x="86" y="9" width="14" height="3" rx="1.5"
          fill="rgba(255,255,255,0.18)" />

        <style>{`
          @keyframes fcWave1 {
            from { transform: translateX(0); }
            to   { transform: translateX(200px); }
          }
          @keyframes fcWave2 {
            from { transform: translateX(-100px); }
            to   { transform: translateX(100px); }
          }
          @keyframes fcBubA {
            0%   { transform: translateY(0) scale(1); opacity: 0.75; }
            88%  { opacity: 0.85; }
            96%  { transform: translateY(-130px) scale(0.45); opacity: 0.08; }
            100% { opacity: 0; }
          }
          @keyframes fcBubB {
            0%   { transform: translateY(0) translateX(0) scale(1); opacity: 0.65; }
            42%  { transform: translateY(-32px) translateX(6px); }
            88%  { opacity: 0.75; }
            100% { transform: translateY(-130px) translateX(-4px) scale(0.4); opacity: 0; }
          }
          @keyframes fcSpark {
            0%, 100% { opacity: 0;   transform: scale(0.4); }
            25%, 75%  { opacity: 0.9; transform: scale(1.3); }
            50%       { opacity: 0.7; transform: scale(1.0); }
          }
          @keyframes fcHelixFlow {
            from { stroke-dashoffset: 120; }
            to   { stroke-dashoffset: 0; }
          }
          @keyframes fcHaloPulse {
            from { opacity: 0.65; transform: scale(0.93); }
            to   { opacity: 1;    transform: scale(1.07); }
          }
          @keyframes fcRingA {
            from { transform: rotate(0deg); }
            to   { transform: rotate(360deg); }
          }
          @keyframes fcSurfGlow {
            from { opacity: 0.5; }
            to   { opacity: 1.0; }
          }
        `}</style>
      </svg>
    </div>
  )
}
