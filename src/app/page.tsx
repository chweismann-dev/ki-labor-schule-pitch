import { db } from '@/db/index'
import { contentItems } from '@/db/schema'
import { desc } from 'drizzle-orm'
import { NewsTicker } from '@/components/content/NewsTicker'
import { ModuleGrid } from '@/components/content/ModuleGrid'
import { WissensdatenbankTable } from '@/components/content/WissensdatenbankTable'
import Link from 'next/link'
import type { ContentItem } from '@/db/schema'

export default async function HomePage() {
  const allItems = await db
    .select()
    .from(contentItems)
    .orderBy(desc(contentItems.createdAt))

  const tickerItems = allItems.slice(0, 5).map((i) => ({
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

      {/* Hero */}
      <section className="bg-bw-black px-16 py-14 grid grid-cols-[60%_40%] gap-12 items-center">
        <div>
          <p className="text-[11px] font-bold tracking-widest text-bw-yellow/70 uppercase mb-4">
            Wissenschaftsplattform · KI in Bildung
          </p>
          <h1 className="text-5xl font-black text-white leading-tight tracking-tight mb-2">
            Fundiert.<br />Informiert.<br />Vernetzt.
          </h1>
          <p className="text-3xl text-white/85 italic mb-8 leading-snug">
            KI & Bildung — kuratiert für Lehrkräfte.
          </p>
          <div className="flex gap-2.5 flex-wrap mb-8">
            <span className="bg-white/10 border border-white/20 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white/90">
              {allItems.length} kuratierte Quellen
            </span>
            <span className="bg-white/10 border border-white/20 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white/90">
              8 Fortbildungsmodule
            </span>
            <span className="bg-white/10 border border-white/20 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white/90">
              KI-gestützte Recherche
            </span>
          </div>
          <Link
            href="/labor"
            className="inline-block bg-bw-yellow text-bw-black rounded-sm px-5 py-2.5 font-bold text-sm hover:opacity-90 transition-opacity"
          >
            KI-Labor starten
          </Link>
        </div>
        <div className="glass-dark rounded-xl p-5">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-10 h-10 bg-bw-yellow rounded-full flex items-center justify-center font-black text-bw-black text-sm flex-shrink-0">
              L
            </div>
            <div>
              <p className="text-white font-bold text-sm">LAbbI</p>
              <p className="text-xs text-green-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                Aktiv
              </p>
            </div>
          </div>
          <p className="text-white/70 text-sm leading-relaxed">
            Ich bin LAbbI — deine KI-Assistentin für wissenschaftliche Recherche zu KI & Bildung.
            Starte das KI-Labor für eine strukturierte Recherche oder frag mich direkt.
          </p>
          <Link
            href="/labor"
            className="mt-4 block text-center bg-bw-yellow text-bw-black rounded-sm px-4 py-2 text-sm font-bold hover:opacity-90 transition-opacity"
          >
            Recherche starten →
          </Link>
        </div>
      </section>

      {/* Module Grid */}
      <section className="px-16 py-14">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-bw-black">8 Fortbildungsmodule</h2>
        </div>
        <ModuleGrid itemsByModule={itemsByModule} />
      </section>

      <hr className="border-bw-gray2 mx-16" />

      {/* Wissensdatenbank */}
      <section className="px-16 py-12">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-bw-black">Wissensdatenbank</h2>
          <span className="text-sm text-bw-gray4">{allItems.length} Einträge</span>
        </div>
        <WissensdatenbankTable items={allItems} />
      </section>

      {/* CTA */}
      <section className="bg-bw-black mx-16 mb-16 rounded-2xl px-12 py-10 flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-bold text-white mb-2">
            Ihre wissenschaftliche Recherche — in 3 Schritten
          </h3>
          <p className="text-white/70 text-sm">
            LAbbI begleitet Sie durch eine strukturierte Recherche bis zum fertigen Dokument.
          </p>
        </div>
        <Link
          href="/labor"
          className="flex-shrink-0 bg-bw-yellow text-bw-black rounded-sm px-6 py-3 font-bold text-sm hover:opacity-90 transition-opacity"
        >
          KI-Labor starten →
        </Link>
      </section>
    </>
  )
}
