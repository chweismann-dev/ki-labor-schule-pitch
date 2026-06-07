import { redirect } from 'next/navigation'
import { eq } from 'drizzle-orm'
import { db } from '@/db/index'
import { adminUsers } from '@/db/schema'
import { getCurrentAdminId } from '@/actions/auth'
import { AdminNav } from '@/components/admin/AdminNav'
import { AdminSidebar } from '@/components/admin/AdminSidebar'

export const metadata = { title: 'Admin | KI-Labor Schule' }

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const adminId = await getCurrentAdminId()
  if (!adminId) redirect('/admin/login')

  const [admin] = await db
    .select({ id: adminUsers.id, name: adminUsers.name, email: adminUsers.email })
    .from(adminUsers)
    .where(eq(adminUsers.id, adminId))
    .limit(1)

  if (!admin) redirect('/admin/login')

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: '#F4F3F3' }}>
      <header style={{
        height: '52px', background: '#2A2623', display: 'flex',
        alignItems: 'center', justifyContent: 'space-between',
        padding: '0 24px', flexShrink: 0, zIndex: 10,
        position: 'sticky', top: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFFC00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18"/>
          </svg>
          <span style={{ color: '#FFFC00', fontWeight: 700, fontSize: '15px', letterSpacing: '.02em' }}>
            KI-Labor Admin
          </span>
        </div>
        <AdminNav adminId={admin.id} adminName={admin.name} adminEmail={admin.email} />
      </header>

      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        <AdminSidebar />
        <main style={{ flex: 1, padding: '32px', overflowY: 'auto' }}>
          {children}
        </main>
      </div>
    </div>
  )
}
