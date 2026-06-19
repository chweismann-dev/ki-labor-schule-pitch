'use client'

import { useState, useTransition } from 'react'
import { updateGatePassword } from '@/actions/settings'

const FIELD: React.CSSProperties = {
  padding: '9px 14px', borderRadius: '8px',
  border: '1px solid #E4E0E0', fontSize: '13px',
  color: '#2A2623', background: '#fff', outline: 'none',
  width: '100%', boxSizing: 'border-box',
}

export function GatePasswordClient() {
  const [newPassword, setNewPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSuccess(false)

    if (newPassword !== confirm) {
      setError('Die Zugangscodes stimmen nicht überein.')
      return
    }

    startTransition(async () => {
      const result = await updateGatePassword(newPassword)
      if (result.error) {
        setError(result.error.message)
      } else {
        setSuccess(true)
        setNewPassword('')
        setConfirm('')
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div>
        <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#47403C', marginBottom: '5px' }}>
          Neuer Zugangscode (mind. 4 Zeichen)
        </label>
        <input
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          autoComplete="new-password"
          style={FIELD}
        />
      </div>
      <div>
        <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#47403C', marginBottom: '5px' }}>
          Zugangscode bestätigen
        </label>
        <input
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          autoComplete="new-password"
          style={FIELD}
        />
      </div>

      {error && (
        <p style={{ fontSize: '13px', color: '#c0392b', margin: 0 }}>{error}</p>
      )}
      {success && (
        <p style={{ fontSize: '13px', color: '#16a34a', margin: 0 }}>
          Zugangscode wurde aktualisiert. Bestehende Sitzungen bleiben gültig.
        </p>
      )}

      <button
        type="submit"
        disabled={isPending || !newPassword || !confirm}
        style={{
          alignSelf: 'flex-start', padding: '9px 20px', borderRadius: '8px',
          background: isPending || !newPassword || !confirm ? '#E4E0E0' : '#2A2623',
          color: isPending || !newPassword || !confirm ? '#918C8C' : '#FFFC00',
          border: 'none', fontWeight: 700, fontSize: '13px',
          cursor: isPending || !newPassword || !confirm ? 'not-allowed' : 'pointer',
        }}
      >
        {isPending ? 'Speichert…' : 'Zugangscode ändern'}
      </button>
    </form>
  )
}
