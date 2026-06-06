# KI-Labor & Fortbildner — Design-Spec

**Datum:** 2026-06-06  
**Status:** Approved  
**Scope:** Vollständige Überarbeitung KI-Labor (Schritte 1–3) + neue Seite `/fortbildner`

---

## Überblick

Das KI-Labor wird wissenschaftlicher, funktioneller und eleganter. Forscher und Fortbildner erhalten neue Werkzeuge: Quellenauswahl per Checkbox, Filterung, Sortierung, LAbbI-Kommentare je Quelle, Lückenanalyse und erweiterte Dokumenttypen. Die neue Seite `/fortbildner` bietet drei thematische Stationen mit je einem KI-gestützten Prompt-Generator.

---

## Architektur-Entscheidungen

- **Zustand Store** erweitert um `selectedItemIds: string[]`, `sortBy`, `filterKategorie`, `filterMaterialform`, `filterMinSterne`
- **Step 2 Layout**: 2-Spalten — breite linke Spalte (Quellen-Liste) + sticky rechte Sidebar (Auswahl + LAbbI)
- **LAbbI-Kommentar pro Quelle**: eigener `useLabiChat`-Aufruf per Karte, on-demand aktivierbar
- **Fortbildner-Seite**: Server Component + Client-Abschnitte, drei Akkordeon-Stationen, je mit Prompt-Generator (Client-seitig mit Zustand)

---

## KI-Labor Schritt 1 — Thema & Module

**Änderungen:**
- `thema`-Feld optional — Button aktiv sobald ≥1 Modul gewählt
- Schnell-Toggle „Alle Module" — setzt alle 8 oder hebt Auswahl auf
- LAbbI schlägt Themen vor während getippt wird (debounced, 600ms)
- Flask-Animation bleibt, füllt sich mit Modul-Auswahl

**Datenfluss:** `thema` bleibt leer → `createResearchSession` sendet `thema: ''` → erlaubt

---

## KI-Labor Schritt 2 — Quellenauswahl

**Layout:** `grid-cols-[1fr_360px]` — linke Spalte scrollt, rechte Sidebar sticky

**Linke Spalte — Quellen-Liste:**
- Checkbox pro Karte (Auswahl für Dokument)
- Sort-Dropdown: Sterne ↓, Modul A–Z, Materialform, Quelle A–Z
- Filter-Leiste: Kategorie (alle/Handlungsrahmen/Evidenzbasiert/…), Materialform, Min-Sterne
- APA-7-Kopierbutton pro Karte (Clipboard API)
- LAbbI-Relevanzkommentar-Button pro Karte — on-demand, streamed

**Rechte Sidebar (sticky):**
- Auswahlzähler: „12/28 Quellen · 4 Module"
- Liste ausgewählter Quellen (Titel-Vorschau, ×-Button)
- LAbbI-Lückenanalyse-Button (analysiert gewählte Module vs. alle 8)
- „Dokument erstellen →"-Button

---

## KI-Labor Schritt 3 — Dokument

**Änderungen:**
- Vorschau der ausgewählten Quellen (scrollbare Liste)
- LAbbI generiert Einleitungstext (streaming, direkt editierbar im Textarea)
- Dokumenttypen: Literaturübersicht · OnePager · Fortbildungsplan (neu)
- Download-Button erst nach Typ-Wahl aktiv

**PDF-Endpunkt:** `/api/pdf` — bereits vorhanden, `typ: 'Fortbildungsplan'` neu

---

## Neue Seite `/fortbildner`

**Nav-Link:** „Fortbildner" zwischen KI-Labor und Ende

**3 Stationen — Akkordeon-Layout:**

### Station 1 — Quellenanalyse
- LAbbI: „Was sagen die Quellen?" (basierend auf ausgewählten Quellen aus Store)
- Diskussionsfragen generieren
- Quellen-Clustering nach Thema
- **Prompt-Generator:** Eingabe Kontext → LAbbI erzeugt Analyse-Prompts für eigene KI-Tools

### Station 2 — Materialien erstellen
- Fortbildungsplan-PDF: KI-generierte Lernziele + Zeitplanung
- Teilnehmer-Handout generieren
- **Prompt-Generator:** Eingabe Zielgruppe + Dauer → Prompts für Fortbildungsmaterial

### Station 3 — In der Fortbildung
- Lernziel-Generator (SMART-Format)
- Evaluationsbogen-Generator
- Präsentationsmodus (Vollbild, minimales UI)
- **Prompt-Generator:** Eingabe Szenario → Prompts für Workshop-Aktivitäten

---

## Technische Umsetzung

| Komponente | Datei | Typ |
|---|---|---|
| Store-Erweiterung | `src/store/useLabStore.ts` | Client |
| Step1Thema | `src/components/labor/Step1Thema.tsx` | Client |
| Step2Ergebnisse | `src/components/labor/Step2Ergebnisse.tsx` | Client |
| Step3Dokument | `src/components/labor/Step3Dokument.tsx` | Client |
| FortbildnerClient | `src/components/fortbildner/FortbildnerClient.tsx` | Client |
| Station1Quellenanalyse | `src/components/fortbildner/Station1.tsx` | Client |
| Station2Materialien | `src/components/fortbildner/Station2.tsx` | Client |
| Station3Live | `src/components/fortbildner/Station3.tsx` | Client |
| PromptGenerator | `src/components/fortbildner/PromptGenerator.tsx` | Client |
| /fortbildner Route | `src/app/fortbildner/page.tsx` | Server |

---

## Sicherheit & Qualität

- Zod-Validierung an jedem neuen API-Aufruf
- Kein `dangerouslySetInnerHTML` — LAbbI-Text als plain whitespace-pre-wrap
- Clipboard-API nur bei HTTPS / localhost
- Keine personenbezogenen Daten in Gemini-Prompts
- KI-generierte Inhalte immer mit Disclaimer gekennzeichnet
