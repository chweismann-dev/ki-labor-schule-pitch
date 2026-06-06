'use client'

interface FlaskAnimationProps {
  fillPercent: number
}

export function FlaskAnimation({ fillPercent }: FlaskAnimationProps) {
  const fill = Math.min(100, Math.max(0, fillPercent))

  // Liquid fills from y=190 (bottom of body) up to y=72 (bottom of neck)
  // total fillable height = 118px
  const liquidTop = 190 - (fill / 100) * 118

  // Glow intensity rises with fill
  const glow = fill / 100
  const glowColor = `rgba(255,252,0,${0.08 + glow * 0.22})`
  const glowRadius = 4 + glow * 18

  return (
    <div style={{ position: 'relative', width: 160, height: 240 }}>
      <svg
        viewBox="0 0 160 240"
        width="160"
        height="240"
        style={{ overflow: 'visible' }}
        aria-hidden="true"
      >
        <defs>
          {/* Flask body clip path */}
          <clipPath id="flaskBodyClip">
            <path d="M62 70 C62 70 20 110 12 155 C5 190 5 195 8 205 Q10 220 25 224 Q80 234 135 224 Q150 220 152 205 C155 195 155 190 148 155 C140 110 98 70 98 70 Z" />
          </clipPath>
          <clipPath id="neckClip">
            <rect x="62" y="28" width="36" height="46" />
          </clipPath>

          {/* Liquid gradient — deep amber to blazing gold */}
          <linearGradient id="liquidGrad" x1="0" y1="0" x2="0.2" y2="1">
            <stop offset="0%" stopColor="#FFE500" stopOpacity="0.95" />
            <stop offset="40%" stopColor="#FFFC00" stopOpacity="1" />
            <stop offset="100%" stopColor="#E6C800" stopOpacity="1" />
          </linearGradient>

          {/* Neck liquid gradient */}
          <linearGradient id="neckLiquidGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFE500" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#FFFC00" stopOpacity="1" />
          </linearGradient>

          {/* Glass body gradient */}
          <linearGradient id="glassGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#2A2623" stopOpacity="0.18" />
            <stop offset="30%" stopColor="#2A2623" stopOpacity="0.05" />
            <stop offset="70%" stopColor="#2A2623" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#2A2623" stopOpacity="0.2" />
          </linearGradient>

          {/* Left glass highlight */}
          <linearGradient id="highlightLeft" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="white" stopOpacity="0.55" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </linearGradient>

          {/* Right glass highlight */}
          <linearGradient id="highlightRight" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="white" stopOpacity="0" />
            <stop offset="100%" stopColor="white" stopOpacity="0.38" />
          </linearGradient>

          {/* Outer glow filter */}
          <filter id="glowFilter" x="-40%" y="-20%" width="180%" height="140%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>

          {/* Inner glow filter */}
          <filter id="innerGlow" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>

          {/* Bubble blur */}
          <filter id="bubbleBlur">
            <feGaussianBlur stdDeviation="0.8" />
          </filter>
        </defs>

        {/* ── Outer glow when filled ── */}
        {fill > 10 && (
          <ellipse
            cx="80" cy="175" rx={48 + glow * 20} ry={28 + glow * 12}
            fill={glowColor}
            filter="url(#glowFilter)"
          />
        )}

        {/* ── Flask dark interior background ── */}
        <path
          d="M62 70 C62 70 20 110 12 155 C5 190 5 195 8 205 Q10 220 25 224 Q80 234 135 224 Q150 220 152 205 C155 195 155 190 148 155 C140 110 98 70 98 70 Z"
          fill="#1a1816"
          opacity="0.92"
        />
        <rect x="63" y="28" width="34" height="46" fill="#1a1816" opacity="0.88" />

        {/* ── Liquid in neck (only when > 95%) ── */}
        {fill > 92 && (
          <rect
            x="64" y="28" width="32"
            height={Math.min(46, (fill - 92) / 8 * 46)}
            fill="url(#neckLiquidGrad)"
            clipPath="url(#neckClip)"
            style={{ transition: 'height 0.6s cubic-bezier(.34,1.1,.64,1)' }}
          />
        )}

        {/* ── Liquid body ── */}
        <rect
          x="0" y={liquidTop} width="160"
          height={190 - liquidTop + 50}
          fill="url(#liquidGrad)"
          clipPath="url(#flaskBodyClip)"
          style={{ transition: 'y 0.7s cubic-bezier(.34,1.1,.64,1)' }}
        />

        {/* ── Animated wave surface ── */}
        {fill > 0 && fill < 99 && (
          <g clipPath="url(#flaskBodyClip)">
            {/* Wave 1 — primary */}
            <g style={{ animation: 'waveMove1 2.8s linear infinite' }}>
              <path
                d={`M-160,${liquidTop} Q-140,${liquidTop - 7} -120,${liquidTop} Q-100,${liquidTop + 7} -80,${liquidTop} Q-60,${liquidTop - 7} -40,${liquidTop} Q-20,${liquidTop + 7} 0,${liquidTop} Q20,${liquidTop - 7} 40,${liquidTop} Q60,${liquidTop + 7} 80,${liquidTop} Q100,${liquidTop - 7} 120,${liquidTop} Q140,${liquidTop + 7} 160,${liquidTop} Q180,${liquidTop - 7} 200,${liquidTop} Q220,${liquidTop + 7} 240,${liquidTop} Q260,${liquidTop - 7} 280,${liquidTop} Q300,${liquidTop + 7} 320,${liquidTop} L320,300 L-160,300 Z`}
                fill="#FFFC00"
                opacity="0.9"
              />
            </g>
            {/* Wave 2 — secondary, offset */}
            <g style={{ animation: 'waveMove2 3.6s linear infinite' }}>
              <path
                d={`M-160,${liquidTop + 2} Q-130,${liquidTop - 5} -100,${liquidTop + 2} Q-70,${liquidTop + 9} -40,${liquidTop + 2} Q-10,${liquidTop - 5} 20,${liquidTop + 2} Q50,${liquidTop + 9} 80,${liquidTop + 2} Q110,${liquidTop - 5} 140,${liquidTop + 2} Q170,${liquidTop + 9} 200,${liquidTop + 2} Q230,${liquidTop - 5} 260,${liquidTop + 2} Q290,${liquidTop + 9} 320,${liquidTop + 2} L320,300 L-160,300 Z`}
                fill="#F0E000"
                opacity="0.6"
              />
            </g>
          </g>
        )}

        {/* ── Bubbles (only visible in liquid) ── */}
        {fill > 5 && (
          <g clipPath="url(#flaskBodyClip)">
            {/* Bubble 1 */}
            <circle cx="55" cy="185" r="4.5" fill="rgba(255,252,0,0.25)" stroke="rgba(255,252,0,0.6)" strokeWidth="0.8" style={{ animation: 'bubble1 3.2s 0.0s ease-in infinite' }} />
            {/* Bubble 2 */}
            <circle cx="90" cy="200" r="3" fill="rgba(255,252,0,0.2)" stroke="rgba(255,252,0,0.5)" strokeWidth="0.8" style={{ animation: 'bubble2 2.5s 0.7s ease-in infinite' }} />
            {/* Bubble 3 */}
            <circle cx="115" cy="178" r="5.5" fill="rgba(255,252,0,0.15)" stroke="rgba(255,252,0,0.45)" strokeWidth="1" style={{ animation: 'bubble3 4.0s 1.4s ease-in infinite' }} />
            {/* Bubble 4 */}
            <circle cx="70" cy="195" r="2.5" fill="rgba(255,252,0,0.3)" stroke="rgba(255,252,0,0.55)" strokeWidth="0.6" style={{ animation: 'bubble1 2.8s 2.1s ease-in infinite' }} />
            {/* Bubble 5 */}
            <circle cx="100" cy="188" r="3.5" fill="rgba(255,252,0,0.2)" stroke="rgba(255,252,0,0.4)" strokeWidth="0.8" style={{ animation: 'bubble2 3.5s 0.4s ease-in infinite' }} />
            {/* Bubble 6 — large decorative */}
            <circle cx="42" cy="175" r="6.5" fill="rgba(255,252,0,0.1)" stroke="rgba(255,252,0,0.35)" strokeWidth="1" style={{ animation: 'bubble3 5.2s 1.8s ease-in infinite' }} />
            {/* Bubble 7 — tiny */}
            <circle cx="122" cy="205" r="2" fill="rgba(255,252,0,0.35)" stroke="rgba(255,252,0,0.6)" strokeWidth="0.5" style={{ animation: 'bubble1 2.1s 3.0s ease-in infinite' }} />
          </g>
        )}

        {/* ── Liquid inner shimmer ── */}
        {fill > 0 && (
          <g clipPath="url(#flaskBodyClip)">
            <ellipse
              cx="68" cy={liquidTop + 18}
              rx="10" ry="5"
              fill="rgba(255,255,255,0.12)"
              style={{ animation: 'shimmer 3s ease-in-out infinite alternate' }}
            />
          </g>
        )}

        {/* ── Flask glass outline (drawn over liquid) ── */}
        {/* Neck outline */}
        <rect x="63" y="28" width="34" height="46" fill="none" stroke="#2A2623" strokeWidth="2.5" strokeLinecap="round" />
        {/* Shoulder curves */}
        <path
          d="M63 70 C55 82 30 105 15 145 C8 168 7 182 9 200 Q11 222 30 226 Q80 236 130 226 Q149 222 151 200 C153 182 152 168 145 145 C130 105 105 82 97 70"
          fill="none" stroke="#2A2623" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
        />

        {/* ── Glass highlights ── */}
        {/* Left highlight streak */}
        <path
          d="M27 130 C24 148 22 165 22 182"
          stroke="rgba(255,255,255,0.55)" strokeWidth="4" strokeLinecap="round" fill="none"
        />
        <path
          d="M67 40 L67 62"
          stroke="rgba(255,255,255,0.5)" strokeWidth="3" strokeLinecap="round" fill="none"
        />
        {/* Right highlight */}
        <path
          d="M128 155 C130 168 131 178 130 190"
          stroke="rgba(255,255,255,0.22)" strokeWidth="3" strokeLinecap="round" fill="none"
        />

        {/* ── Graduation marks (right side of body) ── */}
        {[0, 25, 50, 75, 100].map((pct) => {
          const y = 190 - (pct / 100) * 118
          return (
            <g key={pct}>
              <line x1="136" y1={y} x2={pct % 50 === 0 ? 148 : 143} y2={y}
                stroke="#2A2623" strokeWidth={pct % 50 === 0 ? 1.5 : 1} strokeOpacity="0.35" />
              {pct % 50 === 0 && (
                <text x="150" y={y + 3.5} fontSize="7" fill="#2A2623" fillOpacity="0.4" fontFamily="ui-monospace,monospace">{pct}%</text>
              )}
            </g>
          )
        })}

        {/* ── Stopper / Cork ── */}
        <rect x="60" y="14" width="40" height="16" rx="4" fill="#47403C" opacity="0.9" />
        <rect x="68" y="18" width="24" height="5" rx="2" fill="rgba(255,255,255,0.12)" />

        {/* ── Fill-level glow on surface ── */}
        {fill > 5 && fill < 98 && (
          <ellipse
            cx="80" cy={liquidTop}
            rx={Math.min(40, 15 + fill * 0.3)} ry="3"
            fill={`rgba(255,252,0,${0.4 + glow * 0.3})`}
            style={{ filter: `blur(${glowRadius * 0.3}px)`, animation: 'surfaceGlow 2s ease-in-out infinite alternate' }}
          />
        )}

        {/* ── Floating particles (atoms / molecules) in liquid ── */}
        {fill > 15 && (
          <g clipPath="url(#flaskBodyClip)">
            {/* Atom 1 */}
            <g style={{ animation: 'floatParticle1 6s ease-in-out infinite' }}>
              <circle cx="65" cy="160" r="2" fill="rgba(255,252,0,0.7)" />
              <ellipse cx="65" cy="160" rx="7" ry="3.5" fill="none" stroke="rgba(255,252,0,0.45)" strokeWidth="0.8" style={{ transform: 'rotate(-30deg)', transformOrigin: '65px 160px' }} />
              <ellipse cx="65" cy="160" rx="7" ry="3.5" fill="none" stroke="rgba(255,252,0,0.35)" strokeWidth="0.8" style={{ transform: 'rotate(30deg)', transformOrigin: '65px 160px' }} />
            </g>
            {/* Atom 2 */}
            <g style={{ animation: 'floatParticle2 8s ease-in-out infinite' }}>
              <circle cx="108" cy="172" r="1.8" fill="rgba(255,252,0,0.6)" />
              <ellipse cx="108" cy="172" rx="6" ry="3" fill="none" stroke="rgba(255,252,0,0.4)" strokeWidth="0.8" style={{ transform: 'rotate(45deg)', transformOrigin: '108px 172px' }} />
            </g>
            {/* Plus symbol */}
            <g style={{ animation: 'floatParticle1 7s 2s ease-in-out infinite' }} opacity="0.5">
              <line x1="88" y1="145" x2="88" y2="153" stroke="rgba(255,252,0,0.6)" strokeWidth="1.2" strokeLinecap="round" />
              <line x1="84" y1="149" x2="92" y2="149" stroke="rgba(255,252,0,0.6)" strokeWidth="1.2" strokeLinecap="round" />
            </g>
          </g>
        )}

        <style>{`
          @keyframes waveMove1 {
            from { transform: translateX(0); }
            to { transform: translateX(160px); }
          }
          @keyframes waveMove2 {
            from { transform: translateX(-80px); }
            to { transform: translateX(80px); }
          }
          @keyframes bubble1 {
            0% { transform: translateY(0) scale(1); opacity: 0.7; }
            80% { opacity: 0.9; }
            95% { transform: translateY(-${Math.max(60, fill * 1.1)}px) scale(0.6); opacity: 0.2; }
            100% { transform: translateY(-${Math.max(60, fill * 1.1)}px) scale(0.4); opacity: 0; }
          }
          @keyframes bubble2 {
            0% { transform: translateY(0) translateX(0) scale(1); opacity: 0.6; }
            40% { transform: translateY(-30px) translateX(4px); }
            80% { opacity: 0.8; }
            95% { transform: translateY(-${Math.max(50, fill)}px) translateX(-2px) scale(0.5); opacity: 0.1; }
            100% { opacity: 0; }
          }
          @keyframes bubble3 {
            0% { transform: translateY(0) scale(1); opacity: 0.5; }
            50% { transform: translateY(-20px) scale(1.05); }
            90% { opacity: 0.6; }
            100% { transform: translateY(-${Math.max(70, fill * 1.2)}px) scale(0.3); opacity: 0; }
          }
          @keyframes shimmer {
            from { opacity: 0.08; transform: scaleX(0.8); }
            to { opacity: 0.22; transform: scaleX(1.2); }
          }
          @keyframes surfaceGlow {
            from { opacity: 0.6; rx: 20; }
            to { opacity: 1; rx: 40; }
          }
          @keyframes floatParticle1 {
            0%, 100% { transform: translateY(0) translateX(0) rotate(0deg); }
            25% { transform: translateY(-8px) translateX(5px) rotate(12deg); }
            50% { transform: translateY(-3px) translateX(-4px) rotate(-6deg); }
            75% { transform: translateY(-12px) translateX(2px) rotate(20deg); }
          }
          @keyframes floatParticle2 {
            0%, 100% { transform: translateY(0) translateX(0) rotate(0deg); }
            33% { transform: translateY(-10px) translateX(-6px) rotate(-15deg); }
            66% { transform: translateY(-5px) translateX(5px) rotate(10deg); }
          }
        `}</style>
      </svg>
    </div>
  )
}
