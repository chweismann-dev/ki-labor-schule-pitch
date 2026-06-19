export const dynamic = 'force-dynamic'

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
        className="grid grid-cols-1 md:grid-cols-[60%_1fr] items-center gap-12 px-4 py-10 md:px-16 md:py-14"
        style={{ background: '#2A2623' }}
      >
        {/* Left */}
        <div>
          <p style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '.12em', color: 'rgba(255,252,0,0.7)', textTransform: 'uppercase', marginBottom: '18px' }}>
            Wissenschaftsplattform · KI in Bildung · Baden-Württemberg
          </p>
          <h1 style={{ fontSize: 'clamp(28px, 5vw, 48px)', fontWeight: 900, color: '#fff', lineHeight: 1.05, marginBottom: '10px', letterSpacing: '-.02em' }}>
            Fundiert.<br />Informiert.<br />Vernetzt.
          </h1>
          <p style={{ fontSize: 'clamp(14px, 4.5vw, 30px)', fontWeight: 400, color: 'rgba(255,255,255,0.85)', fontStyle: 'italic', marginBottom: '32px', lineHeight: 1.2 }}>
            Für Fortbildnerinnen und Fortbildner in BaWü.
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
        </div>

        {/* Right — LAbbI Card */}
        <BriefingHeroCard briefingText={briefingText} sources={briefingSources} itemCount={allItems.length} />
      </section>

      {/* ── MODULE SECTION ─────────────────────────────────────────── */}
      <section className="px-4 py-10 md:px-16 md:py-14">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between mb-8">
          <h2 style={{ fontSize: 'clamp(20px, 6vw, 28px)', fontWeight: 900, color: '#2A2623', letterSpacing: '-.02em' }}>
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
      <hr className="mx-4 md:mx-16" style={{ border: 'none', borderTop: '2px solid #2A2623' }} />

      {/* ── WISSENSDATENBANK ───────────────────────────────────────── */}
      <section id="wissensdatenbank" className="px-4 py-10 md:px-16 md:py-12">
        <div style={{ marginBottom: '24px' }}>
          <div style={{ fontSize: 'clamp(18px, 5vw, 26px)', fontWeight: 900, color: '#2A2623', letterSpacing: '-.02em' }}>
            Wissenschaftliche Datenbank
          </div>
          <div style={{ fontSize: '12px', color: '#6D6766', marginTop: '4px', textTransform: 'uppercase', letterSpacing: '.08em' }}>
            {allItems.length} Materialien · gefiltert und bewertet
          </div>
        </div>
        <WissensdatenbankTable items={allItems} />
      </section>

      {/* ── CTA BLOCK ──────────────────────────────────────────────── */}
      <div
        className="mx-4 mb-10 md:mx-16 md:mb-14 flex flex-col md:flex-row"
        style={{ borderRadius: '12px', overflow: 'hidden', boxShadow: '0 4px 32px rgba(42,38,35,.12)' }}
      >
        {/* Left */}
        <div className="w-full md:w-[65%] py-8 px-6 md:py-11 md:px-12" style={{ background: '#2A2623' }}>
          <div style={{ fontSize: '10px', fontWeight: 800, letterSpacing: '.15em', color: '#FFFC00', textTransform: 'uppercase', marginBottom: '12px' }}>
            KI-Labor
          </div>
          <div style={{ fontSize: 'clamp(17px, 4.5vw, 26px)', fontWeight: 900, color: '#fff', lineHeight: 1.15, marginBottom: '14px', letterSpacing: '-.02em' }}>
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
          className="w-full md:w-[35%] min-h-[120px] md:min-h-0 flex flex-col items-center justify-center gap-4"
          style={{ background: '#FFFC00', textDecoration: 'none', transition: 'opacity .15s' }}
        >
          <div style={{ fontSize: 'clamp(48px, 10vw, 72px)', fontWeight: 900, color: '#2A2623', lineHeight: 1 }}>→</div>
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
