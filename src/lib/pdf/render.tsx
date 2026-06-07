import { renderToBuffer } from '@react-pdf/renderer'
import type { ContentItem } from '@/db/schema'
import { LiteraturuebersichtDoc } from './LiteraturuebersichtDoc'
import { OnePagerDoc } from './OnePagerDoc'
import { FortbildungsplanDoc } from './FortbildungsplanDoc'

export async function renderLiteraturuebersicht(items: ContentItem[], thema: string, einleitung?: string): Promise<Buffer> {
  return renderToBuffer(<LiteraturuebersichtDoc items={items} thema={thema} einleitung={einleitung} />)
}

export async function renderOnePager(items: ContentItem[], thema: string, summary?: string): Promise<Buffer> {
  return renderToBuffer(<OnePagerDoc items={items} thema={thema} summary={summary} />)
}

export async function renderFortbildungsplan(items: ContentItem[], thema: string, planText?: string): Promise<Buffer> {
  return renderToBuffer(<FortbildungsplanDoc items={items} thema={thema} planText={planText} />)
}
