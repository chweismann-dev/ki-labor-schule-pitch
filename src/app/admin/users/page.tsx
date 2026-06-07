import { getCurrentAdminId } from '@/actions/auth'
import { listAdminUsers } from '@/actions/adminUsers'
import { AdminUsersClient } from '@/components/admin/AdminUsersClient'

export const metadata = { title: 'Admins | KI-Labor Admin' }

export default async function AdminUsersPage() {
  const [currentAdminId, result] = await Promise.all([
    getCurrentAdminId(),
    listAdminUsers(),
  ])

  if (result.error) {
    return <p style={{ color: '#c0392b', fontSize: '14px' }}>Fehler: {result.error.message}</p>
  }

  return (
    <div style={{ maxWidth: '760px' }}>
      <h1 style={{ fontSize: '22px', fontWeight: 700, color: '#2A2623', margin: '0 0 24px' }}>
        Admin-Nutzer
      </h1>
      <AdminUsersClient users={result.data} currentAdminId={currentAdminId ?? ''} />
    </div>
  )
}
