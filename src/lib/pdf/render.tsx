import { renderToBuffer } from '@react-pdf/renderer'
import type { ContentItem } from '@/db/schema'
import { LiteraturuebersichtDoc } from './LiteraturuebersichtDoc'
import { OnePagerDoc } from './OnePagerDoc'

export async function renderLiteraturuebersicht(items: ContentItem[], thema: string): Promise<Buffer> {
  return renderToBuffer(<LiteraturuebersichtDoc items={items} thema={thema} />)
}

export async function renderOnePager(items: ContentItem[], thema: string): Promise<Buffer> {
  return renderToBuffer(<OnePagerDoc items={items} thema={thema} />)
}
