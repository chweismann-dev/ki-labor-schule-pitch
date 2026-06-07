'use client'

import { useTransition } from 'react'
import { logoutAdmin } from '@/actions/auth'

interface Props {
  adminId: string
  adminName: string
  adminEmail: string
}

export function AdminNav({ adminName, adminEmail }: Props) {
  const [isPending, startTransition] = useTransition()

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
      <div style={{ textAlign: 'right' }}>
        <div style={{ color: 'rgba(255,255,255,0.9)', fontSize: '13px', fontWeight: 600 }}>
          {adminName}
        </div>
        <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11px' }}>{adminEmail}</div>
      </div>
      <button
        disabled={isPending}
        onClick={() => startTransition(() => logoutAdmin())}
        style={{
          padding: '6px 14px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.2)',
          background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.75)',
          cursor: 'pointer', fontSize: '12px', fontWeight: 500,
          opacity: isPending ? 0.5 : 1,
        }}
      >
        Abmelden
      </button>
    </div>
  )
}
