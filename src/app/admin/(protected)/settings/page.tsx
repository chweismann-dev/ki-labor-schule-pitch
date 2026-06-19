import { GatePasswordClient } from '@/components/admin/GatePasswordClient'

export const metadata = { title: 'Einstellungen · Admin | KI-Labor Schule' }

export default function SettingsPage() {
  return (
    <div style={{ maxWidth: '560px' }}>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '22px', fontWeight: 800, color: '#2A2623', margin: '0 0 6px' }}>
          Einstellungen
        </h1>
        <p style={{ fontSize: '13px', color: '#6D6766', margin: 0 }}>
          Systemweite Konfiguration der KI-Labor-Schule-App.
        </p>
      </div>

      <div style={{ background: '#fff', border: '1px solid #E4E0E0', borderRadius: '12px', overflow: 'hidden' }}>
        <div style={{ background: '#2A2623', padding: '12px 20px' }}>
          <p style={{ color: '#fff', fontWeight: 700, fontSize: '13px', margin: 0 }}>Site-Gate-Zugangscode</p>
        </div>
        <div style={{ padding: '20px' }}>
          <p style={{ fontSize: '13px', color: '#6D6766', margin: '0 0 16px', lineHeight: 1.6 }}>
            Ändert den Zugangscode, den Besucher auf der Startseite eingeben müssen.
            Der neue Code ist sofort aktiv. Der bisherige Env-Var-Code wird damit überschrieben.
          </p>
          <GatePasswordClient />
        </div>
      </div>
    </div>
  )
}
