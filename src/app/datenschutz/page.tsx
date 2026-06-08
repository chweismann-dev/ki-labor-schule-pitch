import Link from 'next/link'

export const metadata = {
  title: 'Datenschutzerklärung | KI-Labor Schule',
}

export default function DatenschutzPage() {
  return (
    <div style={{ maxWidth: '720px', margin: '0 auto', padding: '64px 48px' }}>
      <p style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '.12em', textTransform: 'uppercase', color: '#918C8C', marginBottom: '8px' }}>
        Rechtliches
      </p>
      <h1 style={{ fontSize: '32px', fontWeight: 900, color: '#2A2623', margin: '0 0 12px' }}>Datenschutzerklärung</h1>
      <p style={{ fontSize: '13px', color: '#918C8C', marginBottom: '40px' }}>Stand: Juni 2026</p>

      <section style={{ marginBottom: '36px' }}>
        <h2 style={{ fontSize: '13px', fontWeight: 700, color: '#47403C', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: '12px' }}>
          1. Verantwortlicher
        </h2>
        <p style={{ fontSize: '14px', color: '#6D6766', lineHeight: 1.8, margin: 0 }}>
          Verantwortlicher im Sinne der Datenschutz-Grundverordnung (DSGVO) ist:<br />
          <span style={{ color: '#2A2623', fontWeight: 600 }}>Christian Weismann</span><br />
          Keltenweg 3, 79664 Wehr<br />
          E-Mail: <a href="mailto:ki-labor-schule@zsl.de" style={{ color: '#2A2623' }}>ki-labor-schule@zsl.de</a>
        </p>
      </section>

      <section style={{ marginBottom: '36px' }}>
        <h2 style={{ fontSize: '13px', fontWeight: 700, color: '#47403C', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: '12px' }}>
          2. Grundsätze der Datenverarbeitung
        </h2>
        <p style={{ fontSize: '14px', color: '#6D6766', lineHeight: 1.8, margin: 0 }}>
          Wir nehmen den Schutz Ihrer persönlichen Daten sehr ernst. Diese Plattform wurde nach dem Prinzip
          <em> Datensparsamkeit</em> entwickelt: Es werden keine personenbezogenen Daten ohne Rechtsgrundlage
          erhoben oder gespeichert. Alle Funktionen sind ohne Registrierung oder Anmeldung zugänglich.
        </p>
      </section>

      <section style={{ marginBottom: '36px' }}>
        <h2 style={{ fontSize: '13px', fontWeight: 700, color: '#47403C', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: '12px' }}>
          3. Erhobene Daten und Zweck
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ background: '#F4F3F3', borderRadius: '10px', padding: '16px 18px' }}>
            <p style={{ fontWeight: 700, fontSize: '13px', color: '#2A2623', margin: '0 0 6px' }}>Server-Logs</p>
            <p style={{ fontSize: '13px', color: '#6D6766', lineHeight: 1.7, margin: 0 }}>
              Beim Aufruf der Website werden technisch notwendige Logdaten erfasst
              (Zeitstempel, aufgerufene URL, HTTP-Statuscode, übertragene Datenmenge, Referrer, Browser-Typ).
              Die <strong>Anwendungslogs enthalten keine IP-Adressen und keine persistente Nutzer-ID</strong>.
              Auf Ebene des Webservers (nginx) können IP-Adressen in Server-Zugriffsprotokollen
              erscheinen; diese werden nach spätestens 7 Tagen automatisch gelöscht.
              Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an Betrieb und Sicherheit).
            </p>
          </div>
          <div style={{ background: '#F4F3F3', borderRadius: '10px', padding: '16px 18px' }}>
            <p style={{ fontWeight: 700, fontSize: '13px', color: '#2A2623', margin: '0 0 6px' }}>Forschungssitzungen (KI-Labor)</p>
            <p style={{ fontSize: '13px', color: '#6D6766', lineHeight: 1.7, margin: 0 }}>
              Wenn Sie eine Recherche-Sitzung starten, werden das gewählte Thema und die Modulauswahl
              in der Datenbank gespeichert. Es werden <strong>keine IP-Adressen und keine Nutzer-IDs</strong> mit
              Sitzungsdaten verknüpft. Die Speicherung erfolgt anonym und dient der Verbesserung
              der Plattform. Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse
              an Qualitätssicherung und Weiterentwicklung).
            </p>
          </div>
          <div style={{ background: '#F4F3F3', borderRadius: '10px', padding: '16px 18px' }}>
            <p style={{ fontWeight: 700, fontSize: '13px', color: '#2A2623', margin: '0 0 6px' }}>LAbbI-Gespräche (KI-Assistent)</p>
            <p style={{ fontSize: '13px', color: '#6D6766', lineHeight: 1.7, margin: 0 }}>
              Eingaben im Chat mit der KI-Assistentin LAbbI werden an die Google Gemini API übertragen
              (Auftragsverarbeitungsvertrag gemäß Art. 28 DSGVO abgeschlossen). Übermitteln Sie
              <strong> keine personenbezogenen Daten</strong> (Namen, E-Mail-Adressen, Schülerdaten)
              im Chat. Gespräche werden <strong>nicht dauerhaft gespeichert</strong>.
            </p>
          </div>
        </div>
      </section>

      <section style={{ marginBottom: '36px' }}>
        <h2 style={{ fontSize: '13px', fontWeight: 700, color: '#47403C', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: '12px' }}>
          4. Cookies
        </h2>
        <p style={{ fontSize: '14px', color: '#6D6766', lineHeight: 1.8, margin: 0 }}>
          Diese Website verwendet ausschließlich technisch notwendige Cookies (Session-Cookies des
          Next.js-Frameworks). Tracking-Cookies, Analyse-Tools oder Werbe-Cookies werden nicht eingesetzt.
          Eine Cookie-Einwilligung ist daher nicht erforderlich (Art. 25 Abs. 2 TTDSG).
        </p>
      </section>

      <section style={{ marginBottom: '36px' }}>
        <h2 style={{ fontSize: '13px', fontWeight: 700, color: '#47403C', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: '12px' }}>
          5. Drittanbieter — Google Gemini API
        </h2>
        <p style={{ fontSize: '14px', color: '#6D6766', lineHeight: 1.8, margin: 0 }}>
          Für die KI-Assistentin LAbbI nutzen wir die Google Gemini API der Google LLC, 1600 Amphitheatre
          Parkway, Mountain View, CA 94043, USA. Die Verarbeitung erfolgt auf Grundlage eines
          Standardvertrags (SCCs) gemäß Art. 46 Abs. 2 lit. c DSGVO. Datenschutzinformationen von
          Google:{' '}
          <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" style={{ color: '#2A2623' }}>
            policies.google.com/privacy
          </a>
        </p>
      </section>

      <section style={{ marginBottom: '36px' }}>
        <h2 style={{ fontSize: '13px', fontWeight: 700, color: '#47403C', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: '12px' }}>
          6. Hosting
        </h2>
        <p style={{ fontSize: '14px', color: '#6D6766', lineHeight: 1.8, margin: 0 }}>
          Diese Website wird bei der Hetzner Online GmbH (Industriestr. 25, 91710 Gunzenhausen) gehostet.
          Die Server befinden sich in der Europäischen Union. Es besteht ein
          Auftragsverarbeitungsvertrag gemäß Art. 28 DSGVO.
        </p>
      </section>

      <section style={{ marginBottom: '36px' }}>
        <h2 style={{ fontSize: '13px', fontWeight: 700, color: '#47403C', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: '12px' }}>
          7. Ihre Rechte
        </h2>
        <p style={{ fontSize: '14px', color: '#6D6766', lineHeight: 1.8, margin: 0 }}>
          Sie haben gegenüber dem Verantwortlichen folgende Rechte hinsichtlich Ihrer personenbezogenen Daten:
        </p>
        <ul style={{ fontSize: '14px', color: '#6D6766', lineHeight: 1.8, paddingLeft: '20px', margin: '8px 0 0' }}>
          <li>Recht auf Auskunft (Art. 15 DSGVO)</li>
          <li>Recht auf Berichtigung (Art. 16 DSGVO)</li>
          <li>Recht auf Löschung (Art. 17 DSGVO)</li>
          <li>Recht auf Einschränkung der Verarbeitung (Art. 18 DSGVO)</li>
          <li>Recht auf Datenübertragbarkeit (Art. 20 DSGVO)</li>
          <li>Widerspruchsrecht (Art. 21 DSGVO)</li>
        </ul>
        <p style={{ fontSize: '14px', color: '#6D6766', lineHeight: 1.8, margin: '12px 0 0' }}>
          Zur Ausübung Ihrer Rechte wenden Sie sich an:{' '}
          <a href="mailto:ki-labor-schule@zsl.de" style={{ color: '#2A2623' }}>ki-labor-schule@zsl.de</a>
        </p>
        <p style={{ fontSize: '14px', color: '#6D6766', lineHeight: 1.8, margin: '12px 0 0' }}>
          Außerdem haben Sie das Recht, sich bei der zuständigen Datenschutzaufsichtsbehörde zu beschweren.
          In Baden-Württemberg ist das der{' '}
          <a href="https://www.baden-wuerttemberg.datenschutz.de" target="_blank" rel="noopener noreferrer" style={{ color: '#2A2623' }}>
            Landesbeauftragte für den Datenschutz und die Informationsfreiheit Baden-Württemberg (LfDI)
          </a>.
        </p>
      </section>

      <div style={{ borderTop: '1px solid #E4E0E0', paddingTop: '24px', display: 'flex', gap: '20px' }}>
        <Link href="/" style={{ fontSize: '13px', color: '#6D6766', textDecoration: 'none', fontWeight: 600 }}>← Zurück zur Startseite</Link>
        <Link href="/impressum" style={{ fontSize: '13px', color: '#6D6766', textDecoration: 'none', fontWeight: 600 }}>Impressum</Link>
      </div>
    </div>
  )
}
