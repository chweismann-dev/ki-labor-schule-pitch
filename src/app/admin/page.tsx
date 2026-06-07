import { count } from 'drizzle-orm'
import { db } from '@/db/index'
import { contentItems, adminUsers } from '@/db/schema'

export const metadata = { title: 'Dashboard | KI-Labor Admin' }

export default async function AdminDashboardPage() {
  const [[{ total }], [{ admins }], byModul, byForm] = await Promise.all([
    db.select({ total: count() }).from(contentItems),
    db.select({ admins: count() }).from(adminUsers),
    db
      .select({ modul: contentItems.modul, n: count() })
      .from(contentItems)
      .groupBy(contentItems.modul)
      .orderBy(contentItems.modul),
    db
      .select({ form: contentItems.materialform, n: count() })
      .from(contentItems)
      .groupBy(contentItems.materialform),
  ])

  const maxModulCount = Math.max(...byModul.map((r) => Number(r.n)), 1)

  const MODULE_COLORS: Record<string, string> = {
    M1: '#309AAF', M2: '#68108C', M3: '#DD6F06', M4: '#FD4D4D',
    M5: '#609D0F', M6: '#C761EC', M7: '#508CF1', M8: '#094954',
  }
  const FORM_COLORS: Record<string, string> = {
    PDF: '#309AAF', Link: '#DD6F06', Video: '#508CF1', Podcast: '#C761EC',
  }

  return (
    <div>
      <h1 style={{ fontSize: '22px', fontWeight: 700, color: '#2A2623', margin: '0 0 24px' }}>
        Dashboard
      </h1>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '16px', marginBottom: '32px' }}>
        <StatCard label="Inhalte gesamt" value={String(total)} color="#2A2623" />
        <StatCard label="Admin-Nutzer" value={String(admins)} color="#309AAF" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* By Module */}
        <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #E4E0E0', padding: '20px' }}>
          <h2 style={{ fontSize: '13px', fontWeight: 700, color: '#47403C', textTransform: 'uppercase', letterSpacing: '.08em', margin: '0 0 16px' }}>
            Einträge nach Modul
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {byModul.map((row) => (
              <div key={row.modul} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{
                  width: '28px', fontSize: '11px', fontWeight: 700,
                  color: MODULE_COLORS[row.modul] ?? '#47403C', flexShrink: 0,
                }}>{row.modul}</span>
                <div style={{ flex: 1, background: '#F4F3F3', borderRadius: '4px', overflow: 'hidden', height: '8px' }}>
                  <div style={{
                    height: '8px', borderRadius: '4px',
                    background: MODULE_COLORS[row.modul] ?? '#47403C',
                    width: `${Math.round((Number(row.n) / maxModulCount) * 100)}%`,
                    transition: 'width 0.4s',
                  }} />
                </div>
                <span style={{ fontSize: '12px', color: '#6D6766', width: '28px', textAlign: 'right', flexShrink: 0 }}>
                  {row.n}
                </span>
              </div>
            ))}
            {byModul.length === 0 && (
              <p style={{ fontSize: '13px', color: '#918C8C', margin: 0 }}>Keine Einträge vorhanden.</p>
            )}
          </div>
        </div>

        {/* By Form */}
        <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #E4E0E0', padding: '20px' }}>
          <h2 style={{ fontSize: '13px', fontWeight: 700, color: '#47403C', textTransform: 'uppercase', letterSpacing: '.08em', margin: '0 0 16px' }}>
            Einträge nach Typ
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {byForm.map((row) => (
              <div key={row.form} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{
                  fontSize: '12px', fontWeight: 700, padding: '2px 8px', borderRadius: '10px',
                  background: `${FORM_COLORS[row.form] ?? '#47403C'}20`,
                  color: FORM_COLORS[row.form] ?? '#47403C',
                }}>
                  {row.form}
                </span>
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#2A2623' }}>{row.n}</span>
              </div>
            ))}
            {byForm.length === 0 && (
              <p style={{ fontSize: '13px', color: '#918C8C', margin: 0 }}>Keine Einträge vorhanden.</p>
            )}
          </div>
        </div>
      </div>

      <div style={{ marginTop: '24px', padding: '16px 20px', background: '#fff', borderRadius: '12px', border: '1px solid #E4E0E0' }}>
        <div style={{ display: 'flex', gap: '12px' }}>
          <a
            href="/admin/content/new"
            style={{
              padding: '9px 18px', borderRadius: '8px',
              background: '#FFFC00', color: '#2A2623',
              fontWeight: 700, fontSize: '13px', textDecoration: 'none',
            }}
          >
            + Neuer Inhalt
          </a>
          <a
            href="/admin/content"
            style={{
              padding: '9px 18px', borderRadius: '8px',
              border: '1px solid #E4E0E0', background: '#F4F3F3',
              color: '#47403C', fontWeight: 600, fontSize: '13px', textDecoration: 'none',
            }}
          >
            Alle Inhalte
          </a>
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div style={{
      background: '#fff', borderRadius: '12px', border: '1px solid #E4E0E0',
      padding: '20px', borderTop: `3px solid ${color}`,
    }}>
      <div style={{ fontSize: '28px', fontWeight: 800, color, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: '12px', color: '#6D6766', marginTop: '6px', fontWeight: 500 }}>{label}</div>
    </div>
  )
}
