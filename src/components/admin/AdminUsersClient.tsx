'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { createAdminUser, deleteAdminUser, updateAdminSelf } from '@/actions/adminUsers'
import type { AdminUserRow } from '@/actions/adminUsers'

interface Props {
  users: AdminUserRow[]
  currentAdminId: string
}

const FIELD = {
  padding: '9px 14px', borderRadius: '8px',
  border: '1px solid #E4E0E0', fontSize: '13px',
  color: '#2A2623', background: '#fff', outline: 'none',
  width: '100%', boxSizing: 'border-box' as const,
}

export function AdminUsersClient({ users: initialUsers, currentAdminId }: Props) {
  const [showForm, setShowForm] = useState(false)
  const [createError, setCreateError] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editName, setEditName] = useState('')
  const [editEmail, setEditEmail] = useState('')
  const [editCurrentPw, setEditCurrentPw] = useState('')
  const [editNewPw, setEditNewPw] = useState('')
  const [editError, setEditError] = useState<string | null>(null)
  const [editSuccess, setEditSuccess] = useState(false)
  const [isCreating, startCreateTransition] = useTransition()
  const [isPendingDelete, startDeleteTransition] = useTransition()
  const [isPendingEdit, startEditTransition] = useTransition()
  const router = useRouter()

  function openEditModal() {
    const me = initialUsers.find((u) => u.id === currentAdminId)
    setEditName(me?.name ?? '')
    setEditEmail(me?.email ?? '')
    setEditCurrentPw('')
    setEditNewPw('')
    setEditError(null)
    setEditSuccess(false)
    setShowEditModal(true)
  }

  function handleEdit(e: React.FormEvent) {
    e.preventDefault()
    setEditError(null)
    setEditSuccess(false)
    startEditTransition(async () => {
      const input: Parameters<typeof updateAdminSelf>[0] = {}
      const me = initialUsers.find((u) => u.id === currentAdminId)
      if (editName && editName !== me?.name) input.name = editName
      if (editEmail && editEmail !== me?.email) input.email = editEmail
      if (editNewPw) {
        input.currentPassword = editCurrentPw
        input.newPassword = editNewPw
      }
      const result = await updateAdminSelf(input)
      if (result.error) {
        setEditError(result.error.message)
      } else {
        setEditSuccess(true)
        router.refresh()
      }
    })
  }

  function handleCreate(formData: FormData) {
    setCreateError(null)
    startCreateTransition(async () => {
      const result = await createAdminUser(null, formData)
      if (result.error) {
        setCreateError(result.error.message)
      } else {
        setShowForm(false)
        router.refresh()
      }
    })
  }

  function handleDelete() {
    if (!deleteId) return
    setDeleteError(null)
    startDeleteTransition(async () => {
      const result = await deleteAdminUser(deleteId)
      if (result.error) {
        setDeleteError(result.error.message)
      } else {
        setDeleteId(null)
        router.refresh()
      }
    })
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* User list */}
      <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #E4E0E0', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#2A2623' }}>
              {['Name', 'E-Mail', 'Erstellt', ''].map((h) => (
                <th key={h} style={{
                  padding: '11px 16px', textAlign: 'left',
                  fontSize: '11px', fontWeight: 700,
                  color: 'rgba(255,255,255,0.8)',
                  textTransform: 'uppercase', letterSpacing: '.08em', whiteSpace: 'nowrap',
                }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {initialUsers.map((user, idx) => (
              <tr key={user.id} style={{ borderBottom: '1px solid #E4E0E0', background: idx % 2 === 1 ? '#FAFAFA' : '#fff' }}>
                <td style={{ padding: '11px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{
                      width: '32px', height: '32px', borderRadius: '50%',
                      background: '#2A2623', color: '#FFFC00',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '13px', fontWeight: 700, flexShrink: 0,
                    }}>
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <span style={{ fontSize: '13px', fontWeight: 600, color: '#2A2623' }}>
                      {user.name}
                      {user.id === currentAdminId && (
                        <span style={{ marginLeft: '6px', fontSize: '11px', color: '#309AAF', fontWeight: 500 }}>(du)</span>
                      )}
                    </span>
                  </div>
                </td>
                <td style={{ padding: '11px 16px', fontSize: '13px', color: '#6D6766' }}>{user.email}</td>
                <td style={{ padding: '11px 16px', fontSize: '12px', color: '#918C8C' }}>
                  {new Date(user.createdAt).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                </td>
                <td style={{ padding: '11px 16px' }}>
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    {user.id === currentAdminId && (
                      <button
                        onClick={openEditModal}
                        style={{
                          padding: '5px 10px', borderRadius: '6px',
                          border: '1px solid #E4E0E0', background: '#F4F3F3',
                          color: '#2A2623', fontSize: '12px', cursor: 'pointer', fontWeight: 500,
                        }}
                      >
                        Bearbeiten
                      </button>
                    )}
                    {user.id !== currentAdminId && initialUsers.length > 1 && (
                      <button
                        onClick={() => { setDeleteId(user.id); setDeleteError(null) }}
                        style={{
                          padding: '5px 10px', borderRadius: '6px',
                          border: '1px solid rgba(253,77,77,0.3)',
                          background: 'rgba(253,77,77,0.06)',
                          color: '#c0392b', fontSize: '12px', cursor: 'pointer', fontWeight: 500,
                        }}
                      >
                        Löschen
                      </button>
                    )}
                    {user.id !== currentAdminId && initialUsers.length <= 1 && (
                      <span style={{ fontSize: '11px', color: '#BBB6B5' }}>Letzter Admin</span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add user */}
      {!showForm ? (
        <button
          onClick={() => setShowForm(true)}
          style={{
            alignSelf: 'flex-start', padding: '9px 18px', borderRadius: '8px',
            background: '#FFFC00', color: '#2A2623',
            fontWeight: 700, fontSize: '13px', border: 'none', cursor: 'pointer',
          }}
        >
          + Admin hinzufügen
        </button>
      ) : (
        <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #E4E0E0', padding: '24px' }}>
          <h2 style={{ fontSize: '15px', fontWeight: 700, color: '#2A2623', margin: '0 0 20px' }}>
            Neuen Admin anlegen
          </h2>
          <form action={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {createError && (
              <div style={{
                padding: '10px 14px', borderRadius: '8px',
                background: 'rgba(253,77,77,0.08)', border: '1px solid rgba(253,77,77,0.25)',
                color: '#c0392b', fontSize: '13px',
              }}>
                {createError}
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label htmlFor="name" style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#47403C', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '.06em' }}>
                  Name
                </label>
                <input id="name" name="name" type="text" required placeholder="Max Mustermann" style={FIELD} />
              </div>
              <div>
                <label htmlFor="email" style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#47403C', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '.06em' }}>
                  E-Mail
                </label>
                <input id="email" name="email" type="email" required placeholder="max@example.com" style={FIELD} />
              </div>
            </div>
            <div>
              <label htmlFor="password" style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#47403C', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '.06em' }}>
                Passwort (mind. 8 Zeichen)
              </label>
              <input id="password" name="password" type="password" required minLength={8} placeholder="••••••••" style={FIELD} />
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="submit"
                disabled={isCreating}
                style={{
                  padding: '9px 20px', borderRadius: '8px',
                  background: isCreating ? '#918C8C' : '#2A2623',
                  color: '#FFFC00', fontWeight: 700, fontSize: '13px',
                  border: 'none', cursor: isCreating ? 'not-allowed' : 'pointer',
                }}
              >
                {isCreating ? 'Anlegen …' : 'Admin anlegen'}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                style={{
                  padding: '9px 16px', borderRadius: '8px',
                  border: '1px solid #E4E0E0', background: '#F4F3F3',
                  color: '#6D6766', fontSize: '13px', cursor: 'pointer', fontWeight: 500,
                }}
              >
                Abbrechen
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit own account modal */}
      {showEditModal && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}
          onClick={() => setShowEditModal(false)}
        >
          <div
            style={{ background: '#fff', borderRadius: '14px', padding: '28px 32px', maxWidth: '460px', width: '90%', boxShadow: '0 8px 40px rgba(0,0,0,0.18)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 style={{ fontSize: '17px', fontWeight: 700, color: '#2A2623', margin: '0 0 20px' }}>
              Eigener Account
            </h2>
            <form onSubmit={handleEdit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#47403C', marginBottom: '5px' }}>Name</label>
                <input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  style={FIELD}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#47403C', marginBottom: '5px' }}>E-Mail</label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  style={FIELD}
                />
              </div>
              <div style={{ borderTop: '1px solid #E4E0E0', paddingTop: '14px' }}>
                <p style={{ fontSize: '11px', color: '#918C8C', margin: '0 0 10px' }}>
                  Passwort ändern (optional — nur ausfüllen wenn gewünscht)
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#47403C', marginBottom: '5px' }}>Aktuelles Passwort</label>
                    <input
                      type="password"
                      value={editCurrentPw}
                      onChange={(e) => setEditCurrentPw(e.target.value)}
                      autoComplete="current-password"
                      style={FIELD}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#47403C', marginBottom: '5px' }}>Neues Passwort (mind. 8 Zeichen)</label>
                    <input
                      type="password"
                      value={editNewPw}
                      onChange={(e) => setEditNewPw(e.target.value)}
                      autoComplete="new-password"
                      style={FIELD}
                    />
                  </div>
                </div>
              </div>
              {editError && (
                <p style={{ fontSize: '13px', color: '#c0392b', margin: 0 }}>{editError}</p>
              )}
              {editSuccess && (
                <p style={{ fontSize: '13px', color: '#16a34a', margin: 0 }}>Änderungen gespeichert.</p>
              )}
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  style={{ padding: '9px 18px', borderRadius: '8px', border: '1px solid #E4E0E0', background: '#F4F3F3', color: '#47403C', fontSize: '13px', cursor: 'pointer', fontWeight: 500 }}
                >
                  Schließen
                </button>
                <button
                  type="submit"
                  disabled={isPendingEdit}
                  style={{ padding: '9px 20px', borderRadius: '8px', background: isPendingEdit ? '#918C8C' : '#2A2623', color: '#FFFC00', fontSize: '13px', border: 'none', cursor: isPendingEdit ? 'not-allowed' : 'pointer', fontWeight: 700 }}
                >
                  {isPendingEdit ? 'Speichert …' : 'Speichern'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {deleteId && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}
          onClick={() => setDeleteId(null)}
        >
          <div
            style={{ background: '#fff', borderRadius: '14px', padding: '28px 32px', maxWidth: '400px', width: '90%', boxShadow: '0 8px 40px rgba(0,0,0,0.18)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 style={{ fontSize: '17px', fontWeight: 700, color: '#2A2623', margin: '0 0 10px' }}>
              Admin löschen?
            </h2>
            <p style={{ fontSize: '14px', color: '#6D6766', margin: '0 0 20px', lineHeight: 1.5 }}>
              Der Admin-Account wird endgültig gelöscht. Diese Aktion kann nicht rückgängig gemacht werden.
            </p>
            {deleteError && (
              <p style={{ fontSize: '13px', color: '#c0392b', marginBottom: '16px' }}>{deleteError}</p>
            )}
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setDeleteId(null)}
                disabled={isPendingDelete}
                style={{ padding: '9px 18px', borderRadius: '8px', border: '1px solid #E4E0E0', background: '#F4F3F3', color: '#47403C', fontSize: '13px', cursor: 'pointer', fontWeight: 500 }}
              >
                Abbrechen
              </button>
              <button
                onClick={handleDelete}
                disabled={isPendingDelete}
                style={{ padding: '9px 18px', borderRadius: '8px', background: isPendingDelete ? '#918C8C' : '#c0392b', color: '#fff', fontSize: '13px', border: 'none', cursor: isPendingDelete ? 'not-allowed' : 'pointer', fontWeight: 700 }}
              >
                {isPendingDelete ? 'Löschen …' : 'Endgültig löschen'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
