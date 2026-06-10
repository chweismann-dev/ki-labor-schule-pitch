# Responsive Design Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make every public-facing page of KI Labor Schule fully usable on mobile (320px+) by converting fixed-pixel inline-style layouts to responsive Tailwind classes.

**Architecture:** Mobile-first Tailwind v4 with `md:` (768px) as the sole main breakpoint. Layout properties (display, grid, flex, padding, margin, width) migrate from inline styles to Tailwind classes. Decorative inline styles (color, background, border-radius, box-shadow) stay untouched. Blocks A, B, D are independent and can run in parallel. Block C must wait for Block B (LaborClient padding must land first so Step padding inherits correct context).

**Tech Stack:** Next.js 14 App Router, TypeScript, Tailwind CSS v4 (CSS-first `@theme {}` in `globals.css` — no `tailwind.config.ts`). Dev server: `npm run dev -- -p 3099`.

---

**Critical rule before every task:** When you move a CSS property from `style={{}}` to Tailwind, delete that exact property from `style={{}}` completely. Inline styles always win over Tailwind on the same property. If `style={{}}` becomes empty after migration, remove the `style` attribute entirely.

**Build check after every task:**
```bash
npm run build && npm run lint
```
`npm run build` also runs TypeScript type checking (Next.js calls `tsc --noEmit` as part of the build). 0 errors required. Pre-existing Tailwind-plugin warnings about unrecognised `bw-*` tokens are expected and acceptable.

---

## File Map

| File | Task | Change |
|---|---|---|
| `src/app/page.tsx` | 1, 2 | Hero grid, h1 clamp, sections padding, CTA block |
| `src/components/content/ModuleGrid.tsx` | 3 | `grid-cols-4` → `grid-cols-2` on mobile |
| `src/components/content/WissensdatenbankTable.tsx` | 4 | `overflow-x-auto` wrapper pattern |
| `src/components/layout/Nav.tsx` | 5 | Link padding responsive |
| `src/components/labi/LabiFAB.tsx` | 5 | Safe-area bottom offset |
| `src/components/labor/LaborClient.tsx` | 6 | Padding responsive |
| `src/components/labor/StepIndicator.tsx` | 6 | Labels hidden on mobile (numbers only at xs) |
| `src/app/impressum/page.tsx` | 7 | Outer padding → Tailwind |
| `src/app/datenschutz/page.tsx` | 7 | Outer padding → Tailwind |
| `src/components/labi/WelcomeModal.tsx` | 8 | InfoCards stack + padding clamp |
| `src/components/labi/SourceChatModal.tsx` | 9 | `height: min(600px, 85vh)` |
| `src/components/labor/Step1Thema.tsx` | 10 | Grid + FlaskAnimation scaled |
| `src/components/labor/Step2Ergebnisse.tsx` | 11 | Grid + sticky top fix |
| `src/components/labor/Step3Dokument.tsx` | 12 | Grid + sticky top fix |
| `src/components/labor/DocPreviewModal.tsx` | 13 | Stacked mobile layout |
| `src/components/fortbildner/FortbildnerClient.tsx` | 14 | Padding + tool grid |
| `src/components/fortbildner/Station1.tsx` | 15 | 2-col grid → single on mobile |
| `src/components/fortbildner/Station2.tsx` | 15 | 2-col grids (×2) → single on mobile |
| `src/components/fortbildner/Station3.tsx` | 15 | 2-col grid → single on mobile |

---

## Task 1 — Block A: page.tsx — Hero section

**Files:**
- Modify: `src/app/page.tsx` (lines ~41–71)

**Context:** The hero `<section>` has `className="grid items-center gap-12"` with a `style` prop that adds `gridTemplateColumns: '60% 1fr'` and `padding: '56px 64px'`. On mobile this forces a 2-column layout inside 375px — text becomes unreadable.

- [ ] **Step 1: Apply hero section change**

  **Before (line ~43):**
  ```tsx
  <section
    className="grid items-center gap-12"
    style={{ background: '#2A2623', padding: '56px 64px', gridTemplateColumns: '60% 1fr' }}
  >
  ```
  **After:**
  ```tsx
  <section
    className="grid grid-cols-1 md:grid-cols-[60%_1fr] items-center gap-12 px-4 py-10 md:px-16 md:py-14"
    style={{ background: '#2A2623' }}
  >
  ```
  Deleted from `style`: `padding`, `gridTemplateColumns`. Kept: `background`.

- [ ] **Step 2: Apply H1 font-size clamp**

  **Before (line ~50):**
  ```tsx
  <h1 style={{ fontSize: '48px', fontWeight: 900, color: '#fff', lineHeight: 1.05, marginBottom: '10px', letterSpacing: '-.02em' }}>
  ```
  **After** (change only `fontSize`):
  ```tsx
  <h1 style={{ fontSize: 'clamp(28px, 7vw, 48px)', fontWeight: 900, color: '#fff', lineHeight: 1.05, marginBottom: '10px', letterSpacing: '-.02em' }}>
  ```

- [ ] **Step 3: Run build check**
  ```bash
  npm run build && npm run lint
  ```

- [ ] **Step 4: Commit**
  ```bash
  git add src/app/page.tsx
  git commit -m "Responsive: hero grid cols + H1 clamp font"
  ```

---

## Task 2 — Block A: page.tsx — Sections, divider, CTA block

**Files:**
- Modify: `src/app/page.tsx` (lines ~74, 90, 93, 106–130)

- [ ] **Step 1: Module section padding (line ~74)**

  **Before:**
  ```tsx
  <section style={{ padding: '56px 64px' }}>
  ```
  **After:**
  ```tsx
  <section className="px-4 py-10 md:px-16 md:py-14">
  ```

- [ ] **Step 2: Divider margin (line ~90)**

  **Before:**
  ```tsx
  <hr style={{ border: 'none', borderTop: '2px solid #2A2623', margin: '0 64px' }} />
  ```
  **After:**
  ```tsx
  <hr className="mx-4 md:mx-16" style={{ border: 'none', borderTop: '2px solid #2A2623' }} />
  ```

- [ ] **Step 3: Wissensdatenbank section padding (line ~93)**

  **Before:**
  ```tsx
  <section id="wissensdatenbank" style={{ padding: '48px 64px' }}>
  ```
  **After:**
  ```tsx
  <section id="wissensdatenbank" className="px-4 py-10 md:px-16 md:py-12">
  ```

- [ ] **Step 4: CTA outer wrapper (line ~106)**

  **Before:**
  ```tsx
  <div style={{ margin: '0 64px 56px', display: 'flex', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 4px 32px rgba(42,38,35,.12)' }}>
  ```
  **After:**
  ```tsx
  <div
    className="mx-4 mb-10 md:mx-16 md:mb-14 flex flex-col md:flex-row"
    style={{ borderRadius: '12px', overflow: 'hidden', boxShadow: '0 4px 32px rgba(42,38,35,.12)' }}
  >
  ```
  Deleted from `style`: `margin`, `display`. Kept: `borderRadius`, `overflow`, `boxShadow`.

- [ ] **Step 5: CTA left part (line ~108)**

  **Before:**
  ```tsx
  <div style={{ flex: '0 0 65%', background: '#2A2623', padding: '44px 48px' }}>
  ```
  **After:**
  ```tsx
  <div className="w-full md:w-[65%] py-8 px-6 md:py-11 md:px-12" style={{ background: '#2A2623' }}>
  ```

- [ ] **Step 6: CTA right part (lines ~122–126)**

  **Before:**
  ```tsx
  <Link
    href="/labor"
    style={{ flex: '0 0 35%', background: '#FFFC00', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px', textDecoration: 'none', transition: 'opacity .15s' }}
  >
    <div style={{ fontSize: '72px', fontWeight: 900, color: '#2A2623', lineHeight: 1 }}>→</div>
  ```
  **After:**
  ```tsx
  <Link
    href="/labor"
    className="w-full md:w-[35%] min-h-[120px] md:min-h-0 flex flex-col items-center justify-center gap-4"
    style={{ background: '#FFFC00', textDecoration: 'none', transition: 'opacity .15s' }}
  >
    <div style={{ fontSize: 'clamp(48px, 10vw, 72px)', fontWeight: 900, color: '#2A2623', lineHeight: 1 }}>→</div>
  ```

- [ ] **Step 7: Run build check**
  ```bash
  npm run build && npm run lint
  ```

- [ ] **Step 8: Commit**
  ```bash
  git add src/app/page.tsx
  git commit -m "Responsive: page.tsx sections + CTA block stacked"
  ```

---

## Task 3 — Block A: ModuleGrid.tsx

**Files:**
- Modify: `src/components/content/ModuleGrid.tsx`

- [ ] **Step 1: Change grid columns**

  **Before:**
  ```tsx
  className="grid grid-cols-4 gap-[14px]"
  ```
  **After:**
  ```tsx
  className="grid grid-cols-2 md:grid-cols-4 gap-[14px]"
  ```

- [ ] **Step 2: Run build check**
  ```bash
  npm run build && npm run lint
  ```

- [ ] **Step 3: Commit**
  ```bash
  git add src/components/content/ModuleGrid.tsx
  git commit -m "Responsive: ModuleGrid 2 cols on mobile"
  ```

---

## Task 4 — Block A: WissensdatenbankTable.tsx

**Files:**
- Modify: `src/components/content/WissensdatenbankTable.tsx` (lines ~131–142)

**Context:** The table container at line ~131 uses `overflow: 'hidden'` for `border-radius` clipping, which blocks horizontal scroll on mobile. The fix: add a new outer div that owns the scroll, and change the inner div to `overflow: 'visible'` (the outer div's `rounded-[14px]` now handles clipping). Add `minWidth` to the table so columns don't collapse.

- [ ] **Step 1: Locate the container**

  Find the div that starts with `style={{ background: 'rgba(255,255,255,0.8)', backdropFilter: 'blur(20px)', ...` and has `overflow: 'hidden'`. This is the table wrapper.

- [ ] **Step 2: Wrap it and fix overflow**

  **Before:**
  ```tsx
  <div
    style={{
      background: 'rgba(255,255,255,0.8)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      border: '1px solid rgba(255,255,255,0.95)',
      boxShadow: '0 4px 32px rgba(42,38,35,0.07)',
      borderRadius: '14px',
      overflow: 'hidden',
    }}
  >
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
  ```
  **After:**
  ```tsx
  <div className="overflow-x-auto rounded-[14px]">
    <div
      style={{
        background: 'rgba(255,255,255,0.8)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: '1px solid rgba(255,255,255,0.95)',
        boxShadow: '0 4px 32px rgba(42,38,35,0.07)',
        borderRadius: '14px',
        overflow: 'visible',
      }}
    >
      <table style={{ width: '100%', minWidth: '640px', borderCollapse: 'collapse' }}>
  ```

- [ ] **Step 3: Add closing tag**

  Find the `</div>` that closes the inner container (the one with `overflow: 'visible'`). Directly after it, add one more `</div>` to close the new outer scroll wrapper.

- [ ] **Step 4: Run build check**
  ```bash
  npm run build && npm run lint
  ```

- [ ] **Step 5: Commit**
  ```bash
  git add src/components/content/WissensdatenbankTable.tsx
  git commit -m "Responsive: WissensdatenbankTable horizontal scroll"
  ```

---

## Task 5 — Block B: Nav.tsx + LabiFAB.tsx

**Files:**
- Modify: `src/components/layout/Nav.tsx` (lines ~14, 20, 26)
- Modify: `src/components/labi/LabiFAB.tsx` (line ~11)

- [ ] **Step 1: Nav.tsx — All 3 navigation links: `px-5` → `px-2 sm:px-5`**

  Lines ~14, ~20, ~26 each contain `px-5`. Change all 3 occurrences:

  **Before:**
  ```tsx
  className="relative top-0.5 flex h-[60px] items-center border-b-2 border-transparent px-5 text-sm font-medium ..."
  ```
  **After:**
  ```tsx
  className="relative top-0.5 flex h-[60px] items-center border-b-2 border-transparent px-2 sm:px-5 text-sm font-medium ..."
  ```

- [ ] **Step 2: LabiFAB.tsx — Safe-area bottom offset**

  **Before (line ~11):**
  ```tsx
  <div className="fixed bottom-20 right-6 z-50 flex flex-col items-end gap-3">
  ```
  **After:**
  ```tsx
  <div className="fixed bottom-24 right-6 z-50 flex flex-col items-end gap-3">
  ```
  (`bottom-24` = 96px, prevents FAB from hiding behind the iOS Safari browser toolbar at 80px)

- [ ] **Step 3: Run build check**
  ```bash
  npm run build && npm run lint
  ```

- [ ] **Step 4: Commit**
  ```bash
  git add src/components/layout/Nav.tsx src/components/labi/LabiFAB.tsx
  git commit -m "Responsive: Nav link padding + LabiFAB safe-area"
  ```

---

## Task 6 — Block B: LaborClient.tsx + StepIndicator.tsx

**Files:**
- Modify: `src/components/labor/LaborClient.tsx` (line ~18)
- Modify: `src/components/labor/StepIndicator.tsx` (lines ~24, 27)

- [ ] **Step 1: LaborClient.tsx — Padding**

  **Before (line ~18):**
  ```tsx
  <div className="px-12 py-10 max-w-7xl mx-auto">
  ```
  **After:**
  ```tsx
  <div className="px-4 py-6 md:px-12 md:py-10 max-w-7xl mx-auto">
  ```

- [ ] **Step 2: StepIndicator.tsx — Hide labels on xs, show on sm+**

  The labels are "Thema & Module", "Ergebnisse", "Dokument". At 320px with `text-xs` these still overflow. The correct fix: show only the numbered circles on xs, labels appear from `sm:` (640px) upwards.

  **Before (line ~24):**
  ```tsx
  <span className="text-sm font-medium text-bw-gray6">{step.label}</span>
  ```
  **After:**
  ```tsx
  <span className="hidden sm:inline text-sm font-medium text-bw-gray6">{step.label}</span>
  ```

- [ ] **Step 3: StepIndicator.tsx — Connector line (optional tightening)**

  **Before (line ~27):**
  ```tsx
  <div className={`w-12 h-px mx-3 ${currentStep > step.n ? 'bg-bw-black' : 'bg-bw-gray2'}`} />
  ```
  **After:**
  ```tsx
  <div className={`w-4 sm:w-12 h-px mx-2 sm:mx-3 ${currentStep > step.n ? 'bg-bw-black' : 'bg-bw-gray2'}`} />
  ```

- [ ] **Step 4: Run build check**
  ```bash
  npm run build && npm run lint
  ```

- [ ] **Step 5: Commit**
  ```bash
  git add src/components/labor/LaborClient.tsx src/components/labor/StepIndicator.tsx
  git commit -m "Responsive: LaborClient padding + StepIndicator labels hidden on xs"
  ```

---

## Task 7 — Block B: impressum/page.tsx + datenschutz/page.tsx

**Files:**
- Modify: `src/app/impressum/page.tsx` (line ~9)
- Modify: `src/app/datenschutz/page.tsx` (line ~9)

Both files share the same outer wrapper pattern.

- [ ] **Step 1: impressum/page.tsx**

  **Before (line ~9):**
  ```tsx
  <div style={{ maxWidth: '720px', margin: '0 auto', padding: '64px 48px' }}>
  ```
  **After:**
  ```tsx
  <div className="max-w-[720px] mx-auto px-4 py-10 md:px-12 md:py-16">
  ```

- [ ] **Step 2: datenschutz/page.tsx**

  Apply the identical change to `src/app/datenschutz/page.tsx` line ~9.

- [ ] **Step 3: Run build check**
  ```bash
  npm run build && npm run lint
  ```

- [ ] **Step 4: Commit**
  ```bash
  git add src/app/impressum/page.tsx src/app/datenschutz/page.tsx
  git commit -m "Responsive: Impressum + Datenschutz outer padding"
  ```

---

## Task 8 — Block B: WelcomeModal.tsx

**Files:**
- Modify: `src/components/labi/WelcomeModal.tsx` (lines ~84, ~150, ~170)

- [ ] **Step 1: Header padding → clamp (line ~84)**

  **Before:**
  ```tsx
  <div style={{
    background: 'radial-gradient(ellipse at 50% 140%, #3D3430 0%, #2A2623 55%)',
    padding: '32px 32px 28px',
    textAlign: 'center',
    position: 'relative',
  }}>
  ```
  **After** (change only `padding`):
  ```tsx
  <div style={{
    background: 'radial-gradient(ellipse at 50% 140%, #3D3430 0%, #2A2623 55%)',
    padding: 'clamp(20px, 5vw, 32px)',
    textAlign: 'center',
    position: 'relative',
  }}>
  ```

- [ ] **Step 2: Body padding → clamp (line ~150)**

  **Before:**
  ```tsx
  <div style={{ padding: '24px 28px 28px' }}>
  ```
  **After:**
  ```tsx
  <div style={{ padding: 'clamp(16px, 5vw, 28px)' }}>
  ```

- [ ] **Step 3: InfoCards → Tailwind (line ~170)**

  **Before:**
  ```tsx
  <div style={{ display: 'flex', gap: '10px', marginBottom: '22px' }}>
  ```
  **After:**
  ```tsx
  <div className="flex flex-col sm:flex-row gap-[10px] mb-[22px]">
  ```

- [ ] **Step 4: Run build check**
  ```bash
  npm run build && npm run lint
  ```

- [ ] **Step 5: Commit**
  ```bash
  git add src/components/labi/WelcomeModal.tsx
  git commit -m "Responsive: WelcomeModal InfoCards stack + padding clamp"
  ```

---

## Task 9 — Block B: SourceChatModal.tsx

**Files:**
- Modify: `src/components/labi/SourceChatModal.tsx` (line ~136)

**Context:** `height: '600px'` on a 320px landscape viewport (320px height) results in `min(600px, 85vh) = 272px`. That is tight but functional — the header (~80px) + input (~50px) + 2 chat bubbles fit. Still requires a screenshot check at 568×320 in Task 16.

- [ ] **Step 1: Viewport-aware height (line ~136)**

  **Before:**
  ```tsx
  style={{ width: '720px', maxWidth: '95vw', height: '600px', maxHeight: '90vh', ... }}
  ```
  **After** (change only `height`):
  ```tsx
  style={{ width: '720px', maxWidth: '95vw', height: 'min(600px, 85vh)', maxHeight: '90vh', ... }}
  ```

- [ ] **Step 2: Run build check**
  ```bash
  npm run build && npm run lint
  ```

- [ ] **Step 3: Commit**
  ```bash
  git add src/components/labi/SourceChatModal.tsx
  git commit -m "Responsive: SourceChatModal height viewport-aware"
  ```

---

## Task 10 — Block C: Step1Thema.tsx

**Prerequisite:** Task 6 (LaborClient) must be done first.

**Files:**
- Modify: `src/components/labor/Step1Thema.tsx` (lines ~205, ~282–284)

- [ ] **Step 1: Grid layout (line ~205)**

  **Before:**
  ```tsx
  <div className="grid grid-cols-[1fr_260px] gap-8 items-start">
  ```
  **After:**
  ```tsx
  <div className="grid grid-cols-1 md:grid-cols-[1fr_260px] gap-8 items-start">
  ```

- [ ] **Step 2: FlaskAnimation — hide on mobile (lines ~282–284)**

  **Before:**
  ```tsx
  <div>
    <FlaskAnimation fillPercent={fillPercent} selectedModules={selectedModules} />
  </div>
  ```
  **After:**
  ```tsx
  <div className="hidden md:block">
    <FlaskAnimation fillPercent={fillPercent} selectedModules={selectedModules} />
  </div>
  ```
  (`scale-75` klingt verlockend, aber CSS transform reduziert nur die visuelle Größe — der Layoutraum bleibt 100%. FlaskAnimation hat Padding + SVG + Progressbar ≈ 330px Höhe. Das würde eine 330px-Lücke auf Mobile erzeugen. Das Element ist dekorativ — `hidden md:block` ist korrekt.)

- [ ] **Step 3: Run build check**
  ```bash
  npm run build && npm run lint
  ```

- [ ] **Step 4: Commit**
  ```bash
  git add src/components/labor/Step1Thema.tsx
  git commit -m "Responsive: Step1 grid + FlaskAnimation scaled on mobile"
  ```

---

## Task 11 — Block C: Step2Ergebnisse.tsx

**Prerequisite:** Task 6 (LaborClient) must be done first.

**Files:**
- Modify: `src/components/labor/Step2Ergebnisse.tsx` (lines ~484, ~615)

**Accessibility note:** `flex-col` (NOT `flex-col-reverse`). `flex-col-reverse` inverts DOM order, breaking tab navigation and screenreaders. On mobile, sidebar appears below the source list — content first, then actions. This is correct accessible order.

- [ ] **Step 1: Main grid (line ~484)**

  **Before:**
  ```tsx
  <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '28px', alignItems: 'start' }}>
  ```
  **After:**
  ```tsx
  <div className="flex flex-col md:grid md:grid-cols-[1fr_360px] gap-7 items-start">
  ```

- [ ] **Step 2: Sticky sidebar (line ~615)**

  **Before:**
  ```tsx
  <div style={{ position: 'sticky', top: '80px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
  ```
  **After:**
  ```tsx
  <div className="md:sticky md:top-[100px] flex flex-col gap-[14px]">
  ```
  (`top-[100px]` fixes existing bug: Nav 60px + Ticker 34px + 6px buffer = 100px, not 80px. Sticky only activates at `md:` — scrolls normally on mobile.)

- [ ] **Step 3: Run build check**
  ```bash
  npm run build && npm run lint
  ```

- [ ] **Step 4: Commit**
  ```bash
  git add src/components/labor/Step2Ergebnisse.tsx
  git commit -m "Responsive: Step2 grid + sticky top bug fix (80→100px)"
  ```

---

## Task 12 — Block C: Step3Dokument.tsx

**Prerequisite:** Task 6 (LaborClient) must be done first.

**Files:**
- Modify: `src/components/labor/Step3Dokument.tsx` (lines ~69, ~123)

- [ ] **Step 1: Main grid (line ~69)**

  **Before:**
  ```tsx
  <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '28px', alignItems: 'start' }}>
  ```
  **After:**
  ```tsx
  <div className="flex flex-col md:grid md:grid-cols-[1fr_360px] gap-7 items-start">
  ```

- [ ] **Step 2: Sticky sidebar (line ~123)**

  **Before:**
  ```tsx
  <div style={{ position: 'sticky', top: '80px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
  ```
  **After:**
  ```tsx
  <div className="md:sticky md:top-[100px] flex flex-col gap-[14px]">
  ```

- [ ] **Step 3: Run build check**
  ```bash
  npm run build && npm run lint
  ```

- [ ] **Step 4: Commit**
  ```bash
  git add src/components/labor/Step3Dokument.tsx
  git commit -m "Responsive: Step3 grid + sticky top bug fix (80→100px)"
  ```

---

## Task 13 — Block D: DocPreviewModal.tsx

**Files:**
- Modify: `src/components/labor/DocPreviewModal.tsx` (lines ~459, ~487, ~490, ~495)

- [ ] **Step 1: Overlay padding → clamp (line ~459)**

  **Before:**
  ```tsx
  style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'stretch', justifyContent: 'center', padding: '20px' }}
  ```
  **After** (change only `padding`):
  ```tsx
  style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'stretch', justifyContent: 'center', padding: 'clamp(8px, 3vw, 20px)' }}
  ```

- [ ] **Step 2: Body grid (line ~487)**

  **Before:**
  ```tsx
  <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 340px', overflow: 'hidden', minHeight: 0 }}>
  ```
  **After:**
  ```tsx
  <div className="flex flex-col md:grid md:grid-cols-[1fr_340px] overflow-hidden min-h-0 flex-1">
  ```

- [ ] **Step 3: Left panel (line ~490)**

  **Before:**
  ```tsx
  <div style={{ overflow: 'auto', padding: '24px', borderRight: '1px solid #E4E0E0', minHeight: 0 }}>
  ```
  **After:**
  ```tsx
  <div className="overflow-auto p-6 border-b md:border-b-0 md:border-r border-[#E4E0E0] min-h-0 max-h-[45vh] md:max-h-none">
  ```
  (`max-h-[45vh]` on mobile prevents preview from consuming the full screen height)

- [ ] **Step 4: Right panel (line ~495)**

  **Before:**
  ```tsx
  <div style={{ display: 'flex', flexDirection: 'column', background: '#F4F3F3', overflow: 'hidden' }}>
  ```
  **After:**
  ```tsx
  <div className="flex flex-col overflow-hidden flex-1 md:flex-none" style={{ background: '#F4F3F3' }}>
  ```

- [ ] **Step 5: Run build check**
  ```bash
  npm run build && npm run lint
  ```

- [ ] **Step 6: Commit**
  ```bash
  git add src/components/labor/DocPreviewModal.tsx
  git commit -m "Responsive: DocPreviewModal stacked mobile layout"
  ```

---

## Task 14 — Block D: FortbildnerClient.tsx

**Files:**
- Modify: `src/components/fortbildner/FortbildnerClient.tsx` (lines ~111, ~248)

- [ ] **Step 1: Seiten-Padding (line ~111)**

  **Before:**
  ```tsx
  <div style={{ maxWidth: '860px', margin: '0 auto', padding: '40px 48px' }}>
  ```
  **After:**
  ```tsx
  <div className="max-w-[860px] mx-auto px-4 py-8 md:px-12 md:py-10">
  ```

- [ ] **Step 2: Tool-Grid (line ~248)**

  **Before:**
  ```tsx
  <div id="tools-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '16px' }}>
  ```
  **After:**
  ```tsx
  <div id="tools-grid" className="grid grid-cols-1 sm:grid-cols-3 gap-[10px] mb-4">
  ```

- [ ] **Step 3: Run build check**
  ```bash
  npm run build && npm run lint
  ```

- [ ] **Step 4: Commit**
  ```bash
  git add src/components/fortbildner/FortbildnerClient.tsx
  git commit -m "Responsive: FortbildnerClient padding + tool grid"
  ```

---

## Task 15 — Block D: Station1.tsx, Station2.tsx, Station3.tsx

**Files:**
- Modify: `src/components/fortbildner/Station1.tsx` (line ~140)
- Modify: `src/components/fortbildner/Station2.tsx` (lines ~137, ~168)
- Modify: `src/components/fortbildner/Station3.tsx` (line ~110)

- [ ] **Step 1: Station1.tsx — line ~140**

  **Before:**
  ```tsx
  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
  ```
  **After:**
  ```tsx
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
  ```

- [ ] **Step 2: Station2.tsx — line ~137**

  **Before:**
  ```tsx
  <div style={{ padding: '14px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
  ```
  **After:**
  ```tsx
  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-[14px]">
  ```

- [ ] **Step 3: Station2.tsx — line ~168**

  **Before:**
  ```tsx
  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
  ```
  **After:**
  ```tsx
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
  ```

- [ ] **Step 4: Station3.tsx — line ~110**

  **Before:**
  ```tsx
  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
  ```
  **After:**
  ```tsx
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
  ```

- [ ] **Step 5: Run build check**
  ```bash
  npm run build && npm run lint
  ```

- [ ] **Step 6: Commit**
  ```bash
  git add src/components/fortbildner/Station1.tsx src/components/fortbildner/Station2.tsx src/components/fortbildner/Station3.tsx
  git commit -m "Responsive: Station1/2/3 grids single-column on mobile"
  ```

---

## Task 16 — Finale Verifikation

**Prerequisite:** All tasks 1–15 complete and the dev server is running (`npm run dev -- -p 3099`).

### Step 1 — Residual overflow audit

Run these greps and inspect any result not already addressed in tasks 1–15:

```bash
cd src && grep -rn "gridTemplateColumns" components app --include="*.tsx" | grep -v admin | grep -v pdf
grep -rn "overflow: 'hidden'" components app --include="*.tsx" | grep -v admin | grep -v pdf | grep -v "border-radius\|card\|card\|labi\|Labi\|modal\|Modal"
```

Expected: all `gridTemplateColumns` entries are now Tailwind classes. Any remaining `overflow: 'hidden'` should be only decorative card borders (not scrollable containers).

### Step 2 — Playwright screenshots

Save this as `test-responsive.js` in the project root (delete after use):

```js
const { chromium } = require('./node_modules/playwright')
;(async () => {
  const browser = await chromium.launch()
  const storage = {
    cookies: [],
    origins: [{ origin: 'http://localhost:3099', localStorage: [{ name: 'ki-labor-welcomed-v1', value: '1' }] }]
  }
  const viewports = [
    { width: 320, height: 568, name: '320-portrait' },
    { width: 375, height: 812, name: '375-portrait' },
    { width: 568, height: 320, name: '568-landscape' },
    { width: 812, height: 375, name: '812-landscape' },
  ]
  for (const vp of viewports) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, storageState: storage })
    const page = await ctx.newPage()
    await page.goto('http://localhost:3099')
    await page.waitForLoadState('networkidle')
    await page.screenshot({ path: `ss-${vp.name}-home.png`, fullPage: true })
    await page.goto('http://localhost:3099/labor')
    await page.waitForLoadState('networkidle')
    await page.screenshot({ path: `ss-${vp.name}-labor.png` })
    await ctx.close()
  }
  await browser.close()
  console.log('Screenshots saved.')
})()
```

```bash
node test-responsive.js
```

- [ ] **320-portrait — home:** Hero is single column, ModuleGrid 2-col, table shows scroll affordance, CTA stacked
- [ ] **320-portrait — labor:** StepIndicator shows 3 circles (no labels) without overflow — no horizontal scroll
- [ ] **375-portrait — home:** CTA arrow uses clamp font, yellow block fills full width
- [ ] **568-landscape — home:** Hero 1-col (768px breakpoint not met), all text readable
- [ ] **568-landscape — labor:** StepIndicator + LaborClient no overflow

### Step 3 — SourceChatModal at 568×320

Open http://localhost:3099 in Chrome DevTools device simulation at **568×320 (landscape)**. Click any entry in the knowledge base table to open SourceChatModal. Verify:
- Modal fits within viewport height (`min(600px, 85vh)` = 272px)
- Chat input is visible and reachable
- Modal can be closed with ESC or the ✕ button

### Step 4 — Nav at 320px and 200% browser zoom

- **320px:** Verify logo + 3 nav links fit in one row without overlap
- **200% zoom (Startseite):** Increase browser zoom to 200% (Cmd/Ctrl +). Verify Hero, ModuleGrid, CTA remain usable. No text clips, no horizontal overflow on `<body>`.

### Step 5 — DocPreviewModal with virtual keyboard

Open http://localhost:3099/labor, run a research session (Step 1 → Step 2 → Step 3), open the doc preview. In DevTools mobile simulation, tap the chat input. Verify the input field remains visible above the simulated keyboard area.

### Step 6 — CLS measurement

```bash
# In a separate terminal with the dev server running:
npx lighthouse http://localhost:3099 --only-categories=performance --output=json --output-path=./lighthouse-report.json 2>/dev/null
node -e "const r=require('./lighthouse-report.json'); console.log('CLS:', r.audits['cumulative-layout-shift'].displayValue)"
```

Expected: CLS < 0.1 (all layout changes are pure CSS/SSR — no JS-triggered reflows).

### Step 7 — Cleanup and final commit

```bash
del test-responsive.js lighthouse-report.json
for /f "wildcard" %f in (ss-*.png) do del "%f"
git status
# Only commit if there are cleanup changes
```

---

## Parallel execution note

Blocks A (tasks 1–4), B (tasks 5–9), and D (tasks 13–15) have no shared files and can run concurrently. Block C (tasks 10–12) must wait for Task 6 (LaborClient) from Block B. Recommended order when using subagent-driven development:

1. Start A + B + D in parallel
2. Once Task 6 is complete, start C
3. Run Task 16 after everything lands
