# Plan C: Admin-Interface + Deployment

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Admin-Seite für ContentItem-Verwaltung bauen, App für Produktion konfigurieren und auf Hetzner-Server deployen.

**Architecture:** Admin bei `/admin` — Server-seitig gerenderte Liste + Client-seitige Formulare via Server Actions. Deployment via Git-Clone auf Hetzner, Systemd-Service, nginx Reverse Proxy, SSL.

**Voraussetzung:** Plan A + Plan B sind vollständig ausgeführt.

**Deploy-Infos (bereits bekannt):**
- Server: `188.245.203.167` · SSH: `ssh -i ~/.ssh/id_ed25519 root@188.245.203.167`
- Domain: `kilabor-schule.de`
- HTTP Basic Auth: `tester` / `Test123#`
- Datenbank: PostgreSQL lokal auf Hetzner (kein externer Dienst)
- Datenbankname: `ki_labor_schule` · DB-User: `kilabor`
- E-Mail für SSL-Zertifikat: `ch.weismann@gmail.com`

---

## Datei-Übersicht

```
src/
  app/
    admin/
      page.tsx               <- Liste aller ContentItems (Server Component)
      new/page.tsx           <- Formular neuer Eintrag (Client Component)
      [id]/edit/page.tsx     <- Formular bearbeiten (Client Component)
  actions/
    content.ts               <- Server Actions: create, update, delete ContentItem
  components/
    admin/
      ContentItemForm.tsx    <- Wiederverwendbares Formular
      DeleteButton.tsx       <- Client Component für Löschen
```

---

## Task 0: PostgreSQL auf Hetzner einrichten

**Wird auf dem Hetzner-Server ausgeführt, BEVOR die App deployt wird.**

- [ ] **Schritt 1: PostgreSQL installieren**

```bash
ssh -i ~/.ssh/id_ed25519 root@188.245.203.167 "
  apt-get update &&
  apt-get install -y postgresql postgresql-contrib &&
  systemctl enable postgresql &&
  systemctl start postgresql &&
  systemctl is-active postgresql
"
```

Erwartetes Ergebnis: `active`

- [ ] **Schritt 2: Datenbank und User anlegen**

```bash
ssh -i ~/.ssh/id_ed25519 root@188.245.203.167 "
  sudo -u postgres psql -c \"CREATE USER kilabor WITH PASSWORD 'KiLabor2026!';\" &&
  sudo -u postgres psql -c \"CREATE DATABASE ki_labor_schule OWNER kilabor;\" &&
  sudo -u postgres psql -c \"GRANT ALL PRIVILEGES ON DATABASE ki_labor_schule TO kilabor;\" &&
  echo DB_DONE
"
```

Erwartetes Ergebnis: `DB_DONE`

Die `DATABASE_URL` für den Server lautet:
```
postgresql://kilabor:KiLabor2026!@localhost:5432/ki_labor_schule
```

---

## Task 1: Server Actions für ContentItem CRUD

**Files:**
- Create: `src/actions/content.ts`

- [ ] **Schritt 1: Failing-Test schreiben**

```typescript
// src/actions/content.test.ts
import { describe, it, expect, vi } from 'vitest'

vi.mock('@/db/index', () => ({
  db: {
    insert: vi.fn(() => ({ values: vi.fn(() => ({ returning: vi.fn(() => Promise.resolve([{ id: 'x', quelle: 'Test' }])) })) })),
    update: vi.fn(() => ({ set: vi.fn(() => ({ where: vi.fn(() => ({ returning: vi.fn(() => Promise.resolve([{ id: 'x' }])) })) })) })),
    delete: vi.fn(() => ({ where: vi.fn(() => Promise.resolve()) })),
  },
}))
vi.mock('@/db/schema', async (i) => ({ ...(await i<typeof import('@/db/schema')>()) }))

import { createContentItem, deleteContentItem } from './content'

describe('content actions', () => {
  it('createContentItem gibt Fehler bei leerem url', async () => {
    const result = await createContentItem({
      quelle: 'Test', url: '', modul: 'M1',
      kategorie: 'Handlungsrahmen', materialform: 'PDF', sterne: 4,
    })
    expect(result.error).toBeTruthy()
  })

  it('deleteContentItem gibt Fehler bei ungültiger UUID', async () => {
    const result = await deleteContentItem('nicht-eine-uuid')
    expect(result.error).toBeTruthy()
  })
})
```

- [ ] **Schritt 2: Test ausführen — muss scheitern**

```bash
npm test -- src/actions/content.test.ts
```

Erwartetes Ergebnis: FAIL

- [ ] **Schritt 3: `src/actions/content.ts` erstellen**

```typescript
// src/actions/content.ts
'use server'

import { z } from 'zod'
import { eq } from 'drizzle-orm'
import { db } from '@/db/index'
import { contentItems, type ContentItem, type NewContentItem } from '@/db/schema'
import { logger } from '@/lib/logger'

type Result<T> = { data: T; error: null } | { data: null; error: { code: string; message: string } }

const contentItemSchema = z.object({
  quelle: z.string().min(10, 'Quelle muss mindestens 10 Zeichen haben'),
  url: z.string().url('Ungültige URL'),
  modul: z.enum(['M1','M2','M3','M4','M5','M6','M7','M8']),
  kategorie: z.enum(['Handlungsrahmen','Evidenzbasiert','Qualitaetsgesichert','Perspektivgebend','Praxiserprobt']),
  materialform: z.enum(['PDF','Link','Video','Podcast']),
  sterne: z.number().int().min(1).max(5),
  zusammenfassung: z.string().optional(),
})

export async function createContentItem(
  input: z.infer<typeof contentItemSchema>
): Promise<Result<ContentItem>> {
  const parsed = contentItemSchema.safeParse(input)
  if (!parsed.success) {
    return { data: null, error: { code: 'VALIDATION_ERROR', message: parsed.error.errors[0].message } }
  }
  try {
    const [item] = await db.insert(contentItems).values(parsed.data as NewContentItem).returning()
    return { data: item, error: null }
  } catch (err: unknown) {
    const msg = err instanceof Error && err.message.includes('unique')
      ? 'Diese URL existiert bereits'
      : 'Fehler beim Speichern'
    logger.error({ err }, 'createContentItem failed')
    return { data: null, error: { code: 'INTERNAL_ERROR', message: msg } }
  }
}

export async function updateContentItem(
  id: string,
  input: Partial<z.infer<typeof contentItemSchema>>
): Promise<Result<ContentItem>> {
  const idParsed = z.string().uuid().safeParse(id)
  if (!idParsed.success) return { data: null, error: { code: 'VALIDATION_ERROR', message: 'Ungültige ID' } }

  try {
    const [item] = await db.update(contentItems).set(input).where(eq(contentItems.id, id)).returning()
    if (!item) return { data: null, error: { code: 'NOT_FOUND', message: 'Eintrag nicht gefunden' } }
    return { data: item, error: null }
  } catch (err) {
    logger.error({ err }, 'updateContentItem failed')
    return { data: null, error: { code: 'INTERNAL_ERROR', message: 'Fehler beim Aktualisieren' } }
  }
}

export async function deleteContentItem(id: string): Promise<Result<{ id: string }>> {
  const idParsed = z.string().uuid().safeParse(id)
  if (!idParsed.success) return { data: null, error: { code: 'VALIDATION_ERROR', message: 'Ungültige ID' } }

  try {
    await db.delete(contentItems).where(eq(contentItems.id, id))
    return { data: { id }, error: null }
  } catch (err) {
    logger.error({ err }, 'deleteContentItem failed')
    return { data: null, error: { code: 'INTERNAL_ERROR', message: 'Fehler beim Löschen' } }
  }
}
```

- [ ] **Schritt 4: Test erneut ausführen**

```bash
npm test -- src/actions/content.test.ts
```

Erwartetes Ergebnis: PASS

- [ ] **Schritt 5: Commit**

```bash
git add src/actions/content.ts src/actions/content.test.ts
git commit -m "Add Server Actions for ContentItem CRUD"
```

---

## Task 2: Admin ContentItem-Formular

**Files:**
- Create: `src/components/admin/ContentItemForm.tsx`

- [ ] **Schritt 1: `ContentItemForm.tsx` erstellen**

```tsx
// src/components/admin/ContentItemForm.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createContentItem, updateContentItem } from '@/actions/content'
import type { ContentItem } from '@/db/schema'

type FormData = {
  quelle: string
  url: string
  modul: string
  kategorie: string
  materialform: string
  sterne: number
  zusammenfassung: string
}

interface ContentItemFormProps {
  initial?: ContentItem
  mode: 'create' | 'edit'
}

const EMPTY: FormData = {
  quelle: '', url: '', modul: 'M1', kategorie: 'Handlungsrahmen',
  materialform: 'PDF', sterne: 4, zusammenfassung: '',
}

export function ContentItemForm({ initial, mode }: ContentItemFormProps) {
  const router = useRouter()
  const [form, setForm] = useState<FormData>(
    initial
      ? { quelle: initial.quelle, url: initial.url, modul: initial.modul,
          kategorie: initial.kategorie, materialform: initial.materialform,
          sterne: initial.sterne, zusammenfassung: initial.zusammenfassung ?? '' }
      : EMPTY
  )
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const set = (field: keyof FormData) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => setForm((prev) => ({ ...prev, [field]: field === 'sterne' ? Number(e.target.value) : e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const result = mode === 'create'
      ? await createContentItem(form as Parameters<typeof createContentItem>[0])
      : await updateContentItem(initial!.id, form as Parameters<typeof updateContentItem>[1])

    setLoading(false)
    if (result.error) { setError(result.error.message); return }
    router.push('/admin')
    router.refresh()
  }

  const fieldClass = "w-full text-sm border border-bw-gray2 rounded-lg px-3 py-2 focus:outline-none focus:border-bw-black bg-white"
  const labelClass = "block text-xs font-semibold text-bw-gray6 mb-1"

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
      <div>
        <label className={labelClass}>APA-7-Zitation</label>
        <textarea value={form.quelle} onChange={set('quelle')} rows={3} required className={fieldClass} />
      </div>
      <div>
        <label className={labelClass}>URL</label>
        <input type="url" value={form.url} onChange={set('url')} required className={fieldClass} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Modul</label>
          <select value={form.modul} onChange={set('modul')} className={fieldClass}>
            {['M1','M2','M3','M4','M5','M6','M7','M8'].map((m) => <option key={m}>{m}</option>)}
          </select>
        </div>
        <div>
          <label className={labelClass}>Materialform</label>
          <select value={form.materialform} onChange={set('materialform')} className={fieldClass}>
            {['PDF','Link','Video','Podcast'].map((f) => <option key={f}>{f}</option>)}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Kategorie</label>
          <select value={form.kategorie} onChange={set('kategorie')} className={fieldClass}>
            {['Handlungsrahmen','Evidenzbasiert','Qualitaetsgesichert','Perspektivgebend','Praxiserprobt'].map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>Sterne</label>
          <select value={form.sterne} onChange={set('sterne')} className={fieldClass}>
            {[1,2,3,4,5].map((n) => <option key={n} value={n}>{'★'.repeat(n)}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className={labelClass}>Zusammenfassung</label>
        <textarea value={form.zusammenfassung} onChange={set('zusammenfassung')} rows={4} className={fieldClass} />
      </div>

      {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-4 py-2">{error}</p>}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={loading}
          className="bg-bw-black text-white rounded-sm px-6 py-2.5 text-sm font-semibold hover:opacity-85 disabled:opacity-40"
        >
          {loading ? 'Speichert...' : mode === 'create' ? 'Eintrag erstellen' : 'Änderungen speichern'}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="text-sm text-bw-gray5 hover:text-bw-black px-4 py-2.5"
        >
          Abbrechen
        </button>
      </div>
    </form>
  )
}
```

- [ ] **Schritt 2: Commit**

```bash
git add src/components/admin/ContentItemForm.tsx
git commit -m "Add ContentItemForm for admin CRUD"
```

---

## Task 3: Admin-Seiten

**Files:**
- Create: `src/app/admin/page.tsx`
- Create: `src/components/admin/DeleteButton.tsx`
- Create: `src/app/admin/new/page.tsx`
- Create: `src/app/admin/[id]/edit/page.tsx`

- [ ] **Schritt 1: `src/app/admin/page.tsx` erstellen**

```tsx
// src/app/admin/page.tsx
import { db } from '@/db/index'
import { contentItems } from '@/db/schema'
import { desc } from 'drizzle-orm'
import Link from 'next/link'
import { Badge } from '@/components/ui/Badge'
import { StarRating } from '@/components/ui/StarRating'
import { DeleteButton } from '@/components/admin/DeleteButton'

export default async function AdminPage() {
  const items = await db.select().from(contentItems).orderBy(desc(contentItems.createdAt))

  return (
    <div className="px-12 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-bw-black">Admin — Wissensdatenbank</h1>
          <p className="text-sm text-bw-gray4 mt-1">{items.length} Einträge</p>
        </div>
        <Link
          href="/admin/new"
          className="bg-bw-black text-white rounded-sm px-5 py-2.5 text-sm font-semibold hover:opacity-85"
        >
          + Neuer Eintrag
        </Link>
      </div>

      <div className="overflow-x-auto rounded-xl border border-bw-gray2">
        <table className="w-full text-sm">
          <thead className="bg-bw-gray1 border-b border-bw-gray2">
            <tr>
              <th className="text-left px-4 py-3 font-semibold text-bw-gray6">Quelle</th>
              <th className="text-left px-4 py-3 font-semibold text-bw-gray6">Modul</th>
              <th className="text-left px-4 py-3 font-semibold text-bw-gray6">Güte</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-b border-bw-gray1 hover:bg-bw-gray1/40">
                <td className="px-4 py-3">
                  <p className="text-xs text-bw-gray6 line-clamp-1 max-w-md">{item.quelle}</p>
                  <a href={item.url} target="_blank" rel="noopener noreferrer"
                    className="text-xs text-blue-500 hover:underline line-clamp-1">{item.url}</a>
                </td>
                <td className="px-4 py-3"><Badge label={item.modul} variant="module" /></td>
                <td className="px-4 py-3"><StarRating value={item.sterne} /></td>
                <td className="px-4 py-3">
                  <div className="flex gap-3 items-center">
                    <Link href={`/admin/${item.id}/edit`} className="text-xs text-bw-gray5 hover:text-bw-black">
                      Bearbeiten
                    </Link>
                    <DeleteButton id={item.id} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
```

- [ ] **Schritt 2: `src/components/admin/DeleteButton.tsx` erstellen**

```tsx
// src/components/admin/DeleteButton.tsx
'use client'

import { useRouter } from 'next/navigation'
import { deleteContentItem } from '@/actions/content'

export function DeleteButton({ id }: { id: string }) {
  const router = useRouter()

  const handleDelete = async () => {
    if (!confirm('Eintrag wirklich löschen?')) return
    await deleteContentItem(id)
    router.refresh()
  }

  return (
    <button onClick={handleDelete} className="text-xs text-red-500 hover:text-red-700">
      Löschen
    </button>
  )
}
```

- [ ] **Schritt 3: `src/app/admin/new/page.tsx` erstellen**

```tsx
// src/app/admin/new/page.tsx
import { ContentItemForm } from '@/components/admin/ContentItemForm'

export default function NewContentItemPage() {
  return (
    <div className="px-12 py-10">
      <h1 className="text-2xl font-bold text-bw-black mb-8">Neuer Eintrag</h1>
      <ContentItemForm mode="create" />
    </div>
  )
}
```

- [ ] **Schritt 4: `src/app/admin/[id]/edit/page.tsx` erstellen**

```tsx
// src/app/admin/[id]/edit/page.tsx
import { db } from '@/db/index'
import { contentItems } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { notFound } from 'next/navigation'
import { ContentItemForm } from '@/components/admin/ContentItemForm'

interface Props { params: Promise<{ id: string }> }

export default async function EditContentItemPage({ params }: Props) {
  const { id } = await params
  const [item] = await db.select().from(contentItems).where(eq(contentItems.id, id))
  if (!item) notFound()

  return (
    <div className="px-12 py-10">
      <h1 className="text-2xl font-bold text-bw-black mb-8">Eintrag bearbeiten</h1>
      <ContentItemForm initial={item} mode="edit" />
    </div>
  )
}
```

- [ ] **Schritt 5: Build-Check + manueller Test**

```bash
npm run build
npm run dev
```

Browser: `http://localhost:3000/admin` aufrufen. Liste aller ContentItems erscheint. "Neuer Eintrag" anlegen und speichern.

- [ ] **Schritt 6: Commit und Push**

```bash
git add src/app/admin/ src/components/admin/
git commit -m "Add admin interface for ContentItem CRUD"
git push
```

---

## Task 4: Produktions-Konfiguration

**Files:**
- Modify: `next.config.ts`

- [ ] **Schritt 1: `next.config.ts` für Standalone-Output konfigurieren**

```typescript
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'standalone',
}

export default nextConfig
```

- [ ] **Schritt 2: `.env.example` finalisieren**

```
# .env.example
DATABASE_URL=postgresql://kilabor:PASSWORD@localhost:5432/ki_labor_schule
GEMINI_API_KEY=AIza...
```

- [ ] **Schritt 3: Build testen**

```bash
npm run build
```

Erwartetes Ergebnis: `.next/standalone/` Ordner vorhanden.

- [ ] **Schritt 4: Commit und Push**

```bash
git add next.config.ts .env.example
git commit -m "Configure Next.js standalone output for production"
git push
```

---

## Task 5: Hetzner Deployment

**Server:** `188.245.203.167` · Domain: `kilabor-schule.de`
**Voraussetzung:** DNS A-Record für `kilabor-schule.de` zeigt auf `188.245.203.167`

- [ ] **Schritt 1: DNS prüfen**

```bash
nslookup kilabor-schule.de
```

Erwartetes Ergebnis: Antwort mit `188.245.203.167`. Falls nicht: warten bis DNS propagiert (bis 24h).

- [ ] **Schritt 2: Node.js 20 auf Server installieren (falls nicht vorhanden)**

```bash
ssh -i ~/.ssh/id_ed25519 root@188.245.203.167 "
  node --version 2>/dev/null || (
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash - &&
    apt-get install -y nodejs
  ) &&
  node --version
"
```

Erwartetes Ergebnis: `v20.x.x`

- [ ] **Schritt 3: Repo klonen**

```bash
ssh -i ~/.ssh/id_ed25519 root@188.245.203.167 "
  git clone https://github.com/chweismann-dev/ki-labor-schule.git /opt/ki-labor-schule &&
  echo DONE
"
```

- [ ] **Schritt 4: Env-Vars auf Server setzen**

```bash
ssh -i ~/.ssh/id_ed25519 root@188.245.203.167 "
  cat > /opt/ki-labor-schule/.env.local << 'ENVEOF'
DATABASE_URL=postgresql://kilabor:KiLabor2026!@localhost:5432/ki_labor_schule
GEMINI_API_KEY=HIER_ECHTEN_KEY_EINSETZEN
ENVEOF
  echo DONE
"
```

**Wichtig:** `HIER_ECHTEN_KEY_EINSETZEN` durch den echten Gemini API Key ersetzen.

- [ ] **Schritt 5: Dependencies installieren + Build**

```bash
ssh -i ~/.ssh/id_ed25519 root@188.245.203.167 "
  cd /opt/ki-labor-schule &&
  npm install &&
  npm run build &&
  echo BUILD_DONE
"
```

Erwartetes Ergebnis: `BUILD_DONE` (dauert 3–5 Minuten)

- [ ] **Schritt 6: Excel-Datei hochladen und Seed ausführen**

Excel lokal auf den Server kopieren:

```bash
scp -i ~/.ssh/id_ed25519 "C:\Users\c_wei\Desktop\KI Labor Schule\Quellenübersicht_Module_1-8_KI_Bildung.xlsx" root@188.245.203.167:/opt/ki-labor-schule/
```

Dann `scripts/seed.ts` Pfad auf relativen Pfad anpassen (einmalige Änderung vor dem Seed):

In `scripts/seed.ts` die Zeile:
```typescript
const filePath = path.resolve('C:/Users/c_wei/Desktop/KI Labor Schule/Quellenübersicht_Module_1-8_KI_Bildung.xlsx')
```
ersetzen durch:
```typescript
const filePath = path.resolve('Quellenübersicht_Module_1-8_KI_Bildung.xlsx')
```

Seed ausführen:

```bash
ssh -i ~/.ssh/id_ed25519 root@188.245.203.167 "
  cd /opt/ki-labor-schule &&
  npm run db:push &&
  npm run seed &&
  echo SEED_DONE
"
```

Erwartetes Ergebnis: `SEED_DONE`

- [ ] **Schritt 7: Systemd-Service erstellen**

```bash
ssh -i ~/.ssh/id_ed25519 root@188.245.203.167 "cat > /etc/systemd/system/ki-labor-schule.service << 'EOF'
[Unit]
Description=KI Labor Schule Web App
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=/opt/ki-labor-schule
ExecStart=/usr/bin/node .next/standalone/server.js
Restart=always
RestartSec=5
Environment=NODE_ENV=production
Environment=PORT=8766
Environment=HOSTNAME=0.0.0.0

[Install]
WantedBy=multi-user.target
EOF
systemctl daemon-reload &&
systemctl enable ki-labor-schule &&
systemctl start ki-labor-schule &&
systemctl is-active ki-labor-schule
"
```

Erwartetes Ergebnis: `active`

- [ ] **Schritt 8: HTTP Basic Auth einrichten**

```bash
ssh -i ~/.ssh/id_ed25519 root@188.245.203.167 "
  apt-get install -y apache2-utils &&
  htpasswd -cb /etc/nginx/.htpasswd tester 'Test123#' &&
  echo DONE
"
```

- [ ] **Schritt 9: nginx konfigurieren**

```bash
ssh -i ~/.ssh/id_ed25519 root@188.245.203.167 "cat > /etc/nginx/sites-available/ki-labor-schule << 'EOF'
server {
    listen 80;
    server_name kilabor-schule.de;

    auth_basic \"KI Labor Schule\";
    auth_basic_user_file /etc/nginx/.htpasswd;

    location / {
        proxy_pass http://127.0.0.1:8766;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_read_timeout 120s;
        proxy_buffering off;
    }
}
EOF
ln -sf /etc/nginx/sites-available/ki-labor-schule /etc/nginx/sites-enabled/ki-labor-schule &&
nginx -t &&
systemctl reload nginx &&
echo DONE
"
```

- [ ] **Schritt 10: SSL-Zertifikat ausstellen**

```bash
ssh -i ~/.ssh/id_ed25519 root@188.245.203.167 "
  certbot --nginx -d kilabor-schule.de --non-interactive --agree-tos -m ch.weismann@gmail.com &&
  echo SSL_DONE
"
```

- [ ] **Schritt 11: Verify**

```bash
ssh -i ~/.ssh/id_ed25519 root@188.245.203.167 "
  systemctl status ki-labor-schule --no-pager -n 20
"
```

Browser: `https://kilabor-schule.de` aufrufen → Login (`tester` / `Test123#`) → Startseite mit 116 Quellen.

- [ ] **Schritt 12: Update-Skript für künftige Deployments**

```bash
ssh -i ~/.ssh/id_ed25519 root@188.245.203.167 "
  cd /opt/ki-labor-schule &&
  git pull &&
  npm install &&
  npm run build &&
  systemctl restart ki-labor-schule &&
  echo UPDATE_DONE
"
```

---

## Troubleshooting

**Service startet nicht:**
```bash
ssh -i ~/.ssh/id_ed25519 root@188.245.203.167 "journalctl -u ki-labor-schule -n 50 --no-pager"
```

**Port bereits belegt:**
```bash
ssh -i ~/.ssh/id_ed25519 root@188.245.203.167 "ss -tlnp | grep 8766"
```

**nginx-Fehler:**
```bash
ssh -i ~/.ssh/id_ed25519 root@188.245.203.167 "nginx -t && tail -20 /var/log/nginx/error.log"
```

**DB-Verbindungsfehler:**
```bash
ssh -i ~/.ssh/id_ed25519 root@188.245.203.167 "sudo -u postgres psql -c '\l'"
```

---

**Plan C abgeschlossen.** App live unter `https://kilabor-schule.de` mit HTTP Basic Auth und SSL.
