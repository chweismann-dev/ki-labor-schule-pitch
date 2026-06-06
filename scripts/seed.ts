// xlsx ist nicht in package.json — vor Ausführung einmalig installieren: npm install -D xlsx
// eslint-disable-next-line import/no-extraneous-dependencies
import * as XLSX from 'xlsx'
import path from 'path'
import { db } from '../src/db/index'
import { contentItems, type NewContentItem } from '../src/db/schema'
import { logger } from '../src/lib/logger'

// Excel-Spalten (0-basiert):
// 0: Quelle (APA 7th Edition)
// 1: Modul
// 2: Quellenkategorie
// 3: Qualität/Güte (Sterne)
// 4: Materialform
// 5: Inhalt/Zusammenfassung
// 6: Link/URL

export function mapModul(raw: string): NewContentItem['modul'] {
  const num = raw.trim().replace('Modul ', '')
  return `M${num}` as NewContentItem['modul']
}

export function mapKategorie(raw: string): NewContentItem['kategorie'] {
  // Normalisieren: Leerzeichen und Emojis entfernen, lowercase vergleichen
  const normalized = raw.trim().toLowerCase()
  if (normalized.includes('handlungsrahmen')) return 'Handlungsrahmen'
  if (normalized.includes('evidenzbasiert')) return 'Evidenzbasiert'
  if (normalized.includes('qualit')) return 'Qualitaetsgesichert'
  if (normalized.includes('perspektivgebend')) return 'Perspektivgebend'
  if (normalized.includes('praxiserprobt')) return 'Praxiserprobt'
  throw new Error(`Unbekannte Kategorie: "${raw}"`)
}

export function mapMaterialform(raw: string): NewContentItem['materialform'] {
  const normalized = raw.trim().toLowerCase()
  if (normalized.includes('pdf')) return 'PDF'
  if (normalized.includes('podcast')) return 'Podcast'
  if (normalized.includes('video')) return 'Video'
  // Podcast vor Link prüfen, da Podcast kein "link" enthält
  return 'Link'
}

export function mapSterne(raw: string): number {
  const count = (raw.match(/⭐/gu) ?? []).length
  if (count < 1 || count > 5) throw new Error(`Ungültige Sternanzahl: "${raw}"`)
  return count
}

async function main(): Promise<void> {
  const filePath = path.resolve(process.cwd(), 'Quellenübersicht_Module_1-8_KI_Bildung.xlsx')
  const workbook = XLSX.readFile(filePath)
  const sheet = workbook.Sheets[workbook.SheetNames[0]]
  const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1 }) as unknown[][]

  const items: NewContentItem[] = []
  // Zeile 0 ist der Header, ab Zeile 1 beginnen die Daten
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i] as string[]
    const [quelle, modul, kategorie, sterne, materialform, zusammenfassung, url] = row
    if (!quelle || !url) {
      logger.warn({ rowIndex: i }, 'Zeile übersprungen: quelle oder url fehlt')
      continue
    }
    try {
      items.push({
        quelle: String(quelle).trim(),
        url: String(url).trim(),
        modul: mapModul(String(modul)),
        kategorie: mapKategorie(String(kategorie)),
        materialform: mapMaterialform(String(materialform)),
        sterne: mapSterne(String(sterne)),
        zusammenfassung: zusammenfassung ? String(zusammenfassung).trim() : null,
      })
    } catch (err) {
      logger.warn({ rowIndex: i, err }, 'Zeile übersprungen: Mapping-Fehler')
    }
  }

  logger.info(`Seed: ${String(items.length)} Einträge gefunden`)

  await db
    .insert(contentItems)
    .values(items)
    .onConflictDoNothing()

  logger.info('Seed abgeschlossen')
  process.exit(0)
}

// Nur ausführen wenn direkt aufgerufen (nicht beim Import durch Tests)
if (process.argv[1]?.endsWith('seed.ts') === true || process.argv[1]?.endsWith('seed.js') === true) {
  main().catch((err: unknown) => {
    logger.error(err)
    process.exit(1)
  })
}
