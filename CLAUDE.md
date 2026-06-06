# KI Labor Schule

Eine Web-App für Studierende, Lehrkräfte und Lehrtrainer im Bereich KI & Bildung, die sie bei wissenschaftlicher Recherche, dem Entdecken relevanter Inhalte und der KI-gestützten Erstellung von Dokumenten unterstützt. Herzstück ist die KI-Agentin **LAbbI**, die Nutzer durch alle Bereiche der App begleitet.

---

## Kern-Datenmodelle

- **ContentItem** — Wissensdatenbank-Eintrag, befüllt aus `Quellenübersicht_Module_1-8_KI_Bildung.xlsx` (116 Einträge). Felder: `quelle` (APA-7-Zitation), `modul` (M1–M8), `kategorie` (Handlungsrahmen | Evidenzbasiert | Qualitätsgesichert | Perspektivgebend | Praxiserprobt), `materialform` (PDF | Link | Video | Podcast), `sterne` (1–5), `zusammenfassung`, `url`. Neue Einträge werden manuell über ein Admin-Formular hinzugefügt.
- **ResearchSession** — eine 3-Schritte-Sitzung im KI-Labor (Thema, gewählte Module, Status)
- **GeneratedDocument** — erzeugte Ausgaben (Literaturübersicht PDF, OnePager) mit Typ, Inhalt und Erstellungsdatum

Jede neue Datenbank-Tabelle muss zu einem dieser Modelle in Beziehung stehen oder es muss begründet werden warum sie alleinstehend ist.

---

## Git

- Direkt auf `main` committen — kein Feature-Branch
- Schema-Änderungen: `npx drizzle-kit push`
- Commit-Format: Imperativ, kurz ("Add LAbbI search step"), max 72 Zeichen, kein Punkt am Ende

---

## Tech Stack

- **Architektur**: Full-Stack Monolith
- **Frontend**: Next.js 14+ (App Router) mit TypeScript und Tailwind CSS
- **Datenabruf**: Server Components — Daten werden direkt auf dem Server gerendert, kein Client-Fetch
- **Mutationen**: Server Actions — typsichere Datenbankoperationen ohne separate API-Schicht
- **KI-Streaming**: Route Handler `/api/labi/stream` — einziger Ausnahme-Endpunkt (Streaming braucht eigenen Handler)
- **State**: Zustand — nur für reinen UI-Zustand (Modal offen, aktiver Step, gewählte Module)
- **Datenbank**: PostgreSQL — lokal auf Hetzner-Server (kein externer Dienst)
- **ORM**: Drizzle
- **Validierung**: Zod — an allen Eingaben (Server Actions + Route Handler)
- **Auth**: Kein Login — alle Funktionen sind öffentlich zugänglich (kann später nachgerüstet werden)
- **KI-Agentin LAbbI**: Google Gemini API — `@google/generative-ai`
- **PDF-Erzeugung**: `@react-pdf/renderer` — für Literaturübersicht (PDF-Tabelle) und OnePager
- **Sprache**: Deutsch — hardcoded für Phase 1 (Mehrsprachigkeit via next-intl in Phase 2)
- **Hosting**: Hetzner (Pitch) → Vercel (Produktion)
- **Linting**: ESLint + eslint-plugin-sonarjs + eslint-plugin-tailwindcss
- **Formatting**: Prettier + prettier-plugin-tailwindcss
- **Logger**: Pino
- **Testing**: Vitest (LAbbI-Logik + DB-Schreiboperationen)
- **Workflow**: Superpowers-Plugin (TDD, Planung, Code Review)

---

## Ordnerstruktur

```
src/
  app/
    (home)/
      page.tsx               # Startseite — Server Component, lädt ContentItems
    labor/
      page.tsx               # KI-Labor — Client Component (Schritt-Zustand)
    admin/
      page.tsx               # Admin: ContentItems verwalten (HTTP Basic Auth via nginx)
    api/
      labi/
        stream/route.ts      # Gemini-Streaming-Endpunkt (einziger API-Route-Handler)
  components/
    labi/                    # LAbbI-Komponenten: FAB, Chat-Panel, Nachrichten
    ui/                      # Wiederverwendbare UI: Button, Modal, Badge, Table
    content/                 # Wissensdatenbank: Tabelle, Filter, Ticker
    labor/                   # Schritte 1–3: StepIndicator, ModuleChips, ResultCard, DocPanel
  actions/
    content.ts               # Server Actions: ContentItem erstellen/bearbeiten/löschen
    research.ts              # Server Actions: ResearchSession anlegen
    documents.ts             # Server Actions: GeneratedDocument speichern
  db/
    schema.ts                # Drizzle-Schema
    index.ts                 # Drizzle-Client (Supabase)
  agents/
    labi.ts                  # LAbbI System-Prompt + Gemini-Aufruf
  lib/
    pdf/                     # @react-pdf/renderer Dokument-Templates
    gemini.ts                # Gemini-Client (initialisiert mit API-Key)
  store/
    useLabStore.ts           # Zustand: aktiver Step, gewählte Module, Session-ID
scripts/
  seed.ts                    # Einmalig: 116 ContentItems aus Excel → Supabase
```

---

## Naming-Konventionen

- Komponenten: `.tsx`-Dateien, PascalCase (z.B. `ResultCard.tsx`, `ModuleChips.tsx`)
- Server Actions: camelCase in `src/actions/` (z.B. `createResearchSession`)
- Hooks: `use`-Prefix (z.B. `useLabStore.ts`)
- Server Components und Client Components immer markieren (`'use server'` / `'use client'`)
- Agenten: camelCase in `src/agents/` (z.B. `labi.ts`)

---

## TypeScript-Regeln

- Kein `any` — bei unvermeidlich: `unknown` + Type-Guard
- Kein `as SomeType` ohne Validierung (Zod oder Type-Guard)
- Return-Types bei öffentlichen Funktionen explizit angeben
- `interface` für erweiterbare Objekte, `type` für Unions
- `satisfies` statt `as` wenn möglich
- Keine `!` (non-null assertion) ohne erklärendem Kommentar

---

## Error-Handling

**API-Antwortformat**

Erfolg: `{ data: T, error: null }`
Fehler: `{ data: null, error: { code: string, message: string } }`

**Fehlercodes**

`NOT_FOUND`, `VALIDATION_ERROR`, `AI_ERROR`, `INTERNAL_ERROR`

**Regeln**

- Fehler nie still schlucken — loggen oder weiterwerfen
- `try/catch` in Services, Route-Handler leiten weiter
- Stack-Traces nie an den Client senden
- KI-API-Fehler (Gemini) immer mit eigenem Fehlercode `AI_ERROR` wrappen

---

## Performance

- Kein N+1: Joins statt Schleifen mit Einzel-Queries
- Pagination bei allen Listen (limit=50, cursor-basiert)
- Nur benötigte Spalten selektieren
- Keine synchronen Operationen im Request-Handler
- LAbbI-Antworten streamen (`StreamingTextResponse`) — nie auf komplettes Ergebnis warten lassen

---

## Dependency-Philosophie

- So wenig Pakete wie möglich
- Erst prüfen: Node.js built-in? Next.js-Bordmittel? Browser-API?
- Neue Dependency nur wenn: aktiv gewartet, >100k Downloads/Woche, nicht in 50 Zeilen selbst machbar

---

## Sicherheit (Pflicht — keine Ausnahmen)

**Diese Regeln gelten absolut und ohne Ausnahme bei jeder Änderung, jedem Commit und jeder neuen Funktion.**

### Software-Versionen
- Immer die neueste **stabile** Version verwenden — PostgreSQL, Node.js, Next.js, alle npm-Pakete
- `npm audit` vor jedem Commit ausführen — keine bekannten Schwachstellen (Severity: moderate+) tolerieren
- Abhängigkeiten regelmäßig mit `npm outdated` prüfen und aktualisieren
- Veraltete Pakete (EOL) sofort ersetzen — kein "wird schon gehen"

### IT-Sicherheit (OWASP Top 10)
- **SQL-Injection**: Niemals rohe SQL-Strings — ausschließlich Drizzle ORM mit parametrisierten Queries
- **XSS**: Kein User-Content in `innerHTML`, `dangerouslySetInnerHTML` ist verboten ohne explizite Sanitierung
- **CSRF**: Next.js Server Actions haben eingebauten CSRF-Schutz — niemals umgehen
- **Sensitive Data Exposure**: API-Keys und DB-Credentials ausschließlich als Umgebungsvariablen — nie im Code oder Git
- **Security Misconfiguration**: HTTP-Security-Header (CSP, HSTS, X-Frame-Options) in `next.config.ts` setzen
- **Rate Limiting**: Alle öffentlichen Endpunkte (besonders `/api/labi/stream`) rate-limiten
- **Prompt Injection**: LAbbI-System-Prompt niemals durch User-Input überschreibbar machen
- **Dependency Confusion**: Nur verifizierte npm-Pakete mit >100k Downloads/Woche

### Datenschutz (DSGVO / GDPR)
- Keine personenbezogenen Daten ohne Rechtsgrundlage speichern
- ResearchSessions: keine IP-Adressen, keine Nutzer-IDs ohne explizite Einwilligung
- Logs (Pino): keine personenbezogenen Daten in Log-Ausgaben
- LAbbI-Gespräche: nicht persistent speichern ohne Einwilligung
- Externe Dienste (Google Gemini API): keine personenbezogenen Daten in Prompts übermitteln
- Vor dem Launch: Datenschutzerklärung und Impressum einbinden (Pflicht nach TMG/DSGVO)

### Urheberrecht (Copyright)
- Alle eingebundenen Inhalte (Texte, Bilder, Icons) müssen lizenziert oder selbst erstellt sein
- BaWü-Design-Assets: Lizenz des Landes Baden-Württemberg prüfen und einhalten
- ContentItems: nur Quellen mit öffentlichem Zugang oder klarer Lizenz eintragen
- Keine Inhalte Dritter ohne Attribution übernehmen
- KI-generierte Inhalte (LAbbI) klar als KI-generiert kennzeichnen

### Rechtliches
- Impressumspflicht: Vor dem Launch Impressum einbinden (§ 5 TMG)
- Barrierefreiheit: WCAG 2.1 AA anstreben — Pflicht für öffentliche Bildungsangebote in BaWü (BITV 2.0)
- Gemini API Nutzungsbedingungen von Google einhalten

---

## Pflicht-Checkliste (jede neue Route / jeder neue Agenten-Aufruf)

- [ ] Server Action / Route Handler: Eingaben mit Zod validiert
- [ ] DB-Felder explizit gemappt, kein ganzes DB-Objekt an den Client
- [ ] Server Actions geben `{ data, error }` zurück, nie throw zum Client
- [ ] Fehler werden mit Pino geloggt
- [ ] Kein User-Content in `innerHTML`
- [ ] Keine ungenutzten oder widersprüchlichen Tailwind-Klassen (Lint muss durchlaufen)
- [ ] SonarJS-Warnungen bei `cognitive-complexity` und `duplicate-code` behoben
- [ ] LAbbI-Antworten werden gestreamt, nicht gepuffert
- [ ] `npm audit` ausgeführt — keine unbehandelten Schwachstellen (moderate+)
- [ ] Keine personenbezogenen Daten in Logs oder Gemini-Prompts
- [ ] Security-Header in `next.config.ts` aktiv (CSP, HSTS, X-Frame-Options)
- [ ] Rate Limiting an öffentlichen Endpunkten aktiv

---

## Design

- **Thema**: BaWü Landesdesign — wissenschaftlich, klar, produktiv
- **Primärfarbe**: `#2A2623` (BaWü Schwarz — Navigation, Hero, Überschriften)
- **Akzentfarbe**: `#FFFC00` (BaWü Gelb — CTAs, aktive Elemente, Ticker)
- **Hintergrund**: `#F4F3F3` (BaWü Gray-1)
- **Grau-Palette**: Gray-1 `#F4F3F3` · Gray-2 `#E4E0E0` · Gray-3 `#BBB6B5` · Gray-4 `#918C8C` · Gray-5 `#6D6766` · Gray-6 `#47403C`
- **Modul-Farben**: M1 `#309AAF` · M2 `#68108C` · M3 `#DD6F06` · M4 `#FD4D4D` · M5 `#609D0F` · M6 `#C761EC` · M7 `#508CF1` · M8 `#094954`
- SVG-Icons, keine Emojis
- Modals statt Slide-Ins, ESC schließt alles
- Form-Labels: normale Schreibweise (kein ALL CAPS)
- LAbbI hat immer einen festen Platz im UI (z.B. untere rechte Ecke oder Seitenleiste) — kein Pop-up das den Content verdeckt

---

## KI-Agentin LAbbI

LAbbI ist die zentrale Agentin der App. Sie basiert auf der Google Gemini API.

**Verhalten:**
- Begrüßt neue Nutzer freundlich und erklärt die App kurz
- Begleitet durch alle 3 Schritte im KI-Labor
- Antwortet auf Deutsch, wissenschaftlich aber verständlich
- Kann Inhalte aus der Wissensdatenbank erklären, zusammenfassen und einordnen

**Technische Regeln:**
- LAbbI-Antworten immer streamen — nie warten lassen
- System-Prompt in `src/server/agents/labi.ts` definiert und versioniert
- Kein Prompt-Text hardcoded in Komponenten — immer aus dem Agenten-Modul

---

## Wissensdatenbank (Inhalte)

Alle Inhalte werden **manuell vom User gepflegt** — keine automatische Suche.

**Admin-Formular** (geschützt, nur intern):
- Neuen Eintrag hinzufügen: Titel, URL, Quelle, Typ, Datum, Sprache, Modulzuordnung, Zusammenfassung
- Bewertung: 1–5 Sterne (vom User vergeben)
- Duplikat-Schutz: URL muss eindeutig sein

**Startseite zeigt:**
- Wissensdatenbank-Tabelle mit Filter nach Modul, Typ, Sprache
- Breaking-News-Ticker mit den neuesten Einträgen

---

## Entwicklungs-Workflow: Superpowers

Dieses Projekt nutzt das Superpowers-Plugin als Entwicklungsmethodik.

**Installation:** `/plugin install superpowers@claude-plugins-official`

Superpowers steuert den Ablauf:
- Brainstorming → Design-Dokument mit dem User abstimmen
- Plan schreiben → Aufgaben in 2–5 Minuten-Häppchen
- Test-Driven Development → RED-GREEN-REFACTOR, immer
- Subagent-Entwicklung → jede Aufgabe wird von einem frischen Subagent bearbeitet
- Code Review → zwischen den Aufgaben, blockiert bei kritischen Problemen
- Branch abschließen → Tests verifizieren, Merge/PR entscheiden

**Projekt-spezifische Regeln (gelten ZUSÄTZLICH zu Superpowers):**

Beim Coden:
- Neue Datei anlegen wenn eine bestehende über 300 Zeilen wächst
- Tests für KI-Agenten-Logik und DB-Schreiboperationen sind Pflicht
- SonarJS-Warnungen vor Commit beheben (besonders `cognitive-complexity`)
- Tailwind-Klassen müssen durch Lint laufen — keine ungenutzten oder widersprüchlichen Klassen
- LAbbI-Antworten immer auf Streaming ausgelegt

Nach dem Coden:
- Build + Lint + SonarJS laufen lassen bevor "fertig" gesagt wird
- Kurzer Selbst-Review: Passt das zur CLAUDE.md?

---

## Was die KI nie tun darf

- Nie fragen ob Probleme behoben werden sollen — sofort fixen
- Nie behaupten etwas funktioniert ohne es geprüft zu haben
- Nie Pakete installieren ohne kurz zu sagen warum kein Bordmittel reicht
- Nie Fehler verschlucken
- Nie Tailwind-Klassen raten — im Zweifel in der Tailwind-Doku nachschlagen
- Nie SonarJS-Warnungen mit Kommentaren unterdrücken ohne Begründung
- Nie LAbbI-Antworten puffern — immer streamen

## Niemals

- Kein `console.log` → immer Pino benutzen
- Kein `any` ohne Kommentar
- Keine `.env` oder Secrets committen
- Keine `sleep()`-Loops
- Keine synchronen File-Operationen im Request-Handler
- Kein Copy-Paste ohne Verstehen
- Keine Stack-Traces an den Client
- Kein `fs.writeFileSync` oder ähnliches — Vercel hat kein dauerhaftes Dateisystem
- Keine veralteten oder EOL-Softwareversionen verwenden — immer neueste stabile Version
- Keine rohen SQL-Strings — immer Drizzle ORM
- Kein `dangerouslySetInnerHTML` ohne Sanitierung
- Keine personenbezogenen Daten ohne Rechtsgrundlage speichern
- Keine Inhalte Dritter ohne Lizenzprüfung einbinden
- Keine bekannten npm-Schwachstellen (moderate+) ignorieren
