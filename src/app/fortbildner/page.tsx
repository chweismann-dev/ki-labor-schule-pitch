import { db } from '@/db/index'
import { contentItems } from '@/db/schema'
import { FortbildnerClient } from '@/components/fortbildner/FortbildnerClient'

export const metadata = {
  title: 'Fortbildungs Tools | KI-Labor Schule',
  description: 'Werkzeugkasten für Fortbildnerinnen und Fortbildner: Quellenanalyse, Materialerstellung, Workshop-Tools',
}

export default async function FortbildnerPage() {
  const items = await db.select().from(contentItems)
  return <FortbildnerClient allItems={items} />
}
