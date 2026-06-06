'use client'

const MODULE_COLORS: Record<string, string> = {
  M1: 'bg-m1', M2: 'bg-m2', M3: 'bg-m3', M4: 'bg-m4',
  M5: 'bg-m5', M6: 'bg-m6', M7: 'bg-m7', M8: 'bg-m8',
}

interface BadgeProps {
  label: string
  variant?: 'module' | 'kategorie' | 'materialform'
}

export function Badge({ label, variant = 'kategorie' }: BadgeProps) {
  if (variant === 'module') {
    const bg = MODULE_COLORS[label] ?? 'bg-bw-gray4'
    return (
      <span className={`${bg} text-white text-xs font-bold px-2 py-0.5 rounded`}>
        {label}
      </span>
    )
  }
  return (
    <span className="bg-bw-gray2 text-bw-gray6 text-xs font-medium px-2 py-0.5 rounded">
      {label}
    </span>
  )
}
