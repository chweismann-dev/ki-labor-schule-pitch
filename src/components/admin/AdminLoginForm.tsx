'use client'

import { useActionState } from 'react'
import { loginAdmin, type LoginState } from '@/actions/auth'

const FIELD_STYLE = {
  width: '100%', padding: '10px 14px',
  border: '1px solid #E4E0E0', borderRadius: '8px',
  fontSize: '14px', color: '#2A2623', outline: 'none',
  background: '#FAFAFA', boxSizing: 'border-box' as const,
  transition: 'border-color 0.15s',
}

export function AdminLoginForm() {
  const [state, formAction, isPending] = useActionState<LoginState, FormData>(loginAdmin, null)

  return (
    <form action={formAction} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {state?.error && (
        <div style={{
          padding: '10px 14px', borderRadius: '8px',
          background: 'rgba(253,77,77,0.08)', border: '1px solid rgba(253,77,77,0.25)',
          color: '#c0392b', fontSize: '13px',
        }}>
          {state.error}
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <label htmlFor="email" style={{ fontSize: '13px', fontWeight: 600, color: '#47403C' }}>
          E-Mail
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="admin@example.com"
          style={FIELD_STYLE}
          onFocus={(e) => { (e.target as HTMLInputElement).style.borderColor = '#2A2623' }}
          onBlur={(e) => { (e.target as HTMLInputElement).style.borderColor = '#E4E0E0' }}
        />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <label htmlFor="password" style={{ fontSize: '13px', fontWeight: 600, color: '#47403C' }}>
          Passwort
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          placeholder="••••••••"
          style={FIELD_STYLE}
          onFocus={(e) => { (e.target as HTMLInputElement).style.borderColor = '#2A2623' }}
          onBlur={(e) => { (e.target as HTMLInputElement).style.borderColor = '#E4E0E0' }}
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        style={{
          width: '100%', padding: '11px', borderRadius: '8px',
          background: isPending ? '#918C8C' : '#2A2623',
          color: '#FFFC00', fontWeight: 700, fontSize: '14px',
          border: 'none', cursor: isPending ? 'not-allowed' : 'pointer',
          transition: 'background 0.15s', letterSpacing: '.02em',
        }}
      >
        {isPending ? 'Anmelden …' : 'Anmelden'}
      </button>
    </form>
  )
}
