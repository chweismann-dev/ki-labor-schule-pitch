# KI Labor Schule

Web-App für Studierende, Lehrkräfte und Lehrtrainer im Bereich KI & Bildung.

## Stack

Next.js 14+ · TypeScript · Tailwind CSS · PostgreSQL · Drizzle ORM · Google Gemini API

## Entwicklung

```bash
npm run dev       # Entwicklungsserver auf http://localhost:3000
npm run build     # Produktions-Build
npm test          # Vitest Tests
```

## Deploy

```powershell
.\deploy.ps1      # Commit → Push → Hetzner-Deploy in einem Befehl
```

## Struktur

```
src/
  app/        # Next.js App Router (Seiten + API-Routes)
  components/ # UI-Komponenten
  actions/    # Server Actions
  agents/     # LAbbI (Gemini-Agentin)
  db/         # Drizzle Schema + Client
  lib/        # Hilfsfunktionen
  store/      # Zustand (UI-State)
scripts/
  deploy.sh   # Server-seitiges Deploy-Script
  seed.ts     # Datenbank befüllen (einmalig)
```

## Live

https://kilabor-schule.de
