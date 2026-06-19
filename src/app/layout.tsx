import type { Metadata } from 'next'
import './globals.css'
import { cookies } from 'next/headers'
import { Nav } from '@/components/layout/Nav'
import { Footer } from '@/components/layout/Footer'
import { NewsTicker } from '@/components/content/NewsTicker'
import { db } from '@/db/index'
import { contentItems } from '@/db/schema'
import { desc } from 'drizzle-orm'
import { LabiFAB } from '@/components/labi/LabiFAB'
import { WelcomeModal } from '@/components/labi/WelcomeModal'
import { verifyGateToken } from '@/lib/siteGate'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'KI-Zentrum Schule',
  description: 'Wissenschaftsplattform für KI in der Bildung',
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const gateSecret = process.env.SITE_GATE_SECRET
  let gateUnlocked = !gateSecret
  if (gateSecret) {
    const cookieStore = await cookies()
    const token = cookieStore.get('site-gate')?.value
    if (token) {
      const valid = await verifyGateToken(token, gateSecret)
      gateUnlocked = valid
    }
  }

  const tickerItems = await db
    .select({
      id: contentItems.id,
      quelle: contentItems.quelle,
      createdAt: contentItems.createdAt,
      zusammenfassung: contentItems.zusammenfassung,
      modul: contentItems.modul,
      materialform: contentItems.materialform,
      sterne: contentItems.sterne,
      url: contentItems.url,
    })
    .from(contentItems)
    .orderBy(desc(contentItems.createdAt))
    .limit(10)

  return (
    <html lang="de">
      <body className="min-h-screen flex flex-col">
        <NewsTicker items={tickerItems} />
        <Nav />
        <main className="flex-1">{children}</main>
        <Footer />
        <LabiFAB />
        <WelcomeModal gateUnlocked={gateUnlocked} />
      </body>
    </html>
  )
}
