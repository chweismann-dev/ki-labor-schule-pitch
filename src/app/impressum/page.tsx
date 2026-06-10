import Link from 'next/link'

export const metadata = {
  title: 'Impressum | KI-Labor Schule',
}

export default function ImpressumPage() {
  return (
    <div style={{ maxWidth: '720px', margin: '0 auto', padding: '64px 48px' }}>
      <p style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '.12em', textTransform: 'uppercase', color: '#918C8C', marginBottom: '8px' }}>
        Rechtliches
      </p>
      <h1 style={{ fontSize: '32px', fontWeight: 900, color: '#2A2623', margin: '0 0 40px' }}>Impressum</h1>

      <section style={{ marginBottom: '36px' }}>
        <h2 style={{ fontSize: '13px', fontWeight: 700, color: '#47403C', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: '12px' }}>
          Angaben gemäß § 5 TMG
        </h2>
        <p style={{ fontSize: '15px', color: '#2A2623', lineHeight: 1.8, margin: 0 }}>
          Christian Weismann<br />
          Keltenweg 3<br />
          79664 Wehr
        </p>
      </section>

      <section style={{ marginBottom: '36px' }}>
        <h2 style={{ fontSize: '13px', fontWeight: 700, color: '#47403C', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: '12px' }}>
          Kontakt
        </h2>
        <p style={{ fontSize: '15px', color: '#2A2623', lineHeight: 1.8, margin: 0 }}>
          E-Mail:{' '}
          <a href="mailto:christian.weismann@zsl-rsfr.de" style={{ color: '#2A2623', fontWeight: 600 }}>
            christian.weismann@zsl-rsfr.de
          </a>
        </p>
      </section>

      <section style={{ marginBottom: '36px' }}>
        <h2 style={{ fontSize: '13px', fontWeight: 700, color: '#47403C', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: '12px' }}>
          Verantwortlich für den Inhalt (§ 18 Abs. 2 MStV)
        </h2>
        <p style={{ fontSize: '15px', color: '#2A2623', lineHeight: 1.8, margin: 0 }}>
          Christian Weismann<br />
          Keltenweg 3, 79664 Wehr
        </p>
      </section>

      <section style={{ marginBottom: '36px' }}>
        <h2 style={{ fontSize: '13px', fontWeight: 700, color: '#47403C', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: '12px' }}>
          Technischer Betrieb
        </h2>
        <p style={{ fontSize: '14px', color: '#6D6766', lineHeight: 1.8, margin: 0 }}>
          Diese Plattform wird auf Servern der Hetzner Online GmbH betrieben.<br />
          Hetzner Online GmbH, Industriestr. 25, 91710 Gunzenhausen, Deutschland
        </p>
      </section>

      <section style={{ marginBottom: '36px' }}>
        <h2 style={{ fontSize: '13px', fontWeight: 700, color: '#47403C', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: '12px' }}>
          Haftungsausschluss
        </h2>
        <p style={{ fontSize: '14px', color: '#6D6766', lineHeight: 1.8, margin: 0 }}>
          <strong style={{ color: '#2A2623' }}>Haftung für Inhalte:</strong> Die Inhalte dieser Seiten wurden mit größter Sorgfalt erstellt.
          Für die Richtigkeit, Vollständigkeit und Aktualität der Inhalte können wir jedoch keine Gewähr übernehmen.
          Als Diensteanbieter sind wir gemäß § 7 Abs. 1 TMG für eigene Inhalte auf diesen Seiten nach den
          allgemeinen Gesetzen verantwortlich. Nach §§ 8 bis 10 TMG sind wir als Diensteanbieter jedoch nicht
          verpflichtet, übermittelte oder gespeicherte fremde Informationen zu überwachen.
        </p>
        <p style={{ fontSize: '14px', color: '#6D6766', lineHeight: 1.8, margin: '12px 0 0' }}>
          <strong style={{ color: '#2A2623' }}>KI-generierte Inhalte:</strong> Teile dieser Plattform nutzen die Google Gemini API zur
          Erzeugung von Texten. KI-generierte Inhalte werden entsprechend gekennzeichnet.
          Sie ersetzen keine fachliche Beratung oder rechtlich verbindliche Aussagen.
        </p>
        <p style={{ fontSize: '14px', color: '#6D6766', lineHeight: 1.8, margin: '12px 0 0' }}>
          <strong style={{ color: '#2A2623' }}>Haftung für Links:</strong> Unser Angebot enthält Links zu externen Webseiten Dritter, auf
          deren Inhalte wir keinen Einfluss haben. Für die Inhalte der verlinkten Seiten ist stets der
          jeweilige Anbieter oder Betreiber der Seiten verantwortlich.
        </p>
      </section>

      <section style={{ marginBottom: '36px' }}>
        <h2 style={{ fontSize: '13px', fontWeight: 700, color: '#47403C', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: '12px' }}>
          Urheberrecht
        </h2>
        <p style={{ fontSize: '14px', color: '#6D6766', lineHeight: 1.8, margin: 0 }}>
          Die durch die Seitenbetreiber erstellten Inhalte und Werke auf diesen Seiten unterliegen dem deutschen
          Urheberrecht. Beiträge Dritter sind als solche gekennzeichnet. Die Vervielfältigung, Bearbeitung,
          Verbreitung und jede Art der Verwertung außerhalb der Grenzen des Urheberrechtes bedürfen der
          schriftlichen Zustimmung des jeweiligen Autors bzw. Erstellers.
        </p>
      </section>

      <div style={{ borderTop: '1px solid #E4E0E0', paddingTop: '24px', display: 'flex', gap: '20px' }}>
        <Link href="/" style={{ fontSize: '13px', color: '#6D6766', textDecoration: 'none', fontWeight: 600 }}>← Zurück zur Startseite</Link>
        <Link href="/datenschutz" style={{ fontSize: '13px', color: '#6D6766', textDecoration: 'none', fontWeight: 600 }}>Datenschutzerklärung</Link>
      </div>
    </div>
  )
}
