import { db } from '@/db/index'
import { contentItems } from '@/db/schema'
import { LaborClient } from '@/components/labor/LaborClient'

export const metadata = {
  title: 'KI-Labor | KI-Labor Schule',
  description: '3-Schritte-Recherche mit LAbbI: Thema, Quellen, Dokument',
}

export default async function LaborPage() {
  const items = await db.select().from(contentItems).limit(500)
  return <LaborClient allItems={items} />
}
