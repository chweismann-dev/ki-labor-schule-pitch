import { db } from '@/db/index'
import { contentItems } from '@/db/schema'
import { desc } from 'drizzle-orm'
import { ModuleGrid } from '@/components/content/ModuleGrid'
import { WissensdatenbankTable } from '@/components/content/WissensdatenbankTable'
import { BriefingHeroCard } from '@/components/content/BriefingHeroCard'
import Link from 'next/link'
import type { ContentItem } from '@/db/schema'
import { getDailyBriefing, todayKey } from '@/lib/briefing'

function stripMarkdown(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .trim()
}

export default async function HomePage() {
  const allItems = await db
    .select()
    .from(contentItems)
    .orderBy(desc(contentItems.createdAt))
    .limit(500)

  const rawBriefing = await getDailyBriefing(todayKey())
  const briefingText = rawBriefing != null ? stripMarkdown(rawBriefing.text) : null
  const briefingSources = rawBriefing?.sources ?? []

  const itemsByModule = allItems.reduce<Record<string, ContentItem[]>>((acc, item) => {
    acc[item.modul] = [...(acc[item.modul] ?? []), item]
    return acc
  }, {})

  return (
    <>

      {/* ── HERO ──────────────────────────────────────────────────── */}
      <section
        className="grid items-center gap-12"
        style={{ background: '#2A2623', padding: '56px 64px', gridTemplateColumns: '60% 1fr' }}
      >
        {/* Left */}
        <div>
          <p style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '.12em', color: 'rgba(255,252,0,0.7)', textTransform: 'uppercase', marginBottom: '18px' }}>
            Wissenschaftsplattform · KI in Bildung · Baden-Württemberg
          </p>
          <h1 style={{ fontSize: '48px', fontWeight: 900, color: '#fff', lineHeight: 1.05, marginBottom: '10px', letterSpacing: '-.02em' }}>
            Fundiert.<br />Informiert.<br />Vernetzt.
          </h1>
          <p style={{ fontSize: '30px', fontWeight: 400, color: 'rgba(255,255,255,0.85)', fontStyle: 'italic', marginBottom: '32px', lineHeight: 1.2 }}>
            Für Fortbildner und Forscher in BaWü.
          </p>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '32px' }}>
            {[
              `${allItems.length} kuratierte Quellen`,
              '8 Fortbildungsmodule',
              'KI-gestützte Recherche',
            ].map((label) => (
              <span key={label} style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '20px', padding: '6px 14px', fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.9)', letterSpacing: '.04em' }}>
                {label}
              </span>
            ))}
          </div>
          <Link
            href="/labor"
            style={{ display: 'inline-block', background: '#FFFC00', color: '#2A2623', borderRadius: '2px', padding: '10px 22px', fontSize: '14px', fontWeight: 700, letterSpacing: '.02em', textDecoration: 'none' }}
          >
            KI-Labor starten
          </Link>
        </div>

        {/* Right — LAbbI Card */}
        <BriefingHeroCard briefingText={briefingText} sources={briefingSources} itemCount={allItems.length} />
      </section>

      {/* ── MODULE SECTION ─────────────────────────────────────────── */}
      <section style={{ padding: '56px 64px' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: '32px' }}>
          <h2 style={{ fontSize: '28px', fontWeight: 900, color: '#2A2623', letterSpacing: '-.02em' }}>
            8 Fortbildungsmodule
          </h2>
          <Link
            href="#wissensdatenbank"
            style={{ fontSize: '13px', fontWeight: 600, color: '#2A2623', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px', borderBottom: '1px solid #BBB6B5', paddingBottom: '1px' }}
          >
            Alle Materialien →
          </Link>
        </div>
        <ModuleGrid itemsByModule={itemsByModule} />
      </section>

      {/* ── DIVIDER ────────────────────────────────────────────────── */}
      <hr style={{ border: 'none', borderTop: '2px solid #2A2623', margin: '0 64px' }} />

      {/* ── WISSENSDATENBANK ───────────────────────────────────────── */}
      <section id="wissensdatenbank" style={{ padding: '48px 64px' }}>
        <div style={{ marginBottom: '24px' }}>
          <div style={{ fontSize: '26px', fontWeight: 900, color: '#2A2623', letterSpacing: '-.02em' }}>
            Wissenschaftliche Datenbank
          </div>
          <div style={{ fontSize: '12px', color: '#6D6766', marginTop: '4px', textTransform: 'uppercase', letterSpacing: '.08em' }}>
            {allItems.length} Materialien · gefiltert und bewertet
          </div>
        </div>
        <WissensdatenbankTable items={allItems} />
      </section>

      {/* ── CTA BLOCK ──────────────────────────────────────────────── */}
      <div style={{ margin: '0 64px 56px', display: 'flex', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 4px 32px rgba(42,38,35,.12)' }}>
        {/* Left */}
        <div style={{ flex: '0 0 65%', background: '#2A2623', padding: '44px 48px' }}>
          <div style={{ fontSize: '10px', fontWeight: 800, letterSpacing: '.15em', color: '#FFFC00', textTransform: 'uppercase', marginBottom: '12px' }}>
            KI-Labor
          </div>
          <div style={{ fontSize: '26px', fontWeight: 900, color: '#fff', lineHeight: 1.15, marginBottom: '14px', letterSpacing: '-.02em' }}>
            Ihre wissenschaftliche<br />Recherche – in 3 Schritten
          </div>
          <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.7)', lineHeight: 1.6 }}>
            LAbbI begleitet Sie durch eine strukturierte Literaturrecherche:
            von der Themendefinition über die KI-gestützte Quellensuche
            bis zum fertigen Dokument — in Minuten, nicht Stunden.
          </div>
        </div>
        {/* Right */}
        <Link
          href="/labor"
          style={{ flex: '0 0 35%', background: '#FFFC00', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px', textDecoration: 'none', transition: 'opacity .15s' }}
        >
          <div style={{ fontSize: '72px', fontWeight: 900, color: '#2A2623', lineHeight: 1 }}>→</div>
          <div style={{ fontSize: '14px', fontWeight: 800, color: '#2A2623', textTransform: 'uppercase', letterSpacing: '.08em' }}>
            KI-Labor öffnen
          </div>
        </Link>
      </div>

      <style>{`
        @keyframes pulse-green {
          0%   { box-shadow: 0 0 0 0 rgba(34,197,94,.4); }
          70%  { box-shadow: 0 0 0 6px rgba(34,197,94,0); }
          100% { box-shadow: 0 0 0 0 rgba(34,197,94,0); }
        }
        @keyframes pulse-yellow {
          0%   { box-shadow: 0 0 0 0 rgba(255,252,0,.4); }
          70%  { box-shadow: 0 0 0 6px rgba(255,252,0,0); }
          100% { box-shadow: 0 0 0 0 rgba(255,252,0,0); }
        }
      `}</style>
    </>
  )
}
