interface FlaskAnimationProps {
  fillPercent: number
}

export function FlaskAnimation({ fillPercent }: FlaskAnimationProps) {
  const level = 160 - (fillPercent / 100) * 120

  return (
    <svg viewBox="0 0 140 200" fill="none" className="w-24 h-32">
      <defs>
        <clipPath id="flaskClip">
          <path d="M45 20 L45 100 L10 170 Q10 185 25 185 L115 185 Q130 185 130 170 L95 100 L95 20 Z" />
        </clipPath>
        <linearGradient id="liquidGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFC00" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#F0E000" stopOpacity="1" />
        </linearGradient>
      </defs>

      <rect
        x="0"
        y={level}
        width="140"
        height={185 - level}
        fill="url(#liquidGrad)"
        clipPath="url(#flaskClip)"
        style={{ transition: 'y 0.5s cubic-bezier(.34,1.2,.64,1)' }}
      />

      <path
        d="M45 20 L45 100 L10 170 Q10 185 25 185 L115 185 Q130 185 130 170 L95 100 L95 20"
        stroke="#2A2623"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <rect x="40" y="10" width="60" height="15" rx="3" stroke="#2A2623" strokeWidth="2" fill="white" />
    </svg>
  )
}
