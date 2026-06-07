import { AdminLoginForm } from '@/components/admin/AdminLoginForm'

export const metadata = { title: 'Admin-Anmeldung | KI-Labor Schule' }

export default function AdminLoginPage() {
  return (
    <div style={{
      minHeight: '100vh', background: '#F4F3F3',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '24px',
    }}>
      <div style={{
        width: '100%', maxWidth: '400px',
        background: '#fff', borderRadius: '16px',
        boxShadow: '0 4px 40px rgba(42,38,35,0.12)',
        overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{
          background: '#2A2623', padding: '28px 32px 24px',
          display: 'flex', flexDirection: 'column', gap: '6px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FFFC00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18"/>
            </svg>
            <span style={{ color: '#fff', fontWeight: 700, fontSize: '16px' }}>KI-Labor Schule</span>
          </div>
          <h1 style={{ color: '#FFFC00', fontSize: '20px', fontWeight: 700, margin: 0 }}>
            Admin-Bereich
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px', margin: 0 }}>
            Bitte melde dich an, um fortzufahren.
          </p>
        </div>

        {/* Form */}
        <div style={{ padding: '28px 32px 32px' }}>
          <AdminLoginForm />
        </div>
      </div>
    </div>
  )
}
