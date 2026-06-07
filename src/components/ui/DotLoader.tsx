interface DotLoaderProps {
  color?: string
  label?: string
}

export function DotLoader({ color = '#BBB6B5', label }: DotLoaderProps) {
  const dots = (
    <span style={{ display: 'inline-flex', gap: '3px' }}>
      {[0, 1, 2].map((j) => (
        <span
          key={j}
          style={{
            width: '5px', height: '5px',
            background: color,
            borderRadius: '50%',
            animation: `dot-blink 1.2s ${j * 0.2}s ease-in-out infinite`,
          }}
        />
      ))}
    </span>
  )

  if (!label) return dots

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#918C8C', padding: '8px 0' }}>
      {dots}
      {label}
    </div>
  )
}
