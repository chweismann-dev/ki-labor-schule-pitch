# KI-Labor UX-Verbesserungen – Implementierungsplan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** UX-Verbesserungen in den drei KI-Labor-Schritten: erklärende Überschriften, Flask-Fill durch Text-Input, Label-Änderung in Step 1, KI-Kontext in Step 2, LAbbI-Spinner für alle KI-Wartezustände, Layout-Fix im DocPreviewModal.

**Architecture:** Vier unabhängige Änderungen an bestehenden Komponenten plus eine neue UI-Komponente (`LabiSpinner`). Keine neuen Routen oder DB-Änderungen. Alle Änderungen sind rein client-seitig.

**Tech Stack:** Next.js 14 App Router, TypeScript, Tailwind/Inline-Styles, React, Zustand (useLabStore)

---

## File Map

| Aktion | Datei | Zweck |
|--------|-------|-------|
| Neu erstellen | `src/components/ui/LabiSpinner.tsx` | Wiederverwendbarer KI-Ladespinner |
| Modifizieren | `src/components/labor/Step1Thema.tsx` | Heading, Flask-Fill-Formel, Label-Änderung, Spinner |
| Modifizieren | `src/components/labor/Step2Ergebnisse.tsx` | Heading, Thema-Kontext-Chip, Disclaimer, Spinner |
| Modifizieren | `src/components/labor/DocPreviewModal.tsx` | Layout-Fix (height), Spinner, Tabellen-Spaltenbreiten |

---

## Task 1: `LabiSpinner`-Komponente erstellen

**Files:**
- Create: `src/components/ui/LabiSpinner.tsx`

- [ ] **Step 1: Komponente erstellen**

Erstelle `src/components/ui/LabiSpinner.tsx` mit folgendem Inhalt:

```tsx
interface LabiSpinnerProps {
  label?: string
  size?: 'sm' | 'md'
}

export function LabiSpinner({ label = 'LAbbI denkt…', size = 'md' }: LabiSpinnerProps) {
  const dim = size === 'sm' ? 36 : 52
  const iconSize = size === 'sm' ? 13 : 18
  const r = size === 'sm' ? 15 : 22
  const cx = dim / 2
  const circumference = 2 * Math.PI * r
  const dashArray = `${circumference * 0.28} ${circumference * 0.72}`

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
      <div style={{ position: 'relative', width: dim, height: dim }}>
        {/* Track ring */}
        <svg
          style={{ position: 'absolute', inset: 0 }}
          width={dim}
          height={dim}
          viewBox={`0 0 ${dim} ${dim}`}
          aria-hidden="true"
        >
          <circle cx={cx} cy={cx} r={r} fill="none" stroke="#E4E0E0" strokeWidth="2.5" />
        </svg>
        {/* Spinning arc */}
        <svg
          style={{ position: 'absolute', inset: 0, animation: 'labi-spin 1.1s linear infinite' }}
          width={dim}
          height={dim}
          viewBox={`0 0 ${dim} ${dim}`}
          aria-hidden="true"
        >
          <circle
            cx={cx}
            cy={cx}
            r={r}
            fill="none"
            stroke="#FFFC00"
            strokeWidth="2.5"
            strokeDasharray={dashArray}
            strokeLinecap="round"
            transform={`rotate(-90 ${cx} ${cx})`}
          />
        </svg>
        {/* LAbbI icon centre */}
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 24 24"
            fill="none"
            stroke="#2A2623"
            strokeWidth="2.5"
            strokeLinecap="round"
          >
            <path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7z" />
            <circle cx="12" cy="9" r="2.5" />
          </svg>
        </div>
      </div>
      {label && (
        <p style={{ fontSize: size === 'sm' ? '11px' : '12px', color: '#6D6766', margin: 0 }}>
          {label}
        </p>
      )}
      <style>{`
        @keyframes labi-spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}
```

- [ ] **Step 2: Visuell prüfen (kein Test nötig – reine UI-Komponente)**

Stelle sicher dass die Datei korrekt gespeichert wurde und kein TypeScript-Fehler vorliegt:
```powershell
npx tsc --noEmit 2>&1 | Select-String "LabiSpinner"
```
Erwartetes Ergebnis: keine Ausgabe (= keine Fehler)

- [ ] **Step 3: Commit**

```powershell
git add src/components/ui/LabiSpinner.tsx
git commit -m "Add LabiSpinner UI component for AI loading states"
```

---

## Task 2: Step 1 – Heading, Label und Flask-Fill-Formel

**Files:**
- Modify: `src/components/labor/Step1Thema.tsx`

- [ ] **Step 1: Heading über dem Grid einfügen und Label ändern**

In `src/components/labor/Step1Thema.tsx`:

1. Import `LabiSpinner` ergänzen (nach den bestehenden Imports):
```tsx
import { LabiSpinner } from '@/components/ui/LabiSpinner'
```

2. `fillPercent`-Berechnung in der Komponente ändern (Zeile ~77):
```tsx
// ALT:
const fillPercent = (selectedModules.length / 8) * 100

// NEU:
const fillPercent = ((selectedModules.length + (thema.trim().length > 0 ? 1 : 0)) / 9) * 100
```

3. Vor dem `<div className="grid ...">` (Zeile ~93) eine Überschrift einfügen:
```tsx
return (
  <div className="flex flex-col gap-6">
    <div>
      <h2 style={{ fontSize: '15px', fontWeight: 700, color: '#2A2623', margin: '0 0 2px' }}>
        Schritt 1: Thema &amp; Schwerpunkte
      </h2>
      <p style={{ fontSize: '12px', color: '#6D6766', margin: 0 }}>
        Wählen Sie ein Thema und Forschungsschwerpunkte zur Auswahl passender Quellen
      </p>
    </div>
    <div className="grid grid-cols-[1fr_260px] gap-8 items-start">
      {/* ... restlicher Inhalt unverändert ... */}
    </div>
  </div>
)
```

4. Label "Fortbildungsmodule" (Zeile ~169) ändern:
```tsx
// ALT:
<label className="text-sm font-semibold text-bw-gray6">Fortbildungsmodule</label>

// NEU:
<label className="text-sm font-semibold text-bw-gray6">
  Relevante Forschungsschwerpunkte
  <span className="ml-1 text-xs font-normal text-bw-gray4">(Mehrfachauswahl möglich)</span>
</label>
```

- [ ] **Step 2: DotLoader in Step1 durch LabiSpinner ersetzen**

Im LAbbI-Vorschläge-Button (Zeile ~116-124) den `DotLoader` innerhalb des Buttons beibehalten (er ist klein und passt in den Button). Aber den `DotLoader` unterhalb (Zeile ~139) durch `LabiSpinner` ersetzen:

```tsx
// ALT (Zeile ~136-143):
{(suggestLoading || quotaError || suggestions.length > 0) && (
  <div className="mt-3 flex flex-col gap-2">
    {suggestLoading && (
      <DotLoader label="LAbbI denkt …" />
    )}

// NEU:
{(suggestLoading || quotaError || suggestions.length > 0) && (
  <div className="mt-3 flex flex-col gap-2">
    {suggestLoading && (
      <div style={{ padding: '8px 0' }}>
        <LabiSpinner label="LAbbI denkt …" size="sm" />
      </div>
    )}
```

- [ ] **Step 3: TypeScript prüfen**

```powershell
npx tsc --noEmit 2>&1 | Select-String "Step1|LabiSpinner"
```
Erwartetes Ergebnis: keine Ausgabe

- [ ] **Step 4: Commit**

```powershell
git add src/components/labor/Step1Thema.tsx
git commit -m "Step1: add heading, update module label, include thema in flask fill"
```

---

## Task 3: Step 2 – Heading, Thema-Kontext, Disclaimer, Spinner

**Files:**
- Modify: `src/components/labor/Step2Ergebnisse.tsx`

- [ ] **Step 1: LabiSpinner importieren**

In `src/components/labor/Step2Ergebnisse.tsx` am Anfang ergänzen:
```tsx
import { LabiSpinner } from '@/components/ui/LabiSpinner'
```

- [ ] **Step 2: Heading mit Thema-Kontext vor der Toolbar einfügen**

In der `Step2Ergebnisse`-Komponente, direkt vor dem `<div>` mit der Toolbar (Zeile ~363 – `{/* LEFT — results */}`), Heading einfügen:

```tsx
{/* LEFT — results */}
<div>
  {/* Heading */}
  <div style={{ marginBottom: '16px' }}>
    <h2 style={{ fontSize: '15px', fontWeight: 700, color: '#2A2623', margin: '0 0 4px' }}>
      Schritt 2: Materialauswahl
    </h2>
    <p style={{ fontSize: '12px', color: '#6D6766', margin: '0 0 8px' }}>
      Wählen Sie besonders relevante Materialien oder lassen Sie die KI gemäß Ihrer Eingabe entscheiden
    </p>
    {thema && (
      <span style={{
        display: 'inline-flex', alignItems: 'center', gap: '5px',
        background: '#2A2623', color: '#FFFC00',
        fontSize: '11px', fontWeight: 600,
        padding: '3px 10px', borderRadius: '20px',
      }}>
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7z"/>
          <circle cx="12" cy="9" r="2.5"/>
        </svg>
        {thema.length > 60 ? `${thema.slice(0, 60)}…` : thema}
      </span>
    )}
  </div>
  {/* Toolbar — ab hier unverändert */}
  <div style={{ display: 'flex', ...
```

- [ ] **Step 3: Disclaimer ins LAbbI-Panel einfügen**

Im LAbbI-Lückenanalyse-Panel (Zeile ~543) den bestehenden Disclaimer-Text innerhalb der `LueckenAnalyse`-Komponente ist bereits vorhanden. Füge zusätzlich einen allgemeinen Disclaimer-Hinweis unter dem Panel-Header ein:

```tsx
{/* LAbbI Lückenanalyse */}
<div style={{ background: '#fff', border: '1px solid #E4E0E0', borderRadius: '14px', padding: '16px' }}>
  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FFFC00" strokeWidth="2.5" strokeLinecap="round">
      <path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7z"/>
      <circle cx="12" cy="9" r="2.5"/>
    </svg>
    <span style={{ fontSize: '12px', fontWeight: 700, color: '#2A2623' }}>LAbbI · Lückenanalyse</span>
  </div>
  {/* NEU: Disclaimer */}
  <p style={{ fontSize: '10px', color: '#918C8C', margin: '0 0 10px', lineHeight: 1.5 }}>
    KI-generiert · Kann Fehler enthalten · Kein Ersatz für Primärquellen
  </p>
  <LueckenAnalyse selectedModules={selectedModules} thema={thema} />
</div>
```

- [ ] **Step 4: Spinner in `useSourceRelevanz` einsetzen**

In der `SourceCard`-Komponente, den Loading-Zustand beim "Relevanz analysieren" (Zeile ~208):

```tsx
// ALT:
{loading ? 'LAbbI denkt…' : 'Relevanz analysieren'}

// NEU (nur der Button-Inhalt):
{loading ? (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
    <svg style={{ animation: 'labi-spin 1.1s linear infinite' }} width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7z"/>
      <circle cx="12" cy="9" r="2.5"/>
    </svg>
    Analysiere…
  </span>
) : 'Relevanz analysieren'}
```

Und im LAbbI-inline-Kommentar-Block (Zeile ~221), wenn noch kein Text da ist, den Blink-Dots durch Spinner ersetzen:

```tsx
{active && (
  <div style={{
    marginTop: '10px', background: '#F4F3F3',
    borderLeft: '3px solid #FFFC00',
    borderRadius: '0 8px 8px 0', padding: '10px 12px',
    fontSize: '12px', color: '#47403C', lineHeight: 1.65,
    whiteSpace: 'pre-wrap',
  }}>
    {text || (
      <div style={{ padding: '4px 0' }}>
        <LabiSpinner label="Analysiere Relevanz…" size="sm" />
      </div>
    )}
    {text && (
      <span style={{ display: 'block', marginTop: '6px', fontSize: '9px', color: '#918C8C', letterSpacing: '.04em' }}>
        KI-generiert · Kein Ersatz für Primärquellen
      </span>
    )}
  </div>
)}
```

- [ ] **Step 5: Spinner in `LueckenAnalyse` einsetzen**

In der `LueckenAnalyse`-Komponente (Zeile ~303): Button-Text bei `loading`:

```tsx
// ALT:
{loading ? 'Analysiere…' : 'Lückenanalyse starten'}

// NEU:
{loading ? (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
    <svg style={{ animation: 'labi-spin 1.1s linear infinite' }} width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7z"/>
      <circle cx="12" cy="9" r="2.5"/>
    </svg>
    Analysiere…
  </span>
) : 'Lückenanalyse starten'}
```

Und die CSS-Keyframe-Animation `labi-spin` ist bereits aus `LabiSpinner` verfügbar, wenn die Komponente gemountet ist. Da `SourceCard` und `LueckenAnalyse` immer zusammen mit `LabiSpinner`-Import gerendert werden, ist die Animation global verfügbar. Alternativ: in der `<style>`-Sektion am Ende von `Step2Ergebnisse` (Zeile ~558) ergänzen:

```tsx
<style>{`
  @keyframes dot-blink {
    0%, 80%, 100% { opacity: 0.2; transform: scale(0.8); }
    40% { opacity: 1; transform: scale(1); }
  }
  @keyframes labi-spin {
    from { transform: rotate(0deg); }
    to   { transform: rotate(360deg); }
  }
`}</style>
```

- [ ] **Step 6: TypeScript prüfen**

```powershell
npx tsc --noEmit 2>&1 | Select-String "Step2|LabiSpinner"
```
Erwartetes Ergebnis: keine Ausgabe

- [ ] **Step 7: Commit**

```powershell
git add src/components/labor/Step2Ergebnisse.tsx
git commit -m "Step2: add heading with thema context, disclaimer, labi spinner"
```

---

## Task 4: DocPreviewModal – Layout-Fix, Spinner, Tabelle

**Files:**
- Modify: `src/components/labor/DocPreviewModal.tsx`

- [ ] **Step 1: LabiSpinner importieren**

```tsx
import { LabiSpinner } from '@/components/ui/LabiSpinner'
```

- [ ] **Step 2: Modal-Höhe explizit setzen (Layout-Fix)**

Im `DocPreviewModal`-Return, den Modal-Container (Zeile ~325):

```tsx
// ALT:
<div
  style={{ background: '#fff', borderRadius: '16px', width: '100%', maxWidth: '1100px', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 24px 80px rgba(0,0,0,0.35)' }}
  onClick={(e) => e.stopPropagation()}
>

// NEU – height explizit setzen:
<div
  style={{
    background: '#fff', borderRadius: '16px',
    width: '100%', maxWidth: '1100px',
    height: '100%',
    display: 'flex', flexDirection: 'column',
    overflow: 'hidden',
    boxShadow: '0 24px 80px rgba(0,0,0,0.35)',
  }}
  onClick={(e) => e.stopPropagation()}
>
```

Und den Backdrop (Zeile ~318):

```tsx
// ALT:
style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'stretch', justifyContent: 'center', padding: '20px' }}

// NEU – alignItems: flex-start mit explizitem paddingTop für sichere Höhe:
style={{
  position: 'fixed', inset: 0, zIndex: 9999,
  background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
  display: 'flex', alignItems: 'stretch', justifyContent: 'center',
  padding: '24px',
  overflowY: 'auto',
}}
```

- [ ] **Step 3: Preview-Panel overflow verbessern**

Im linken Vorschau-Panel (Zeile ~342):

```tsx
// ALT:
<div style={{ overflowY: 'auto', padding: '24px', borderRight: '1px solid #E4E0E0' }}>

// NEU:
<div style={{ overflow: 'auto', padding: '24px', borderRight: '1px solid #E4E0E0', minHeight: 0 }}>
```

- [ ] **Step 4: Tabellenspalten in `PreviewLiteraturuebersicht` verbessern**

In der Funktion `PreviewLiteraturuebersicht` (Zeile ~28):

```tsx
// ALT:
<th key={h} style={{ padding: '6px 8px', textAlign: 'left', fontWeight: 700, borderBottom: '2px solid #E4E0E0', color: '#2A2623', whiteSpace: 'nowrap' }}>{h}</th>

// NEU – colgroup für definierte Breiten hinzufügen (vor <thead>):
<colgroup>
  <col style={{ width: '35%' }} />  {/* Quelle */}
  <col style={{ width: '8%' }} />   {/* Modul */}
  <col style={{ width: '10%' }} />  {/* Typ */}
  <col style={{ width: '10%' }} />  {/* Güte */}
  <col style={{ width: '37%' }} />  {/* Zusammenfassung */}
</colgroup>
<thead>
  <tr style={{ background: '#F4F3F3' }}>
    {['Quelle (APA 7)', 'Modul', 'Typ', 'Güte', 'Zusammenfassung'].map((h) => (
      <th key={h} style={{ padding: '6px 8px', textAlign: 'left', fontWeight: 700, borderBottom: '2px solid #E4E0E0', color: '#2A2623' }}>{h}</th>
    ))}
  </tr>
</thead>
```

Und die Tabelle auf `tableLayout: 'fixed'` setzen:
```tsx
// ALT:
<table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10px' }}>

// NEU:
<table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10px', tableLayout: 'fixed' }}>
```

- [ ] **Step 5: Initial-Loading-State durch LabiSpinner ersetzen**

Im `isInitialLoading`-Branch (Zeile ~364):

```tsx
// ALT:
) : isInitialLoading ? (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, gap: '12px', padding: '24px' }}>
    <div style={{ display: 'flex', gap: '5px' }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ width: 8, height: 8, borderRadius: '50%', background: '#FFFC00', animation: `dot-blink 1.4s ease-in-out ${i * 0.16}s infinite` }} />
      ))}
    </div>
    <p style={{ fontSize: '12px', color: '#6D6766', margin: 0 }}>LAbbI generiert dein Dokument…</p>
  </div>

// NEU:
) : isInitialLoading ? (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, gap: '16px', padding: '32px 24px' }}>
    <LabiSpinner label="LAbbI generiert dein Dokument…" size="md" />
    <p style={{ fontSize: '10px', color: '#BBB6B5', margin: 0, textAlign: 'center', maxWidth: '180px', lineHeight: 1.5 }}>
      Das kann einige Sekunden dauern. KI-Inhalte bitte vor dem Download prüfen.
    </p>
  </div>
```

- [ ] **Step 6: Streaming-Zustand im Chat-Panel anzeigen**

Wenn nach dem initialen Laden der Chat aktiv ist und ein User-Befehl läuft (`isStreaming && !isInitialLoading`), zeige im Chat-Nachrichtenverlauf eine bessere Ladeindikation. Im `visibleMessages`-Loop (Zeile ~385), wenn letzte Nachricht von `labi` und `text` leer ist:

```tsx
{msg.role === 'labi' && !msg.text
  ? (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', opacity: 0.7 }}>
      <svg style={{ animation: 'labi-spin 1.1s linear infinite' }} width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#6D6766" strokeWidth="2.5" strokeLinecap="round">
        <path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7z"/>
        <circle cx="12" cy="9" r="2.5"/>
      </svg>
      <span style={{ fontSize: '10px', color: '#6D6766' }}>LAbbI schreibt…</span>
    </span>
  )
  : msg.role === 'labi'
    ? <span style={{ fontSize: '10px', color: '#6D6766' }}>Dokument aktualisiert ✓</span>
    : msg.text
}
```

- [ ] **Step 7: `labi-spin`-Keyframe in Modal-Style-Tag ergänzen**

Im bestehenden `<style>`-Tag (Zeile ~322):

```tsx
// ALT:
<style>{`@keyframes dot-blink { 0%, 80%, 100% { opacity: 0.2; transform: scale(0.8); } 40% { opacity: 1; transform: scale(1); } }`}</style>

// NEU:
<style>{`
  @keyframes dot-blink { 0%, 80%, 100% { opacity: 0.2; transform: scale(0.8); } 40% { opacity: 1; transform: scale(1); } }
  @keyframes labi-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
`}</style>
```

- [ ] **Step 8: TypeScript prüfen**

```powershell
npx tsc --noEmit 2>&1 | Select-String "DocPreview|LabiSpinner"
```
Erwartetes Ergebnis: keine Ausgabe

- [ ] **Step 9: Lint prüfen**

```powershell
npx eslint src/components/labor/DocPreviewModal.tsx src/components/ui/LabiSpinner.tsx --max-warnings 0
```
Erwartetes Ergebnis: keine Fehler, keine Warnungen

- [ ] **Step 10: Commit**

```powershell
git add src/components/labor/DocPreviewModal.tsx
git commit -m "DocPreviewModal: fix layout height cutoff, add LabiSpinner, improve table"
```

---

## Task 5: Abschluss-Check

- [ ] **Step 1: Build prüfen**

```powershell
npm run build 2>&1 | Select-String -Pattern "error|Error" | Where-Object { $_ -notmatch "ErrorBoundary|errorPage" }
```
Erwartetes Ergebnis: Build erfolgreich, keine Fehler

- [ ] **Step 2: Lint auf alle geänderten Dateien**

```powershell
npx eslint src/components/ui/LabiSpinner.tsx src/components/labor/Step1Thema.tsx src/components/labor/Step2Ergebnisse.tsx src/components/labor/DocPreviewModal.tsx --max-warnings 0
```
Erwartetes Ergebnis: keine Ausgabe

- [ ] **Step 3: Finale Zusammenfassung committen (kein Code-Commit nötig, Plan-Datei)**

```powershell
git add docs/superpowers/plans/2026-06-07-ki-labor-ux-improvements.md
git commit -m "Add implementation plan for KI-Labor UX improvements"
```

---

## Selbst-Review-Checkliste

- [x] **Spec-Abdeckung:**
  - Task 1: LabiSpinner ✓
  - Task 2: Step1 Heading, Label, Flask-Fill, Spinner ✓
  - Task 3: Step2 Heading, Thema-Kontext-Chip, Disclaimer, Spinner ✓
  - Task 4: DocPreviewModal Layout-Fix, Spinner, Tabellen-Verbesserung ✓
  - Task 5: Build & Lint ✓
- [x] **Placeholder-Scan:** Keine TBDs, alle Code-Blöcke vollständig
- [x] **Typ-Konsistenz:** `LabiSpinner`-Props (`label`, `size`) konsistent in allen Tasks verwendet
- [x] **DSGVO/Security:** Keine neuen Daten, keine neuen API-Calls, keine neuen Routen – kein Handlungsbedarf
