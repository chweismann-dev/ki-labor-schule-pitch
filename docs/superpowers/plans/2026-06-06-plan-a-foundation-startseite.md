# Plan A: Foundation + Startseite

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Next.js-App aufsetzen, Drizzle-Schema erstellen, 116 ContentItems aus Excel seeden, Startseite mit Hero, Modul-Grid, Wissensdatenbank-Tabelle und News-Ticker bauen.

**Architecture:** Server Components lesen ContentItems direkt via Drizzle aus Supabase. Keine API-Schicht für Datenabruf. Tailwind mit BaWü-Design-Tokens.

**Tech Stack:** Next.js 14+ App Router · TypeScript · Tailwind CSS · Drizzle ORM · Supabase PostgreSQL · Vitest · Zod · Pino · xlsx (SheetJS für Seed)

**Arbeitsverzeichnis:** `C:\Users\c_wei\Desktop\KI Labor Schule`

---

## Datei-Übersicht

```
package.json
next.config.ts
tailwind.config.ts
vitest.config.ts
drizzle.config.ts
.env.local                        ← nicht committen
.env.example
.gitignore
src/
  app/
    layout.tsx                    ← Root Layout, Nav, Footer
    page.tsx                      ← Startseite (Server Component)
    globals.css
  components/
    ui/
      Badge.tsx                   ← Modul-Badge, Kategorie-Badge
      Modal.tsx                   ← Basis-Modal (ESC schließt)
      StarRating.tsx              ← 1–5 Sterne Anzeige
    content/
      WissensdatenbankTable.tsx   ← Tabelle mit Filter (Client Component)
      ModuleGrid.tsx              ← 8 Modul-Kacheln
      NewsTicker.tsx              ← Scrollender Ticker
      ModuleModal.tsx             ← Modul-Detail-Modal
    layout/
      Nav.tsx
      Footer.tsx
  db/
    schema.ts
    index.ts
  lib/
    logger.ts                     ← Pino-Instanz
scripts/
  seed.ts
```

---

## Task 1: Projektgerüst initialisieren

**Files:**
- Create: `package.json`, `next.config.ts`, `tailwind.config.ts`, `vitest.config.ts`, `.gitignore`, `.env.example`

- [ ] **Schritt 1: Next.js-App im aktuellen Verzeichnis initialisieren**

```bash
cd "C:\Users\c_wei\Desktop\KI Labor Schule"
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm
```

Bei Nachfragen: `Would you like to use Turbopack?` → **No**. Alle anderen Defaults bestätigen.

- [ ] **Schritt 2: Abhängigkeiten installieren**

```bash
npm install drizzle-orm pg @google/generative-ai zustand zod pino @react-pdf/renderer
npm install -D drizzle-kit @types/pg vitest @vitejs/plugin-react @vitest/ui tsx xlsx
```

- [ ] **Schritt 3: `vitest.config.ts` erstellen**

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'node',
    globals: true,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
```

- [ ] **Schritt 4: `package.json` scripts ergänzen**

Füge in `package.json` unter `"scripts"` hinzu:
```json
"test": "vitest run",
"test:watch": "vitest",
"db:push": "drizzle-kit push",
"db:studio": "drizzle-kit studio",
"seed": "tsx scripts/seed.ts"
```

- [ ] **Schritt 5: `.gitignore` ergänzen**

Füge ans Ende der bestehenden `.gitignore` an:
```
.env.local
Mockups/
Design/
Archiv_temp/
*.xlsx
*.ase
.superpowers/
```

- [ ] **Schritt 6: `.env.example` erstellen**

```bash
# .env.example
DATABASE_URL=postgresql://user:password@host:5432/dbname
GEMINI_API_KEY=your-gemini-api-key-here
```

- [ ] **Schritt 7: `.env.local` anlegen** (nicht committen)

Für **lokale Entwicklung** wird eine lokale PostgreSQL-Instanz benötigt.

**Windows: PostgreSQL installieren** (falls noch nicht vorhanden):
- Download: https://www.postgresql.org/download/windows/ → "Download the installer"
- Version 16, alle Defaults, Passwort merken
- Nach Installation in pgAdmin oder psql eine Datenbank `ki_labor_schule` anlegen:
  ```sql
  CREATE DATABASE ki_labor_schule;
  ```

```bash
# .env.local  — lokale Entwicklung
DATABASE_URL=postgresql://postgres:DEIN_PASSWORT@localhost:5432/ki_labor_schule
GEMINI_API_KEY=<Google Gemini API Key>
```

Auf dem **Hetzner-Server** (Produktion) wird PostgreSQL in Plan C eingerichtet — dort lautet die URL:
```
DATABASE_URL=postgresql://kilabor:DEIN_PASSWORT@localhost:5432/ki_labor_schule
```

- [ ] **Schritt 8: Build testen**

```bash
npm run build
```

Erwartetes Ergebnis: Build erfolgreich, keine Fehler.

- [ ] **Schritt 9: Git initialisieren und ersten Commit pushen**

```bash
git init
git remote add origin https://github.com/chweismann-dev/ki-labor-schule.git
git add package.json next.config.ts tailwind.config.ts vitest.config.ts .gitignore .env.example
git commit -m "Init Next.js project with dependencies"
git branch -M main
git push -u origin main
```

---

## Task 2: Tailwind BaWü Design-System

**Files:**
- Modify: `tailwind.config.ts`
- Modify: `src/app/globals.css`

- [ ] **Schritt 1: `tailwind.config.ts` mit BaWü-Tokens überschreiben**

```typescript
// tailwind.config.ts
import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        bw: {
          black: '#2A2623',
          yellow: '#FFFC00',
          gray1: '#F4F3F3',
          gray2: '#E4E0E0',
          gray3: '#BBB6B5',
          gray4: '#918C8C',
          gray5: '#6D6766',
          gray6: '#47403C',
        },
        m1: '#309AAF',
        m2: '#68108C',
        m3: '#DD6F06',
        m4: '#FD4D4D',
        m5: '#609D0F',
        m6: '#C761EC',
        m7: '#508CF1',
        m8: '#094954',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

export default config
```

- [ ] **Schritt 2: `globals.css` vereinfachen**

```css
/* src/app/globals.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  html, body {
    @apply bg-bw-gray1 text-bw-gray6 min-h-screen;
  }
}

@layer utilities {
  .glass {
    background: rgba(255, 255, 255, 0.75);
    backdrop-filter: blur(20px);
    border: 1px solid rgba(255, 255, 255, 0.95);
    box-shadow: 0 4px 32px rgba(42, 38, 35, 0.07);
  }
  .glass-dark {
    background: rgba(255, 255, 255, 0.08);
    backdrop-filter: blur(20px);
    border: 1px solid rgba(255, 255, 255, 0.15);
  }
}
```

- [ ] **Schritt 3: Lint-Check**

```bash
npm run lint
```

Erwartetes Ergebnis: keine Fehler.

- [ ] **Schritt 4: Commit**

```bash
git add tailwind.config.ts src/app/globals.css
git commit -m "Add BaWü design tokens to Tailwind"
```

---

## Task 3: Drizzle Schema + Supabase-Verbindung

**Files:**
- Create: `drizzle.config.ts`
- Create: `src/db/schema.ts`
- Create: `src/db/index.ts`

- [ ] **Schritt 1: Failing-Test schreiben**

```typescript
// src/db/schema.test.ts
import { describe, it, expect } from 'vitest'
import { contentItems, researchSessions, generatedDocuments } from './schema'

describe('schema', () => {
  it('contentItems hat alle Pflichtfelder', () => {
    expect(contentItems).toBeDefined()
    expect(contentItems.id).toBeDefined()
    expect(contentItems.quelle).toBeDefined()
    expect(contentItems.url).toBeDefined()
    expect(contentItems.modul).toBeDefined()
    expect(contentItems.sterne).toBeDefined()
  })

  it('researchSessions hat thema und module', () => {
    expect(researchSessions.thema).toBeDefined()
    expect(researchSessions.module).toBeDefined()
  })

  it('generatedDocuments referenziert researchSessions', () => {
    expect(generatedDocuments.sessionId).toBeDefined()
  })
})
```

- [ ] **Schritt 2: Test ausführen — muss scheitern**

```bash
npm test -- src/db/schema.test.ts
```

Erwartetes Ergebnis: FAIL — "Cannot find module './schema'"

- [ ] **Schritt 3: `src/db/schema.ts` erstellen**

```typescript
// src/db/schema.ts
import {
  pgTable, uuid, text, smallint, timestamp, pgEnum, array
} from 'drizzle-orm/pg-core'

export const modulEnum = pgEnum('modul', ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8'])
export const kategorieEnum = pgEnum('kategorie', [
  'Handlungsrahmen', 'Evidenzbasiert', 'Qualitaetsgesichert', 'Perspektivgebend', 'Praxiserprobt'
])
export const materialformEnum = pgEnum('materialform', ['PDF', 'Link', 'Video', 'Podcast'])
export const dokumentTypEnum = pgEnum('dokument_typ', ['Literaturuebersicht', 'OnePager'])

export const contentItems = pgTable('content_items', {
  id: uuid('id').defaultRandom().primaryKey(),
  quelle: text('quelle').notNull(),
  url: text('url').unique().notNull(),
  modul: modulEnum('modul').notNull(),
  kategorie: kategorieEnum('kategorie').notNull(),
  materialform: materialformEnum('materialform').notNull(),
  sterne: smallint('sterne').notNull(),
  zusammenfassung: text('zusammenfassung'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const researchSessions = pgTable('research_sessions', {
  id: uuid('id').defaultRandom().primaryKey(),
  thema: text('thema').notNull(),
  module: text('module').array().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const generatedDocuments = pgTable('generated_documents', {
  id: uuid('id').defaultRandom().primaryKey(),
  sessionId: uuid('session_id').references(() => researchSessions.id),
  typ: dokumentTypEnum('typ').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export type ContentItem = typeof contentItems.$inferSelect
export type ResearchSession = typeof researchSessions.$inferSelect
export type GeneratedDocument = typeof generatedDocuments.$inferSelect
export type NewContentItem = typeof contentItems.$inferInsert
```

- [ ] **Schritt 4: `src/db/index.ts` erstellen**

```typescript
// src/db/index.ts
import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from './schema'

const pool = new Pool({
  connectionString: process.env.DATABASE_URL!,
})

export const db = drizzle(pool, { schema })
```

- [ ] **Schritt 5: `drizzle.config.ts` erstellen**

```typescript
// drizzle.config.ts
import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
})
```

- [ ] **Schritt 6: Test erneut ausführen — muss bestehen**

```bash
npm test -- src/db/schema.test.ts
```

Erwartetes Ergebnis: PASS (3 Tests)

- [ ] **Schritt 7: Schema in Supabase pushen**

`.env.local` muss `DATABASE_URL` enthalten (Supabase Connection String mit `?sslmode=require`).

```bash
npm run db:push
```

Erwartetes Ergebnis: "All migrations applied successfully" oder "No changes detected"

- [ ] **Schritt 8: Commit**

```bash
git add src/db/schema.ts src/db/index.ts drizzle.config.ts src/db/schema.test.ts
git commit -m "Add Drizzle schema and Supabase connection"
```

---

## Task 4: Pino Logger

**Files:**
- Create: `src/lib/logger.ts`

- [ ] **Schritt 1: `src/lib/logger.ts` erstellen**

```typescript
// src/lib/logger.ts
import pino from 'pino'

export const logger = pino({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
})
```

- [ ] **Schritt 2: Commit**

```bash
git add src/lib/logger.ts
git commit -m "Add Pino logger"
```

---

## Task 5: Seeding-Skript (116 ContentItems)

**Files:**
- Create: `scripts/seed.ts`

- [ ] **Schritt 1: Failing-Test schreiben**

```typescript
// scripts/seed.test.ts
import { describe, it, expect } from 'vitest'
import { mapModul, mapKategorie, mapMaterialform, mapSterne } from './seed'

describe('seed mappers', () => {
  it('mapModul konvertiert "Modul 1" zu "M1"', () => {
    expect(mapModul('Modul 1')).toBe('M1')
    expect(mapModul('Modul 8')).toBe('M8')
  })

  it('mapKategorie erkennt alle 5 Kategorien', () => {
    expect(mapKategorie('📌 Handlungsrahmen (verbindlich)')).toBe('Handlungsrahmen')
    expect(mapKategorie('🔬 Evidenzbasiert (wissenschaftlich)')).toBe('Evidenzbasiert')
    expect(mapKategorie('✅ Qualitätsgesichert (redaktionell)')).toBe('Qualitaetsgesichert')
    expect(mapKategorie('💡 Perspektivgebend (Impulse)')).toBe('Perspektivgebend')
    expect(mapKategorie('🛠️ Praxiserprobt (Feldwissen)')).toBe('Praxiserprobt')
  })

  it('mapMaterialform erkennt alle Typen', () => {
    expect(mapMaterialform('📄 pdf (Dokument)')).toBe('PDF')
    expect(mapMaterialform('🔗 Link')).toBe('Link')
    expect(mapMaterialform('🎬 Video')).toBe('Video')
    expect(mapMaterialform('🎙️ Podcast')).toBe('Podcast')
  })

  it('mapSterne zählt Sternzeichen', () => {
    expect(mapSterne('⭐⭐⭐')).toBe(3)
    expect(mapSterne('⭐⭐⭐⭐')).toBe(4)
    expect(mapSterne('⭐⭐⭐⭐⭐')).toBe(5)
  })
})
```

- [ ] **Schritt 2: Test ausführen — muss scheitern**

```bash
npm test -- scripts/seed.test.ts
```

Erwartetes Ergebnis: FAIL — "Cannot find module './seed'"

- [ ] **Schritt 3: `scripts/seed.ts` mit exportierten Hilfsfunktionen erstellen**

```typescript
// scripts/seed.ts
import * as XLSX from 'xlsx'
import path from 'path'
import { db } from '../src/db/index'
import { contentItems, type NewContentItem } from '../src/db/schema'
import { logger } from '../src/lib/logger'

export function mapModul(raw: string): string {
  const num = raw.trim().replace('Modul ', '')
  return `M${num}`
}

export function mapKategorie(raw: string): string {
  if (raw.includes('Handlungsrahmen')) return 'Handlungsrahmen'
  if (raw.includes('Evidenzbasiert')) return 'Evidenzbasiert'
  if (raw.includes('Qualitätsgesichert') || raw.includes('Qualitaetsgesichert')) return 'Qualitaetsgesichert'
  if (raw.includes('Perspektivgebend')) return 'Perspektivgebend'
  if (raw.includes('Praxiserprobt')) return 'Praxiserprobt'
  throw new Error(`Unbekannte Kategorie: ${raw}`)
}

export function mapMaterialform(raw: string): string {
  const lower = raw.toLowerCase()
  if (lower.includes('pdf')) return 'PDF'
  if (lower.includes('podcast')) return 'Podcast'
  if (lower.includes('video')) return 'Video'
  return 'Link'
}

export function mapSterne(raw: string): number {
  const count = (raw.match(/⭐/g) ?? []).length
  if (count < 1 || count > 5) throw new Error(`Ungültige Sternanzahl: ${raw}`)
  return count
}

async function main(): Promise<void> {
  const filePath = path.resolve(
    'C:/Users/c_wei/Desktop/KI Labor Schule/Quellenübersicht_Module_1-8_KI_Bildung.xlsx'
  )
  const workbook = XLSX.readFile(filePath)
  const sheet = workbook.Sheets[workbook.SheetNames[0]]
  const rows = XLSX.utils.sheet_to_json<string[]>(sheet, { header: 1 }) as string[][]

  const items: NewContentItem[] = []
  for (let i = 1; i < rows.length; i++) {
    const [quelle, modul, kategorie, sterne, materialform, zusammenfassung, url] = rows[i]
    if (!quelle || !url) continue
    items.push({
      quelle: quelle.trim(),
      url: url.trim(),
      modul: mapModul(modul) as NewContentItem['modul'],
      kategorie: mapKategorie(kategorie) as NewContentItem['kategorie'],
      materialform: mapMaterialform(materialform) as NewContentItem['materialform'],
      sterne: mapSterne(sterne),
      zusammenfassung: zusammenfassung?.trim() ?? null,
    })
  }

  logger.info(`Seed: ${items.length} Einträge gefunden`)

  await db.insert(contentItems)
    .values(items)
    .onConflictDoNothing({ target: contentItems.url })

  logger.info('Seed abgeschlossen')
  process.exit(0)
}

main().catch((err) => {
  logger.error(err)
  process.exit(1)
})
```

- [ ] **Schritt 4: Test erneut ausführen — muss bestehen**

```bash
npm test -- scripts/seed.test.ts
```

Erwartetes Ergebnis: PASS (4 Tests, kein DB-Aufruf nötig)

- [ ] **Schritt 5: Seed-Skript gegen echte DB ausführen**

```bash
npm run seed
```

Erwartetes Ergebnis: Log "Seed: 116 Einträge gefunden" → "Seed abgeschlossen"

Zur Kontrolle: In Supabase Dashboard → Table Editor → `content_items` → 116 Zeilen.

- [ ] **Schritt 6: Commit**

```bash
git add scripts/seed.ts scripts/seed.test.ts
git commit -m "Add seed script for 116 ContentItems from Excel"
```

---

## Task 6: Basis-UI-Komponenten

**Files:**
- Create: `src/components/ui/Badge.tsx`
- Create: `src/components/ui/Modal.tsx`
- Create: `src/components/ui/StarRating.tsx`

- [ ] **Schritt 1: `Badge.tsx` erstellen**

```tsx
// src/components/ui/Badge.tsx
'use client'

const MODULE_COLORS: Record<string, string> = {
  M1: 'bg-m1', M2: 'bg-m2', M3: 'bg-m3', M4: 'bg-m4',
  M5: 'bg-m5', M6: 'bg-m6', M7: 'bg-m7', M8: 'bg-m8',
}

interface BadgeProps {
  label: string
  variant?: 'module' | 'kategorie' | 'materialform'
}

export function Badge({ label, variant = 'kategorie' }: BadgeProps) {
  if (variant === 'module') {
    const bg = MODULE_COLORS[label] ?? 'bg-bw-gray4'
    return (
      <span className={`${bg} text-white text-xs font-bold px-2 py-0.5 rounded`}>
        {label}
      </span>
    )
  }
  return (
    <span className="bg-bw-gray2 text-bw-gray6 text-xs font-medium px-2 py-0.5 rounded">
      {label}
    </span>
  )
}
```

- [ ] **Schritt 2: `StarRating.tsx` erstellen**

```tsx
// src/components/ui/StarRating.tsx
interface StarRatingProps {
  value: number
  max?: number
}

export function StarRating({ value, max = 5 }: StarRatingProps) {
  return (
    <span className="text-bw-yellow text-sm" aria-label={`${value} von ${max} Sternen`}>
      {'★'.repeat(value)}
      <span className="text-bw-gray3">{'★'.repeat(max - value)}</span>
    </span>
  )
}
```

- [ ] **Schritt 3: `Modal.tsx` erstellen**

```tsx
// src/components/ui/Modal.tsx
'use client'

import { useEffect, useRef } from 'react'

interface ModalProps {
  open: boolean
  onClose: () => void
  children: React.ReactNode
  maxWidth?: string
}

export function Modal({ open, onClose, children, maxWidth = 'max-w-4xl' }: ModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    if (open) document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={(e) => { if (e.target === overlayRef.current) onClose() }}
    >
      <div className={`bg-white rounded-2xl shadow-2xl w-full ${maxWidth} max-h-[90vh] overflow-y-auto`}>
        {children}
      </div>
    </div>
  )
}
```

- [ ] **Schritt 4: Commit**

```bash
git add src/components/ui/
git commit -m "Add Badge, StarRating, Modal UI components"
```

---

## Task 7: Navigation + Root Layout

**Files:**
- Create: `src/components/layout/Nav.tsx`
- Create: `src/components/layout/Footer.tsx`
- Modify: `src/app/layout.tsx`

- [ ] **Schritt 1: `Nav.tsx` erstellen**

```tsx
// src/components/layout/Nav.tsx
import Link from 'next/link'
import Image from 'next/image'

export function Nav() {
  return (
    <nav className="sticky top-0 z-40 bg-white border-b-2 border-bw-black flex items-center px-8 h-[60px] gap-0">
      <Link href="/" className="flex items-center gap-2.5 no-underline flex-shrink-0">
        <div className="h-[34px] w-[34px] bg-bw-yellow flex items-center justify-center font-black text-bw-black text-sm">
          KI
        </div>
        <span className="text-[11px] font-bold tracking-wide text-bw-black uppercase leading-tight max-w-[120px]">
          KI-Zentrum<br />Schule
        </span>
      </Link>

      <div className="flex-1 flex justify-center gap-0">
        <Link
          href="/"
          className="px-5 h-[60px] flex items-center text-sm font-medium text-bw-gray6 hover:text-bw-black border-b-2 border-transparent hover:border-bw-yellow transition-colors relative top-0.5"
        >
          Startseite
        </Link>
        <Link
          href="/labor"
          className="px-5 h-[60px] flex items-center text-sm font-medium text-bw-gray6 hover:text-bw-black border-b-2 border-transparent hover:border-bw-yellow transition-colors relative top-0.5"
        >
          KI-Labor
        </Link>
      </div>

      <div className="flex-shrink-0 flex items-center gap-3">
        <Link
          href="/labor"
          className="bg-bw-black text-white rounded-sm px-4 py-2 text-sm font-semibold hover:opacity-85 transition-opacity"
        >
          Neue Recherche
        </Link>
      </div>
    </nav>
  )
}
```

- [ ] **Schritt 2: `Footer.tsx` erstellen**

```tsx
// src/components/layout/Footer.tsx
export function Footer() {
  return (
    <footer className="border-t border-bw-gray2 bg-white px-8 py-6 flex justify-between text-xs text-bw-gray5">
      <span>KI-Zentrum Schule — Wissenschaftsplattform für Lehrerfortbildner und Forscher</span>
      <span>© 2026 Zentrum für Schulqualität und Lehrerbildung Baden-Württemberg</span>
    </footer>
  )
}
```

- [ ] **Schritt 3: `src/app/layout.tsx` aktualisieren**

```tsx
// src/app/layout.tsx
import type { Metadata } from 'next'
import './globals.css'
import { Nav } from '@/components/layout/Nav'
import { Footer } from '@/components/layout/Footer'

export const metadata: Metadata = {
  title: 'KI-Zentrum Schule',
  description: 'Wissenschaftsplattform für KI in der Bildung',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body className="min-h-screen flex flex-col">
        <Nav />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
```

- [ ] **Schritt 4: Build-Check**

```bash
npm run build
```

Erwartetes Ergebnis: Build erfolgreich.

- [ ] **Schritt 5: Commit**

```bash
git add src/app/layout.tsx src/components/layout/
git commit -m "Add Nav, Footer and root layout"
```

---

## Task 8: News-Ticker

**Files:**
- Create: `src/components/content/NewsTicker.tsx`

- [ ] **Schritt 1: `NewsTicker.tsx` erstellen**

```tsx
// src/components/content/NewsTicker.tsx
import type { ContentItem } from '@/db/schema'

interface NewsTickerProps {
  items: Pick<ContentItem, 'quelle' | 'createdAt'>[]
}

export function NewsTicker({ items }: NewsTickerProps) {
  if (items.length === 0) return null

  const doubled = [...items, ...items]

  return (
    <div className="bg-bw-yellow text-bw-black h-[34px] flex items-center overflow-hidden">
      <div className="flex-shrink-0 bg-bw-black text-bw-yellow text-[10px] font-black tracking-widest uppercase px-3.5 h-full flex items-center whitespace-nowrap z-10">
        Neu
      </div>
      <div className="overflow-hidden flex-1">
        <div
          className="flex gap-0 whitespace-nowrap"
          style={{ animation: 'ticker-scroll 28s linear infinite' }}
        >
          {doubled.map((item, i) => (
            <span key={i} className="text-xs font-bold px-10 inline-flex items-center gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-bw-black flex-shrink-0" />
              {item.quelle.slice(0, 80)}…
            </span>
          ))}
        </div>
      </div>
      <style>{`
        @keyframes ticker-scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  )
}
```

- [ ] **Schritt 2: Commit**

```bash
git add src/components/content/NewsTicker.tsx
git commit -m "Add NewsTicker component"
```

---

## Task 9: Modul-Grid

**Files:**
- Create: `src/components/content/ModuleGrid.tsx`
- Create: `src/components/content/ModuleModal.tsx`

- [ ] **Schritt 1: Modul-Konstanten definieren**

Erstelle `src/lib/modules.ts`:

```typescript
// src/lib/modules.ts
export const MODULES = [
  { id: 'M1', name: 'KI im Bildungskontext',           color: '#309AAF', count: 27 },
  { id: 'M2', name: 'Rechtliche Rahmenbedingungen',    color: '#68108C', count: 22 },
  { id: 'M3', name: 'Prompting im Bildungskontext',    color: '#DD6F06', count: 8  },
  { id: 'M4', name: 'Verantwortungsvoller KI-Einsatz', color: '#FD4D4D', count: 20 },
  { id: 'M5', name: 'KI fortbilden',                   color: '#609D0F', count: 11 },
  { id: 'M6', name: 'Aufgabenformate mit KI',          color: '#C761EC', count: 7  },
  { id: 'M7', name: 'Technologische Grundlagen',       color: '#508CF1', count: 12 },
  { id: 'M8', name: 'Lernen und unterstützen mit KI',  color: '#094954', count: 9  },
] as const

export type ModuleId = typeof MODULES[number]['id']
```

- [ ] **Schritt 2: `ModuleGrid.tsx` erstellen**

```tsx
// src/components/content/ModuleGrid.tsx
'use client'

import { useState } from 'react'
import { MODULES } from '@/lib/modules'
import { ModuleModal } from './ModuleModal'
import type { ContentItem } from '@/db/schema'

interface ModuleGridProps {
  itemsByModule: Record<string, ContentItem[]>
}

export function ModuleGrid({ itemsByModule }: ModuleGridProps) {
  const [openModule, setOpenModule] = useState<string | null>(null)

  return (
    <>
      <div className="grid grid-cols-4 gap-4">
        {MODULES.map((mod) => (
          <button
            key={mod.id}
            onClick={() => setOpenModule(mod.id)}
            className="glass rounded-2xl p-5 text-left hover:shadow-lg transition-shadow group"
          >
            <div className="flex items-center justify-between mb-3">
              <span
                className="text-xs font-black tracking-wider uppercase"
                style={{ color: mod.color }}
              >
                {mod.id}
              </span>
              <span className="text-xs text-bw-gray4">{itemsByModule[mod.id]?.length ?? 0} Quellen</span>
            </div>
            <p className="text-sm font-semibold text-bw-gray6 leading-snug">{mod.name}</p>
          </button>
        ))}
      </div>

      {openModule && (
        <ModuleModal
          moduleId={openModule}
          items={itemsByModule[openModule] ?? []}
          onClose={() => setOpenModule(null)}
        />
      )}
    </>
  )
}
```

- [ ] **Schritt 3: `ModuleModal.tsx` erstellen**

```tsx
// src/components/content/ModuleModal.tsx
'use client'

import { Modal } from '@/components/ui/Modal'
import { Badge } from '@/components/ui/Badge'
import { StarRating } from '@/components/ui/StarRating'
import { MODULES } from '@/lib/modules'
import type { ContentItem } from '@/db/schema'

interface ModuleModalProps {
  moduleId: string
  items: ContentItem[]
  onClose: () => void
}

export function ModuleModal({ moduleId, items, onClose }: ModuleModalProps) {
  const mod = MODULES.find((m) => m.id === moduleId)
  if (!mod) return null

  return (
    <Modal open onClose={onClose} maxWidth="max-w-3xl">
      <div className="h-1.5 rounded-t-2xl" style={{ background: mod.color }} />
      <div className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-xs font-black uppercase tracking-wider" style={{ color: mod.color }}>
            {mod.id}
          </span>
          <h2 className="text-xl font-bold text-bw-black">{mod.name}</h2>
        </div>
        <div className="space-y-3 max-h-[60vh] overflow-y-auto">
          {items.map((item) => (
            <div key={item.id} className="glass rounded-xl p-4">
              <div className="flex items-start justify-between gap-3 mb-2">
                <p className="text-sm text-bw-gray6 leading-snug">{item.quelle}</p>
                <StarRating value={item.sterne} />
              </div>
              <div className="flex gap-2 mb-2">
                <Badge label={item.materialform} />
                <Badge label={item.kategorie} />
              </div>
              {item.zusammenfassung && (
                <p className="text-xs text-bw-gray5 leading-relaxed">{item.zusammenfassung}</p>
              )}
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-600 hover:underline mt-1 inline-block"
              >
                Quelle öffnen →
              </a>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  )
}
```

- [ ] **Schritt 4: Commit**

```bash
git add src/lib/modules.ts src/components/content/ModuleGrid.tsx src/components/content/ModuleModal.tsx
git commit -m "Add ModuleGrid and ModuleModal"
```

---

## Task 10: Wissensdatenbank-Tabelle mit Filter

**Files:**
- Create: `src/components/content/WissensdatenbankTable.tsx`

- [ ] **Schritt 1: `WissensdatenbankTable.tsx` erstellen**

```tsx
// src/components/content/WissensdatenbankTable.tsx
'use client'

import { useState, useMemo } from 'react'
import { Badge } from '@/components/ui/Badge'
import { StarRating } from '@/components/ui/StarRating'
import type { ContentItem } from '@/db/schema'

interface Props {
  items: ContentItem[]
}

export function WissensdatenbankTable({ items }: Props) {
  const [modulFilter, setModulFilter] = useState('')
  const [formFilter, setFormFilter] = useState('')
  const [expanded, setExpanded] = useState<string | null>(null)

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (modulFilter && item.modul !== modulFilter) return false
      if (formFilter && item.materialform !== formFilter) return false
      return true
    })
  }, [items, modulFilter, formFilter])

  return (
    <div>
      <div className="flex gap-3 mb-4">
        <select
          value={modulFilter}
          onChange={(e) => setModulFilter(e.target.value)}
          className="text-sm border border-bw-gray2 rounded px-3 py-1.5 bg-white text-bw-gray6"
        >
          <option value="">Alle Module</option>
          {['M1','M2','M3','M4','M5','M6','M7','M8'].map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
        <select
          value={formFilter}
          onChange={(e) => setFormFilter(e.target.value)}
          className="text-sm border border-bw-gray2 rounded px-3 py-1.5 bg-white text-bw-gray6"
        >
          <option value="">Alle Typen</option>
          {['PDF','Link','Video','Podcast'].map((f) => (
            <option key={f} value={f}>{f}</option>
          ))}
        </select>
        <span className="text-sm text-bw-gray4 self-center">{filtered.length} Einträge</span>
      </div>

      <div className="overflow-x-auto rounded-xl border border-bw-gray2">
        <table className="w-full text-sm">
          <thead className="bg-bw-gray1 border-b border-bw-gray2">
            <tr>
              <th className="text-left px-4 py-3 font-semibold text-bw-gray6">Quelle</th>
              <th className="text-left px-4 py-3 font-semibold text-bw-gray6">Modul</th>
              <th className="text-left px-4 py-3 font-semibold text-bw-gray6">Typ</th>
              <th className="text-left px-4 py-3 font-semibold text-bw-gray6">Güte</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {filtered.map((item) => (
              <>
                <tr key={item.id} className="border-b border-bw-gray1 hover:bg-bw-gray1/50">
                  <td className="px-4 py-3 text-bw-gray6 max-w-xs">
                    <p className="line-clamp-2 text-xs">{item.quelle}</p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge label={item.modul} variant="module" />
                  </td>
                  <td className="px-4 py-3">
                    <Badge label={item.materialform} />
                  </td>
                  <td className="px-4 py-3">
                    <StarRating value={item.sterne} />
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setExpanded(expanded === item.id ? null : item.id)}
                      className="text-xs text-bw-gray5 hover:text-bw-black"
                    >
                      {expanded === item.id ? '▲' : '▼'}
                    </button>
                  </td>
                </tr>
                {expanded === item.id && (
                  <tr key={`${item.id}-exp`} className="bg-bw-gray1/50">
                    <td colSpan={5} className="px-4 py-3">
                      <p className="text-xs text-bw-gray5 mb-2">{item.zusammenfassung}</p>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-blue-600 hover:underline"
                      >
                        Quelle öffnen →
                      </a>
                    </td>
                  </tr>
                )}
              </>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
```

- [ ] **Schritt 2: Commit**

```bash
git add src/components/content/WissensdatenbankTable.tsx
git commit -m "Add WissensdatenbankTable with module and type filter"
```

---

## Task 11: Startseite zusammenbauen

**Files:**
- Modify: `src/app/page.tsx`

- [ ] **Schritt 1: `src/app/page.tsx` erstellen**

```tsx
// src/app/page.tsx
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
              116 kuratierte Quellen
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
```

- [ ] **Schritt 2: Build + Lint**

```bash
npm run build
npm run lint
```

Erwartetes Ergebnis: keine Fehler.

- [ ] **Schritt 3: Dev-Server starten und Startseite prüfen**

```bash
npm run dev
```

Browser: `http://localhost:3000` — Hero, Ticker, 8 Module-Kacheln, Wissensdatenbank-Tabelle mit 116 Einträgen sichtbar.

- [ ] **Schritt 4: Commit und Push**

```bash
git add src/app/page.tsx
git commit -m "Build Startseite with hero, module grid and Wissensdatenbank"
git push
```

---

**Plan A abgeschlossen.** Ergebnis: funktionierende Startseite mit 116 Quellen, deploybares Next.js-Projekt auf GitHub.

Weiter mit **Plan B: KI-Labor + LAbbI + PDF**.
