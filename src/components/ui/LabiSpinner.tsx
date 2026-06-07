interface LabiSpinnerProps {
  label?: string
  size?: 'sm' | 'md'
}

export function LabiSpinner({ label = 'LAbbI denkt…', size = 'md' }: LabiSpinnerProps) {
  const dim = size === 'sm' ? 36 : 52
  const iconSize = size === 'sm' ? 13 : 18
  const r = size === 'sm' ? 15 : 22
  const cx = dim / 2
  const circumference = 2 * Math.PI * r
  const dashArray = `${circumference * 0.28} ${circumference * 0.72}`

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
      <div style={{ position: 'relative', width: dim, height: dim }}>
        {/* Track ring */}
        <svg
          style={{ position: 'absolute', inset: 0 }}
          width={dim}
          height={dim}
          viewBox={`0 0 ${dim} ${dim}`}
          aria-hidden="true"
        >
          <circle cx={cx} cy={cx} r={r} fill="none" stroke="#E4E0E0" strokeWidth="2.5" />
        </svg>
        {/* Spinning arc */}
        <svg
          style={{ position: 'absolute', inset: 0, animation: 'labi-spin 1.1s linear infinite' }}
          width={dim}
          height={dim}
          viewBox={`0 0 ${dim} ${dim}`}
          aria-hidden="true"
        >
          <circle
            cx={cx}
            cy={cx}
            r={r}
            fill="none"
            stroke="#FFFC00"
            strokeWidth="2.5"
            strokeDasharray={dashArray}
            strokeLinecap="round"
            transform={`rotate(-90 ${cx} ${cx})`}
          />
        </svg>
        {/* LAbbI icon centre */}
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 24 24"
            fill="none"
            stroke="#2A2623"
            strokeWidth="2.5"
            strokeLinecap="round"
          >
            <path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7z" />
            <circle cx="12" cy="9" r="2.5" />
          </svg>
        </div>
      </div>
      {label && (
        <p style={{ fontSize: size === 'sm' ? '11px' : '12px', color: '#6D6766', margin: 0 }}>
          {label}
        </p>
      )}
      <style>{`
        @keyframes labi-spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}
