# Responsive Design — Design-Spezifikation v2.0

**Datum:** 2026-06-10  
**Autor:** Claude (Sonnet 4.6)  
**Status:** Freigegeben — v2.0 (überarbeitet nach unabhängigem Review)

---

## Ziel

Die gesamte öffentliche Benutzeroberfläche der KI Labor Schule App soll auf Mobilgeräten (ab 320px Breite) vollständig nutzbar sein. Das bestehende Design bleibt unverändert. Nur Layoutstruktur und Abstände werden responsiv gemacht.

---

## Scope

### Im Scope (öffentliche Seiten)

| Datei | Priorität | Problem |
|---|---|---|
| `src/app/page.tsx` | P1 – kritisch | Hero/CTA: feste pixel-grids, inline styles, 48px h1 |
| `src/components/labor/DocPreviewModal.tsx` | P1 – kritisch | 2-Spalten-Grid inline style, kein mobiles Layout |
| `src/components/content/WissensdatenbankTable.tsx` | P1 – kritisch | overflow:hidden blockiert horizontalen Scroll |
| `src/components/content/ModuleGrid.tsx` | P2 – hoch | grid-cols-4 bricht auf Mobile zusammen |
| `src/components/labor/Step1Thema.tsx` | P2 – hoch | 2-Spalten-Grid als Tailwind-Klasse |
| `src/components/labor/Step2Ergebnisse.tsx` | P2 – hoch | 2-Spalten-Grid inline style, sticky mit falschem top-Wert |
| `src/components/labor/Step3Dokument.tsx` | P2 – hoch | 2-Spalten-Grid inline style, sticky mit falschem top-Wert |
| `src/components/labor/LaborClient.tsx` | P2 – hoch | Festes Padding inline |
| `src/components/fortbildner/FortbildnerClient.tsx` | P2 – hoch | 3-Spalten-Tool-Grid inline, festes Padding |
| `src/components/fortbildner/Station1.tsx` | P2 – hoch | 2-Spalten-Grid inline `gridTemplateColumns: '1fr 1fr'` |
| `src/components/fortbildner/Station2.tsx` | P2 – hoch | 2-Spalten-Grid inline (zweimal vorhanden) |
| `src/components/fortbildner/Station3.tsx` | P2 – hoch | 2-Spalten-Grid inline |
| `src/components/labi/SourceChatModal.tsx` | P2 – hoch | `height: '600px'` feste Höhe bricht auf kurzen Screens |
| `src/components/labi/WelcomeModal.tsx` | P3 – mittel | InfoCards: kein Wrap, eng auf Mobile |
| `src/components/layout/Nav.tsx` | P3 – mittel | px-5 zu eng bei Zoom oder weiteren Links |
| `src/components/labor/StepIndicator.tsx` | P3 – mittel | Verbindungslinien und Labels eng bei 320px |
| `src/app/impressum/page.tsx` | P3 – mittel | Festes Padding `64px 48px` |
| `src/app/datenschutz/page.tsx` | P3 – mittel | Festes Padding `64px 48px` |

### Außerhalb des Scope

- Admin-Bereich (`src/app/admin/`, `src/components/admin/`) — bleibt Desktop-only
- PDF-Templates (`src/lib/pdf/`) — kein DOM-Rendering
- `KILaborLightModal.tsx` — bereits `maxWidth: '680px', width: '100%'` → kein Umbau nötig
- `LabiChatModal.tsx` — bereits `maxWidth: '640px', maxHeight: '88vh'` → kein Umbau nötig

---

## Ansatz

**Ansatz: Tailwind-First für Layouts, Inline für Dekoration**

Layout-Properties (display, grid, flex, padding, margin, width) werden zu Tailwind-Klassen mit `md:`-Präfix konvertiert. Dekorative Inline-Styles (background, color, border-radius, box-shadow) bleiben unverändert — sie brauchen keine Breakpoints.

**Kritische Regel:** Wenn eine Inline-Style-Property auf eine Tailwind-Klasse umgestellt wird, muss die Property vollständig aus dem `style={{}}`-Objekt entfernt werden. Inline-Styles überschreiben immer Tailwind-Klassen auf derselben Property.

---

## Breakpoints

Einzige Hauptgrenzlinie: `md` = 768px (Standard-Tailwind v4).

- Ohne Prefix: Mobile (< 768px)
- `md:`: Desktop (≥ 768px)

`sm:` (640px) wird dort verwendet, wo es inhaltlich sinnvoll ist (WelcomeModal InfoCards, Nav-Padding, Fortbildner-Tool-Grid).

---

## Detailspezifikation je Komponente

### `src/app/page.tsx`

**Hero-Section:**
- Grid: `style={{ gridTemplateColumns: '60% 1fr' }}` → Tailwind `grid grid-cols-1 md:grid-cols-[60%_1fr]`
- Padding: `style={{ padding: '56px 64px' }}` → Tailwind `px-4 py-10 md:px-16 md:py-14`
- Inline-Style `padding` und `gridTemplateColumns` vollständig entfernen
- H1 (`fontSize: '48px'`): → `style={{ fontSize: 'clamp(28px, 7vw, 48px)' }}`

**Modul-Section:**
- Padding: `style={{ padding: '56px 64px' }}` → `px-4 py-10 md:px-16 md:py-14`

**Trennlinie (hr):**
- `style={{ margin: '0 64px' }}` → Tailwind `mx-4 md:mx-16`

**Wissensdatenbank-Section:**
- `style={{ padding: '48px 64px' }}` → `px-4 py-10 md:px-16 md:py-12`

**CTA-Block:**
- Äußerer Container: `style={{ margin: '0 64px 56px', display: 'flex' }}` → Tailwind `mx-4 mb-10 md:mx-16 md:mb-14 flex flex-col md:flex-row`
- Linker Teil: `style={{ flex: '0 0 65%' }}` → Tailwind `w-full md:w-[65%]`; Padding `style={{ padding: '44px 48px' }}` → `p-6 md:p-11 md:px-12`
- Rechter Teil (Link): `style={{ flex: '0 0 35%' }}` → Tailwind `w-full md:w-[35%]`; `min-h-[120px] md:min-h-0`
- Pfeil `fontSize: '72px'` → `style={{ fontSize: 'clamp(48px, 10vw, 72px)' }}`

**BriefingHeroCard:**
- Nach Grid-Umbau zu `grid-cols-1`: Card erscheint unter dem Text-Block, volle Breite — kein eigener Umbau nötig

---

### `src/components/content/ModuleGrid.tsx`

- `className="grid grid-cols-4 gap-[14px]"` → `className="grid grid-cols-2 md:grid-cols-4 gap-[14px]"`

---

### `src/components/content/WissensdatenbankTable.tsx`

**Problem:** Container hat `overflow: 'hidden'` (für border-radius) → blockiert horizontalen Scroll.

**Lösung: Zweistufiges Wrapper-Pattern**

```
<div className="overflow-x-auto rounded-[14px]">      ← neuer äußerer Wrapper
  <div style={{ background: ..., borderRadius: '14px', overflow: 'visible', ... }}>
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
- Auf Mobile verkleinert darstellen (nicht ausblenden): Wrapper-div `className="flex justify-center md:block"`, FlaskAnimation `className="scale-75 md:scale-100 origin-center"`
- Begründung: Die Kolben-Animation ist Markenzeichen der App — auf Mobile sichtbar halten, nur kompakter

---

### `src/components/labor/Step2Ergebnisse.tsx`

**Haupt-Grid (inline-style):**
```
// Vorher:
style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '28px', alignItems: 'start' }}

// Nachher: inline-style komplett entfernen, Tailwind-Klassen:
className="flex flex-col md:grid md:grid-cols-[1fr_360px] gap-7 items-start"
```

**WICHTIG — Accessibility:** Kein `flex-col-reverse`. `flex-col-reverse` kehrt die DOM-Reihenfolge um (Tab-Reihenfolge ≠ visuelle Reihenfolge) und bricht Screenreader und Tastaturnavigation. Stattdessen `flex-col`: Sidebar erscheint nach der Quellenlist. Dies entspricht logischer Lesereihenfolge (zuerst Ergebnisse, dann Aktionen).

**Sticky-Sidebar:**
```
// Vorher:
style={{ position: 'sticky', top: '80px', ... }}

// Nachher:
className="md:sticky md:top-[100px]"
// Bestehender Bug behoben: Nav 60px + Ticker 34px + 6px Puffer = 100px (nicht 80px)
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
- `className="overflow-auto p-6 border-b md:border-b-0 md:border-r border-bw-gray2 min-h-0 max-h-[45vh] md:max-h-none"`

**Chat-Panel (rechts / unten):**
- `className="flex flex-col bg-bw-gray1 overflow-hidden flex-1 md:flex-none"`
- Footer-Bereich: `paddingBottom: 'env(safe-area-inset-bottom, 8px)'` hinzufügen (verhindert, dass Input unter virtueller Tastatur verschwindet)

**Modal-Overlay padding:**
- `style={{ padding: '20px' }}` → `style={{ padding: 'clamp(8px, 3vw, 20px)' }}`

---

### `src/components/fortbildner/FortbildnerClient.tsx`

**Seiten-Padding:**
- `style={{ maxWidth: '860px', margin: '0 auto', padding: '40px 48px' }}` → `className="max-w-[860px] mx-auto px-4 py-8 md:px-12 md:py-10"`; style-Attribut entfernen

**Tool-Grid (3 Spalten):**
- `style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}` → `className="grid grid-cols-1 sm:grid-cols-3 gap-[10px]"`

---

### `src/components/fortbildner/Station1.tsx`

**Analyse-Grid (2 Spalten):**
- `style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}` → `className="grid grid-cols-1 md:grid-cols-2 gap-4"`

---

### `src/components/fortbildner/Station2.tsx`

**Beide 2-Spalten-Grids:**
- Beide `style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '...' }}` → jeweils `className="grid grid-cols-1 md:grid-cols-2 gap-[entsprechend]"`

---

### `src/components/fortbildner/Station3.tsx`

**2-Spalten-Grid:**
- `style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '...' }}` → `className="grid grid-cols-1 md:grid-cols-2 gap-[entsprechend]"`

---

### `src/components/labi/SourceChatModal.tsx`

**Feste Höhe (kritisch auf kurzen Screens und Landscape):**
- `height: '600px'` ohne Viewport-Begrenzung ist auf Landscape-Viewports (568×320) ein Problem
- `style={{ ..., height: '600px', maxHeight: '90vh' }}` → `style={{ ..., height: 'min(600px, 85vh)', maxHeight: '90vh' }}`

---

### `src/components/labi/WelcomeModal.tsx`

**InfoCards (3 nebeneinander → untereinander auf Mobile):**
- `style={{ display: 'flex', gap: '10px', marginBottom: '22px' }}` → `className="flex flex-col sm:flex-row gap-[10px] mb-[22px]"`; inline-style entfernen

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

- Verbindungslinie: `className="w-12 h-px mx-3 ..."` → `className="w-6 sm:w-12 h-px mx-1 sm:mx-3 ..."`
- Labels: `className="text-sm font-medium text-bw-gray6"` → `className="text-xs sm:text-sm font-medium text-bw-gray6"`

---

### `src/app/impressum/page.tsx` und `src/app/datenschutz/page.tsx`

- `style={{ maxWidth: '720px', margin: '0 auto', padding: '64px 48px' }}` → `className="max-w-[720px] mx-auto px-4 py-10 md:px-12 md:py-16"`; inline-style entfernen

---

### `src/components/labi/LabiFAB.tsx`

**Safe-Area-Puffer:**
- `className="fixed bottom-20 right-6 z-50 ..."` → `className="fixed bottom-24 right-6 z-50 ..."`
- (96px statt 80px — Puffer gegen iOS Safari Browser-Toolbar)

---

## Bekannte Risiken und Gegenmaßnahmen

| Risiko | Gegenmaßnahme |
|---|---|
| Inline-Style + Tailwind gleichzeitig (Step2/Step3) | Inline-Property vollständig entfernen, BEVOR Tailwind-Klasse hinzugefügt wird |
| `overflow: hidden` blockiert Tabellen-Scroll | Zweistufiges Wrapper-Pattern: äußerer div `overflow-x-auto`, innerer `overflow: visible` |
| `flex-col-reverse` bricht Tab-/Screenreader-Reihenfolge | Kein `flex-col-reverse` — `flex-col` verwenden (DOM-Reihenfolge = visuelle Reihenfolge) |
| Virtuelle Tastatur verdeckt Chat-Input | `env(safe-area-inset-bottom)` am Input-Footer |
| Sticky-Offset falsch (bestehender Bug) | `top: 80px` → `md:top-[100px]` (Nav 60 + Ticker 34 + 6 = 100px) |
| LabiFAB hinter iOS-Toolbar | `bottom-24` statt `bottom-20` |
| `height: 600px` in SourceChatModal auf Landscape | `height: 'min(600px, 85vh)'` |
| React-Remount durch DOM-Strukturänderungen | Nur CSS-Klassen ändern — keine neuen Wrapper-Divs außer dem Tabellen-Pattern. CSS-Änderungen verursachen keinen React-Remount. |
| CLS durch nachträgliches Layout-Shift | Alle Änderungen sind rein CSS/SSR — kein JS-bedingter Layout-Shift. Trotzdem mit Lighthouse messen (Ziel: CLS < 0.1). |

---

## Accessibility-Checkliste (nach dem Umbau)

- [ ] **Tab-Reihenfolge**: Step2Ergebnisse und Step3Dokument: Tab-Fokus folgt visueller Reihenfolge (kein `flex-col-reverse` oder `order-*`)
- [ ] **Screenreader**: VoiceOver (macOS) oder NVDA: Inhalt wird in logischer Reihenfolge vorgelesen
- [ ] **Kontrast**: `text-xs`-Labels im StepIndicator: WCAG 2.1 AA (≥ 4.5:1)
- [ ] **Touch-Zielgröße**: Alle Buttons ≥ 44×44px auf Mobile
- [ ] **Zoom 200%**: App bleibt nutzbar bei 200% Browser-Zoom
- [ ] **Focus-Visible**: Alle interaktiven Elemente haben sichtbaren Fokus-Ring

---

## Pflicht-Testmatrix nach dem Umbau

| Viewport | Orientierung | Startseite | KI-Labor | Fortbildungstools |
|---|---|---|---|---|
| 320px × 568px | Portrait | ✓ | ✓ | ✓ |
| 375px × 812px | Portrait | ✓ | ✓ | ✓ |
| 568px × 320px | Landscape | ✓ | ✓ | ✓ |
| 812px × 375px | Landscape | ✓ | ✓ | ✓ |
| 768px × 1024px | Portrait | ✓ | ✓ | ✓ |
| 1024px × 768px | Landscape | ✓ | ✓ | ✓ |
| 1440px × 900px | Desktop | ✓ | ✓ | ✓ |

**Manuelle Pflicht-Tests:**
- DocPreviewModal + virtuelle Tastatur auf echtem/simuliertem iOS (Landscape + Portrait)
- LabiFAB-Sichtbarkeit bei iOS Safari (Browser-Toolbar)
- Nav bei genau 320px (Logo + 3 Links sichtbar?)
- WissensdatenbankTable Touch-Scroll (kein versehentlicher Page-Scroll)
- Step2/Step3 Sticky nur bei md: aktiv, auf Mobile normal scrollend
- SourceChatModal auf 568×320 Landscape: `min(600px, 85vh)` greift, kein Overflow
- CLS-Messung mit Lighthouse (Zielwert: < 0.1)

---

## Agenten-Strategie (Parallelisierung)

| Block | Dateien | Abhängigkeiten |
|---|---|---|
| A — Startseite | `page.tsx`, `ModuleGrid.tsx`, `WissensdatenbankTable.tsx` | keine |
| B — Shared Layout | `Nav.tsx`, `WelcomeModal.tsx`, `LaborClient.tsx`, `StepIndicator.tsx`, `impressum/page.tsx`, `datenschutz/page.tsx`, `LabiFAB.tsx`, `SourceChatModal.tsx` | keine |
| C — KI-Labor Steps | `Step1Thema.tsx`, `Step2Ergebnisse.tsx`, `Step3Dokument.tsx` | LaborClient (Block B) muss fertig sein |
| D — Modal + Fortbildner | `DocPreviewModal.tsx`, `FortbildnerClient.tsx`, `Station1.tsx`, `Station2.tsx`, `Station3.tsx` | keine |

Blöcke A, B, D können parallel gestartet werden. Block C startet nach Block B.

---

## Nach dem Umbau

1. `npm run build` — muss fehlerfrei durchlaufen
2. `npm run lint` — keine neuen Fehler (Tailwind-Plugin-Warnings für custom tokens sind bekannt und akzeptiert)
3. Screenshots bei allen 7 Test-Viewports
4. Accessibility-Checkliste vollständig abhaken
5. CLS-Messung mit Lighthouse

---

## Phase 2 (nicht in diesem Sprint)

- Alle verbleibenden Inline-Styles vollständig zu Tailwind-Klassen migrieren (Style-Konsolidierung)
- Fluid Typography mit `clamp()` für alle Schriftgrößen > 20px
- Navigation: Hamburger-Menü evaluieren wenn mehr als 4 Links hinzukommen
- WissensdatenbankTable: Card-Layout als Alternative auf Mobile evaluieren
