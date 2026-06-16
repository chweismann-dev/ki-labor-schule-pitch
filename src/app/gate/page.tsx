'use client'

import { useActionState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'
import { unlockSiteGate, type GateState } from '@/actions/gate'

function GateForm() {
  const searchParams = useSearchParams()
  const from = searchParams.get('from') ?? '/'
  const [state, action, pending] = useActionState<GateState, FormData>(unlockSiteGate, null)

  return (
    <form action={action} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <input type="hidden" name="from" value={from} />

      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <label
          htmlFor="gate-password"
          style={{ fontSize: '13px', fontWeight: 600, color: '#2A2623' }}
        >
          Zugangscode
        </label>
        <input
          id="gate-password"
          name="password"
          type="password"
          autoComplete="current-password"
          autoFocus
          required
          style={{
            padding: '10px 14px',
            borderRadius: '8px',
            border: '1.5px solid #BBB6B5',
            fontSize: '15px',
            outline: 'none',
            background: '#F4F3F3',
            color: '#2A2623',
            transition: 'border-color 0.15s',
          }}
        />
      </div>

      {state?.error && (
        <p style={{ color: '#DD6F06', fontSize: '13px', margin: 0 }}>{state.error}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        style={{
          background: '#FFFC00',
          color: '#2A2623',
          border: 'none',
          borderRadius: '8px',
          padding: '11px 0',
          fontWeight: 700,
          fontSize: '15px',
          cursor: pending ? 'not-allowed' : 'pointer',
          opacity: pending ? 0.7 : 1,
          transition: 'opacity 0.15s',
        }}
      >
        {pending ? 'Wird geprüft…' : 'Zugang freischalten'}
      </button>
    </form>
  )
}

export default function GatePage() {
  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#F4F3F3',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '380px',
          background: '#fff',
          borderRadius: '16px',
          boxShadow: '0 4px 40px rgba(42,38,35,0.12)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            background: '#2A2623',
            padding: '28px 32px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#FFFC00"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            <span style={{ color: '#fff', fontWeight: 700, fontSize: '16px' }}>KI-Labor Schule</span>
          </div>
          <h1 style={{ color: '#FFFC00', fontSize: '20px', fontWeight: 700, margin: 0 }}>
            Zugang
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px', margin: 0 }}>
            Diese Seite ist passwortgeschützt.
          </p>
        </div>

        <div style={{ padding: '28px 32px 32px' }}>
          <Suspense>
            <GateForm />
          </Suspense>
        </div>
      </div>
    </div>
  )
}
