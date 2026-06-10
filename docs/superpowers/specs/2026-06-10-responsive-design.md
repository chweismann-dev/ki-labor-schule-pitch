# Responsive Design — Design-Spezifikation

**Datum:** 2026-06-10  
**Autor:** Claude (Sonnet 4.6)  
**Status:** Freigegeben  

---

## Ziel

Die gesamte öffentliche Benutzeroberfläche der KI Labor Schule App soll auf Mobilgeräten (ab 320px Breite) vollständig nutzbar sein. Das bestehende Design bleibt unverändert. Nur Layoutstruktur und Abstände werden responsiv gemacht.

---

## Scope

### Im Scope (öffentliche Seiten)

| Datei | Priorität |
|---|---|
| `src/app/page.tsx` | P1 – kritisch |
| `src/components/labor/DocPreviewModal.tsx` | P1 – kritisch |
| `src/components/content/WissensdatenbankTable.tsx` | P1 – kritisch |
| `src/components/content/ModuleGrid.tsx` | P2 – hoch |
| `src/components/labor/Step1Thema.tsx` | P2 – hoch |
| `src/components/labor/Step2Ergebnisse.tsx` | P2 – hoch |
| `src/components/labor/Step3Dokument.tsx` | P2 – hoch |
| `src/components/labor/LaborClient.tsx` | P2 – hoch |
| `src/components/fortbildner/FortbildnerClient.tsx` | P2 – hoch |
| `src/components/labi/WelcomeModal.tsx` | P3 – mittel |
| `src/components/layout/Nav.tsx` | P3 – mittel |
| `src/components/labor/StepIndicator.tsx` | P3 – mittel |
| `src/app/impressum/page.tsx` | P3 – mittel |
| `src/app/datenschutz/page.tsx` | P3 – mittel |

### Außerhalb des Scope

- Admin-Bereich (`src/app/admin/`, `src/components/admin/`) — bleibt Desktop-only
- PDF-Templates (`src/lib/pdf/`) — kein DOM-Rendering
- Fortbildner Stations 1–3 — werden im Modal angezeigt, werden scrollbar

---

## Ansatz

**Ansatz: Tailwind-First für Layouts, Inline für Dekoration**

Layout-Properties (display, grid, flex, padding, margin, width) werden zu Tailwind-Klassen mit `md:`-Präfix konvertiert. Dekorative Inline-Styles (background, color, border-radius, box-shadow, font-size) bleiben unverändert — sie brauchen keine Breakpoints.

**Kritische Regel:** Wenn ein Inline-Style-Property auf eine Tailwind-Klasse umgestellt wird, muss die Property vollständig aus dem `style={{}}`-Objekt entfernt werden. Inline-Styles überschreiben immer Tailwind-Klassen.

---

## Breakpoints

Einzige verwendete Grenzlinie: `md` = 768px (Standard-Tailwind v4).

- Ohne Prefix: Mobile (< 768px)
- `md:`: Desktop (≥ 768px)

`sm:` (640px) wird nur dort verwendet, wo es inhaltlich sinnvoll ist (z.B. Nav-Padding).

---

## Detailspezifikation je Komponente

### `src/app/page.tsx`

**Hero-Section:**
- Grid: `style={{ gridTemplateColumns: '60% 1fr' }}` → Tailwind `grid grid-cols-1 md:grid-cols-[60%_1fr]`
- Padding: `style={{ padding: '56px 64px' }}` → Tailwind `px-4 py-10 md:px-16 md:py-14`
- Inline-Style `padding` und `gridTemplateColumns` vollständig entfernen

**Modul-Section:**
- Padding: `style={{ padding: '56px 64px' }}` → `px-4 py-10 md:px-16 md:py-14`

**Trennlinie (hr):**
- `style={{ margin: '0 64px' }}` → Tailwind `mx-4 md:mx-16`

**Wissensdatenbank-Section:**
- `style={{ padding: '48px 64px' }}` → `px-4 py-10 md:px-16 md:py-12`

**CTA-Block:**
- Äußerer Container: `style={{ margin: '0 64px 56px', display: 'flex' }}` → Tailwind `mx-4 mb-10 md:mx-16 md:mb-14 flex flex-col md:flex-row`
- Linker Teil: `style={{ flex: '0 0 65%' }}` → Tailwind `w-full md:w-[65%]`; Padding `style={{ padding: '44px 48px' }}` → `p-6 md:p-11 md:px-12`
- Rechter Teil (Link): `style={{ flex: '0 0 35%' }}` → Tailwind `w-full md:w-[35%]`; Mindesthöhe `min-h-[120px] md:min-h-0`
- Pfeil `fontSize: '72px'` → inline conditional: auf Mobile 48px, ab md 72px → `style={{ fontSize: 'clamp(48px, 10vw, 72px)' }}`

**BriefingHeroCard (rechte Spalte im Hero):**
- Keine eigenen Breiten-Constraints — passt sich automatisch an
- Nach Grid-Umbau zu `grid-cols-1` auf Mobile: Card erscheint unter dem Text-Block, volle Breite ✓
- Kein Umbau nötig

---

### `src/components/content/ModuleGrid.tsx`

- `className="grid grid-cols-4 gap-[14px]"` → `className="grid grid-cols-2 md:grid-cols-4 gap-[14px]"`

---

### `src/components/content/WissensdatenbankTable.tsx`

**Problem:** Container hat `overflow: 'hidden'` (für border-radius) → blockiert horizontalen Scroll.

**Lösung: Zweistufiges Wrapper-Pattern**

```
<div className="overflow-x-auto rounded-[14px]">      ← neuer äußerer Wrapper
  <div style={{ background: ..., borderRadius: '14px', overflow: 'visible' ... }}>
    <table style={{ width: '100%', minWidth: '640px' }}>  ← min-width hinzufügen
```

- Äußerer Wrapper: `overflow-x-auto rounded-[14px]`
- Innerer Container: `overflow: 'hidden'` → `overflow: 'visible'` (border-radius kommt vom äußeren Wrapper)
- Tabelle: `minWidth: '640px'` hinzufügen

---

### `src/components/labor/LaborClient.tsx`

- `className="px-12 py-10 max-w-7xl mx-auto"` → `className="px-4 py-6 md:px-12 md:py-10 max-w-7xl mx-auto"`

---

### `src/components/labor/Step1Thema.tsx`

**Grid:**
- `className="grid grid-cols-[1fr_260px] gap-8 items-start"` → `className="grid grid-cols-1 md:grid-cols-[1fr_260px] gap-8 items-start"`

**FlaskAnimation (rechte Spalte):**
- Wrapper-div um `<FlaskAnimation>`: `className="hidden md:block"`
- Begründung: Kolben ist visuelle Metapher, kein Aktions-Element — auf Mobile entbehrlich

---

### `src/components/labor/Step2Ergebnisse.tsx`

**Haupt-Grid (inline-style):**
```
// Vorher:
style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '28px', alignItems: 'start' }}

// Nachher: inline-style komplett entfernen, Tailwind-Klassen:
className="flex flex-col-reverse md:grid md:grid-cols-[1fr_360px] gap-7 items-start"
```

`flex-col-reverse`: Sidebar (Auswahl-Counter + CTA) erscheint auf Mobile **oben** — der primäre Aktions-CTA ("Dokument erstellen →") ist sofort sichtbar, ohne scrollen zu müssen.

**Sticky-Sidebar:**
```
// Vorher:
style={{ position: 'sticky', top: '80px', ... }}

// Nachher:
className="md:sticky md:top-[100px]"
// (top-Wert korrigiert: Nav 60px + Ticker 34px + 6px Puffer = 100px)
// Inline-Style position + top vollständig entfernen
```

---

### `src/components/labor/Step3Dokument.tsx`

**Haupt-Grid:**
```
// Vorher:
style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '28px', alignItems: 'start' }}

// Nachher: inline-style entfernen, Tailwind:
className="flex flex-col md:grid md:grid-cols-[1fr_360px] gap-7 items-start"
```

**Sticky-Sidebar:**
```
// Vorher:
style={{ position: 'sticky', top: '80px', ... }}

// Nachher:
className="md:sticky md:top-[100px]"
```

---

### `src/components/labor/DocPreviewModal.tsx`

**Modal-Body (Grid → gestapelt, Option A):**
```
// Vorher:
style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 340px', overflow: 'hidden', minHeight: 0 }}

// Nachher: inline-style entfernen, Tailwind:
className="flex flex-col md:grid md:grid-cols-[1fr_340px] overflow-hidden min-h-0 flex-1"
```

**Preview-Panel (links / oben):**
- Auf Mobile: `max-h-[45vh] overflow-auto` damit Preview nicht den gesamten Viewport einnimmt
- `className="overflow-auto md:overflow-auto p-6 border-b md:border-b-0 md:border-r border-bw-gray2 min-h-0 max-h-[45vh] md:max-h-none"`

**Chat-Panel (rechts / unten):**
- `className="flex flex-col bg-bw-gray1 overflow-hidden flex-1 md:flex-none"`
- Footer-Bereich: `paddingBottom: 'env(safe-area-inset-bottom, 8px)'` hinzufügen (verhindert, dass Input unter virtueller Tastatur verschwindet)

**Modal-Overlay padding:**
- `style={{ padding: '20px' }}` → auf Mobile: `padding: '8px'` → `style={{ padding: 'clamp(8px, 3vw, 20px)' }}`

---

### `src/components/fortbildner/FortbildnerClient.tsx`

**Seiten-Padding:**
- `style={{ maxWidth: '860px', margin: '0 auto', padding: '40px 48px' }}` → Tailwind auf dem div: `className="max-w-[860px] mx-auto px-4 py-8 md:px-12 md:py-10"`; `style`-Attribut entfernen

**Tool-Grid (3 Spalten):**
- `style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}` → inline-style entfernen, Tailwind: `className="grid grid-cols-1 sm:grid-cols-3 gap-[10px]"`

---

### `src/components/labi/WelcomeModal.tsx`

**InfoCards (3 nebeneinander → untereinander auf Mobile):**
- `style={{ display: 'flex', gap: '10px', marginBottom: '22px' }}` → Tailwind: `className="flex flex-col sm:flex-row gap-[10px] mb-[22px]"`; inline-style entfernen

**Header-Padding:**
- `style={{ padding: '32px 32px 28px' }}` → `style={{ padding: 'clamp(20px, 5vw, 32px)' }}`

**Body-Padding:**
- `style={{ padding: '24px 28px 28px' }}` → `style={{ padding: 'clamp(16px, 5vw, 28px)' }}`

---

### `src/components/layout/Nav.tsx`

**Link-Padding:**
- `className="... px-5 ..."` → `className="... px-2 sm:px-5 ..."` (alle 3 Links)

**Logo-Breite begrenzen:**
- `className="h-[34px] w-auto"` → `className="h-[34px] w-auto max-w-[100px] sm:max-w-none"`

---

### `src/components/labor/StepIndicator.tsx`

**Label-Text bei engen Viewports:**
- Verbindungslinie: `className="w-12 h-px mx-3 ..."` → `className="w-6 sm:w-12 h-px mx-1 sm:mx-3 ..."`
- Labels: `className="text-sm font-medium text-bw-gray6"` → `className="text-xs sm:text-sm font-medium text-bw-gray6"`

---

### `src/app/impressum/page.tsx` und `src/app/datenschutz/page.tsx`

- `style={{ maxWidth: '720px', margin: '0 auto', padding: '64px 48px' }}` → Tailwind: `className="max-w-[720px] mx-auto px-4 py-10 md:px-12 md:py-16"`; inline-style entfernen

---

### `src/components/labi/LabiFAB.tsx`

**Safe-Area-Puffer:**
- `className="fixed bottom-20 right-6 z-50 ..."` → `className="fixed bottom-24 right-6 z-50 ..."`  
- (96px statt 80px — Puffer gegen iOS Safari Browser-Toolbar)

---

## Bekannte Risiken und Gegenmaßnahmen

| Risiko | Gegenmaßnahme |
|---|---|
| Inline-Style + Tailwind gleichzeitig (Step2/Step3) | Inline-Style-Properties vollständig entfernen vor Tailwind-Klasse |
| `overflow: hidden` blockiert Tabellen-Scroll | Wrapper-Pattern (äußerer div overflow-x-auto, innerer visible) |
| Virtuelle Tastatur verdeckt Chat-Input (Modal) | `env(safe-area-inset-bottom)` am Footer |
| Sticky-Offset falsch (bestehender Bug) | `top: 80px` → `md:top-[100px]`, sticky nur ab md |
| FlaskAnimation unter Formular | `hidden md:block` auf Flask-Container |
| LabiFAB hinter iOS-Toolbar | `bottom-24` statt `bottom-20` |

---

## Pflicht-Testmatrix nach dem Umbau

| Viewport | Startseite | KI-Labor | Fortbildungstools |
|---|---|---|---|
| 320px × 568px | ✓ | ✓ | ✓ |
| 375px × 812px | ✓ | ✓ | ✓ |
| 768px × 1024px | ✓ | ✓ | ✓ |
| 1024px × 768px | ✓ | ✓ | ✓ |
| 1440px × 900px | ✓ | ✓ | ✓ |

**Manuelle Pflicht-Tests (können nicht automatisiert werden):**
- DocPreviewModal + virtueller Keyboard auf echtem/simuliertem iOS
- LabiFAB Sichtbarkeit bei iOS Safari
- Nav bei genau 320px
- WissensdatenbankTable Touch-Scroll
- Step2/Step3 Sticky-Verhalten nach Umbau

---

## Agenten-Strategie (Parallelisierung)

Die Aufgaben werden in 4 unabhängige Blöcke aufgeteilt, die von Subagenten parallel bearbeitet werden können:

| Block | Dateien | Abhängigkeiten |
|---|---|---|
| A — Startseite | `page.tsx`, `ModuleGrid.tsx`, `WissensdatenbankTable.tsx` | keine |
| B — Shared Layout | `Nav.tsx`, `WelcomeModal.tsx`, `LaborClient.tsx`, `StepIndicator.tsx`, `impressum/page.tsx`, `datenschutz/page.tsx`, `LabiFAB.tsx` | keine |
| C — KI-Labor Steps | `Step1Thema.tsx`, `Step2Ergebnisse.tsx`, `Step3Dokument.tsx` | LaborClient (Block B) muss fertig sein |
| D — Modal + Fortbildner | `DocPreviewModal.tsx`, `FortbildnerClient.tsx` | keine |

Blöcke A, B, D können parallel gestartet werden. Block C startet nach Block B.

---

## Nach dem Umbau

1. `npm run build` — muss fehlerfrei durchlaufen
2. `npm run lint` — keine neuen Fehler (Tailwind-Plugin-Warnings für custom tokens sind bekannt und akzeptiert)
3. Screenshots bei allen 5 Test-Viewports
4. Manuelle Tests der 5 kritischen Bereiche
