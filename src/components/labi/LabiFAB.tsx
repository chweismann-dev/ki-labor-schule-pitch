'use client'

import { useState } from 'react'
import Image from 'next/image'
import { LabiPanel } from './LabiPanel'

export function LabiFAB() {
  const [open, setOpen] = useState(false)

  return (
    <div
      className="fixed right-6 z-50 flex flex-col items-end gap-3"
      style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 88px)' }}
    >
      {open && <LabiPanel onClose={() => setOpen(false)} />}
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-14 h-14 rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-shadow relative"
        style={{ background: '#2A2623', border: '2px solid #FFFC00' }}
        aria-label={open ? 'LAbbI schließen' : 'LAbbI öffnen'}
        title={open ? 'LAbbI schließen' : 'LAbbI – Deine KI-Assistentin. Stelle Fragen zur App, zu Inhalten oder zur Recherche.'}
      >
        <Image
          src="/labi-hell.png"
          alt="LAbbI"
          width={34}
          height={34}
          className="object-contain"
        />
        <span
          className="absolute bottom-0.5 right-0.5 w-3 h-3 rounded-full border-2 border-white animate-pulse"
          style={{ background: '#22C55E' }}
        />
      </button>
    </div>
  )
}
