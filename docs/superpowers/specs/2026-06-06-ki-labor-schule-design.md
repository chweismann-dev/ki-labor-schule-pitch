# KI Labor Schule — Design Spec

**Datum:** 2026-06-06  
**Status:** Freigegeben

---

## Ziel

Web-App für Lehrkräfte, Lehrtrainer und Studierende im Bereich KI & Bildung. Kernfunktion: eine kuratierte Wissensdatenbank (116 Quellen, manuell gepflegt) und ein 3-Schritte-KI-Labor, in dem LAbbI (Google Gemini) durch Recherche und Dokumenterstellung führt.

**Pitch-Deploy:** Hetzner, Port 8766, HTTP Basic Auth  
**Produktion später:** Vercel

---

## Stack

| Bereich | Technologie |
|---|---|
| Framework | Next.js 14+ App Router, TypeScript |
| Styling | Tailwind CSS (BaWü Landesdesign) |
| Datenabruf | Server Components (direkt via Drizzle) |
| Mutationen | Server Actions |
| KI-Streaming | Route Handler `/api/labi/stream` → Gemini |
| UI-State | Zustand |
| Datenbank | Supabase PostgreSQL |
| ORM | Drizzle |
| Validierung | Zod |
| PDF | @react-pdf/renderer |
| KI | Google Gemini API (`@google/generative-ai`) |
| Tests | Vitest |
| Logger | Pino |

---

## Architektur & Datenfluss

```
Browser
  ├─ Server Components    → Startseite, Wissensdatenbank (fertig vom Server)
  ├─ Client Components    → KI-Labor, Modals, LAbbI-Chat
  ├─ Server Actions       → ContentItem CRUD, Session anlegen, Dokument speichern
  └─ fetch /api/labi/stream → Gemini ReadableStream

Server (Next.js)
  ├─ Server Components lesen direkt via Drizzle aus Supabase
  ├─ Server Actions schreiben via Drizzle in Supabase
  └─ /api/labi/stream → Gemini API → ReadableStream
```

---

## Datenmodelle (Drizzle Schema)

### content_items
```
id            uuid PRIMARY KEY DEFAULT gen_random_uuid()
quelle        text NOT NULL              -- APA-7-Zitation
url           text UNIQUE NOT NULL
modul         enum('M1'–'M8')
kategorie     enum('Handlungsrahmen'|'Evidenzbasiert'|'Qualitaetsgesichert'|'Perspektivgebend'|'Praxiserprobt')
materialform  enum('PDF'|'Link'|'Video'|'Podcast')
sterne        smallint CHECK (1–5)
zusammenfassung text
created_at    timestamp DEFAULT now()
```

### research_sessions
```
id        uuid PRIMARY KEY DEFAULT gen_random_uuid()
thema     text NOT NULL
module    text[] NOT NULL    -- z.B. ['M1', 'M3']
created_at timestamp DEFAULT now()
```

### generated_documents
```
id          uuid PRIMARY KEY DEFAULT gen_random_uuid()
session_id  uuid REFERENCES research_sessions(id)
typ         enum('Literaturuebersicht'|'OnePager')
created_at  timestamp DEFAULT now()
```

PDFs werden on-demand generiert (nicht gespeichert).

---

## Seiten & Routen

| Route | Typ | Beschreibung |
|---|---|---|
| `/` | Server Component | Startseite: Hero, Modul-Grid, Wissensdatenbank, Ticker |
| `/labor` | Client Component | KI-Labor: 3-Schritte-Flow |
| `/admin` | Client Component | ContentItem verwalten (geschützt via nginx Basic Auth) |
| `/api/labi/stream` | Route Handler | Gemini-Streaming |

---

## Startseite (`/`)

- **Hero:** Dunkler Header (BaWü Schwarz), LAbbI-Karte rechts, Breaking-News-Ticker (zeigt 4–5 neueste ContentItems nach `created_at`)
- **Modul-Grid:** 8 klickbare Kacheln (M1–M8) → öffnen Modal mit Quellen + LAbbI-Chat
- **Wissensdatenbank:** Tabelle mit Filter (Modul, Materialform, Kategorie), Sterne-Anzeige, aufklappbare Zusammenfassung, Link
- **LAbbI FAB:** Floating-Button rechts unten, öffnet Chat-Panel

---

## KI-Labor (`/labor`) — 3 Schritte

### Schritt 1 — Thema & Module
- Freitext-Eingabe: Forschungsfrage / Thema
- 8 Modul-Chips auswählbar (Mehrfachauswahl)
- Kolben-Animation (zeigt wie voll die Auswahl ist)
- "Recherche starten" → legt ResearchSession an (Server Action) → Schritt 2

### Schritt 2 — Ergebnisse
- Zeigt ContentItems aus DB gefiltert nach gewählten Modulen
- LAbbI kommentiert die Treffer (Gemini, streaming)
- Panel rechts: Dokumenttyp wählen (Literaturübersicht | OnePager) → "Dokument generieren"

### Schritt 3 — Dokument
- @react-pdf/renderer rendert PDF auf dem Server
- GeneratedDocument in DB gespeichert (Typ + Session-ID)
- Download-Button für PDF

---

## LAbbI — KI-Agentin

- **Modell:** Gemini Flash (schnell, kostenlos)
- **System-Prompt:** definiert in `src/agents/labi.ts`, versioniert
- **Streaming:** `/api/labi/stream` gibt `ReadableStream` zurück, Frontend liest mit `reader.read()`
- **Kontexte:**
  - FAB-Chat: allgemeine Fragen zur App und zu KI & Bildung
  - Modul-Modal: modulspezifische Begrüßung + Fragen
  - Schritt 2: kommentiert gefundene Quellen

---

## Admin-Interface (`/admin`)

- Geschützt via nginx HTTP Basic Auth (ganze App)
- Liste aller ContentItems mit Bearbeiten/Löschen
- Formular für neue Einträge:
  - APA-Zitation (Textarea)
  - URL (Text, Duplikat-Prüfung via Server Action)
  - Modul (Dropdown M1–M8)
  - Kategorie (Dropdown 5 Werte)
  - Materialform (Dropdown)
  - Sterne (1–5 Auswahl)
  - Zusammenfassung (Textarea)
- Server Actions für Create / Update / Delete

---

## Design-System

- **Primär:** `#2A2623` (BaWü Schwarz)
- **Akzent:** `#FFFC00` (BaWü Gelb)
- **Hintergrund:** `#F4F3F3`
- **Grau:** Gray-1 bis Gray-6 (`#F4F3F3` → `#47403C`)
- **Modul-Farben:** M1 `#309AAF` · M2 `#68108C` · M3 `#DD6F06` · M4 `#FD4D4D` · M5 `#609D0F` · M6 `#C761EC` · M7 `#508CF1` · M8 `#094954`
- SVG-Icons, keine Emojis
- Modals, ESC schließt alles
- Glassmorphism-Cards auf dunklem Hero

---

## Seeding

`scripts/seed.ts`:
1. Liest `Quellenübersicht_Module_1-8_KI_Bildung.xlsx`
2. Mappt Emoji-Sterne → Zahl (⭐⭐⭐ → 3, ⭐⭐⭐⭐ → 4, ⭐⭐⭐⭐⭐ → 5)
3. Mappt Modul-Text → Enum („Modul 1" → „M1")
4. Mappt Kategorie-Emoji-Text → Enum-Wert
5. Schreibt 116 Einträge via Drizzle in Supabase

---

## Deployment (Hetzner)

- Server: `188.245.203.167`, Port `8766`
- Systemd-Service: `ki-labor-schule`
- nginx Reverse Proxy + SSL (certbot)
- HTTP Basic Auth auf gesamter App
- Start-Befehl: `npm start` (nach `npm run build`)
- Env-Vars: `GEMINI_API_KEY`, `DATABASE_URL`
- Domain: noch offen
