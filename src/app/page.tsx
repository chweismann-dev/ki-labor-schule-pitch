import { db } from '@/db/index'
import { contentItems } from '@/db/schema'
import { desc } from 'drizzle-orm'
import { unstable_cache } from 'next/cache'
import { NewsTicker } from '@/components/content/NewsTicker'
import { ModuleGrid } from '@/components/content/ModuleGrid'
import { WissensdatenbankTable } from '@/components/content/WissensdatenbankTable'
import Link from 'next/link'
import Image from 'next/image'
import type { ContentItem } from '@/db/schema'
import { generateDailyBriefing } from '@/agents/labi'

const todayKey = () => new Date().toISOString().slice(0, 10)

const getDailyBriefing = unstable_cache(
  async (dateKey: string) => {
    const sources = await db
      .select({ quelle: contentItems.quelle, zusammenfassung: contentItems.zusammenfassung, modul: contentItems.modul, materialform: contentItems.materialform, sterne: contentItems.sterne, url: contentItems.url })
      .from(contentItems)
    const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000)
    const startIdx = dayOfYear % Math.max(sources.length - 5, 1)
    try {
      return await generateDailyBriefing(sources.slice(startIdx, startIdx + 5))
    } catch {
      return null
    }
  },
  ['daily-briefing'],
  { revalidate: 86400 },
)

export default async function HomePage() {
  const allItems = await db
    .select()
    .from(contentItems)
    .orderBy(desc(contentItems.createdAt))

  const briefingText = await getDailyBriefing(todayKey())

  const tickerItems = allItems.slice(0, 8).map((i) => ({
    quelle: i.quelle,
    createdAt: i.createdAt,
  }))

  const itemsByModule = allItems.reduce<Record<string, ContentItem[]>>((acc, item) => {
    acc[item.modul] = [...(acc[item.modul] ?? []), item]
    return acc
  }, {})

  return (
    <>
      <NewsTicker items={tickerItems} />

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
        <div style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '12px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Image
              src="/labi.png"
              alt="LAbbI"
              width={52}
              height={52}
              style={{ borderRadius: '50%', border: '2.5px solid #FFFC00', background: '#fff', padding: '3px', objectFit: 'contain', flexShrink: 0 }}
            />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '15px', fontWeight: 700, color: '#fff' }}>LAbbI</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#22C55E', display: 'inline-block', animation: 'pulse-green 1.8s ease infinite', boxShadow: '0 0 0 0 rgba(34,197,94,.4)' }} />
                <span style={{ fontSize: '11px', color: '#22C55E', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em' }}>Aktiv</span>
              </div>
            </div>
          </div>

          {/* Daily Briefing */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {/* Briefing header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', paddingBottom: '8px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#FFFC00', flexShrink: 0, animation: 'pulse-yellow 2s ease infinite' }} />
              <span style={{ fontSize: '10px', fontWeight: 800, letterSpacing: '.1em', textTransform: 'uppercase', color: 'rgba(255,252,0,0.85)', flex: 1 }}>Daily Briefing</span>
              <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)' }}>Heute</span>
            </div>

            {/* News highlight — Daily Briefing */}
            <div style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderLeft: '3px solid #FFFC00', borderRadius: '0 8px 8px 0', padding: '9px 12px' }}>
              <div style={{ fontSize: '9.5px', fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: 'rgba(255,252,0,0.6)', marginBottom: '4px' }}>
                Tagesartikel
              </div>
              {briefingText ? (
                <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.85)', lineHeight: 1.55 }}>
                  {briefingText.length > 220 ? `${briefingText.slice(0, 220)}…` : briefingText}
                </div>
              ) : (
                <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', lineHeight: 1.55, fontStyle: 'italic' }}>
                  {allItems.length} kuratierte Quellen zu KI & Bildung — bereit für Ihre Recherche.
                </div>
              )}
              {briefingText && (
                <div style={{ fontSize: '9px', color: 'rgba(255,255,255,0.3)', marginTop: '6px', letterSpacing: '.04em' }}>
                  KI-generiert anhand kuratierter Inhalte · Kein Ersatz für Primärquellen
                </div>
              )}
            </div>

            {/* Quick prompts */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              {[
                { icon: 'search', label: 'Quellen zu einem Thema finden', sub: 'Recherche starten' },
                { icon: 'book', label: 'Literaturübersicht erstellen', sub: 'Dokument erzeugen' },
              ].map((p) => (
                <Link
                  key={p.icon}
                  href="/labor"
                  style={{ display: 'flex', alignItems: 'center', gap: '9px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '8px 11px', textDecoration: 'none', transition: 'all .15s' }}
                >
                  <span style={{ width: '22px', height: '22px', borderRadius: '5px', background: 'rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.7)" strokeWidth="2" strokeLinecap="round">
                      {p.icon === 'search'
                        ? <><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></>
                        : <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></>
                      }
                    </svg>
                  </span>
                  <span style={{ fontSize: '11.5px', color: 'rgba(255,255,255,0.75)', lineHeight: 1.4, flex: 1 }}>
                    <strong style={{ color: 'rgba(255,255,255,0.95)', fontWeight: 600, display: 'block' }}>{p.sub}</strong>
                    {p.label}
                  </span>
                  <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.25)' }}>›</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Input row */}
          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              placeholder="Direkt mit LAbbI schreiben …"
              disabled
              style={{ flex: 1, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '20px', padding: '8px 14px', fontSize: '13px', color: '#fff', outline: 'none', cursor: 'not-allowed', opacity: 0.6 }}
            />
            <button
              disabled
              style={{ width: '34px', height: '34px', borderRadius: '50%', background: '#FFFC00', border: 'none', cursor: 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, opacity: 0.6 }}
              aria-label="Senden"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M14 8L2 2l3 6-3 6 12-6z" fill="#2A2623" />
              </svg>
            </button>
          </div>
        </div>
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
