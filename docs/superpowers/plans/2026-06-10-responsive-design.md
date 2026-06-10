# Responsive Design Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make every public-facing page of KI Labor Schule fully usable on mobile (320px+) by converting fixed-pixel inline-style layouts to responsive Tailwind classes.

**Architecture:** Mobile-first Tailwind v4 with `md:` (768px) as the sole main breakpoint. Layout properties (display, grid, flex, padding, margin, width) migrate from inline styles to Tailwind classes. Decorative inline styles (color, background, border-radius, box-shadow) stay untouched. Blocks A, B, D are independent and run in parallel. Block C must wait for Block B (LaborClient padding must be done first).

**Tech Stack:** Next.js 14 App Router, TypeScript, Tailwind CSS v4 (CSS-first `@theme {}` in `globals.css` — no `tailwind.config.ts`). Dev server on port 3099.

---

**Critical Rule before every task:** When you move a CSS property from `style={{}}` to a Tailwind class, delete that property from `style={{}}` completely. Inline styles always override Tailwind on the same property, even with `!important`. If `style={{}}` becomes empty after the migration, remove the `style` attribute entirely.

**Build check for every task:** `npm run build && npm run lint` — must produce 0 errors. Pre-existing Tailwind-plugin warnings about `bw-*` custom tokens are expected and acceptable.

---

## File Map

| File | Task | Change |
|---|---|---|
| `src/app/page.tsx` | 1, 2 | Hero grid, h1 clamp, sections padding, CTA block |
| `src/components/content/ModuleGrid.tsx` | 3 | grid-cols-4 → 2 on mobile |
| `src/components/content/WissensdatenbankTable.tsx` | 4 | overflow-x-auto wrapper pattern |
| `src/components/layout/Nav.tsx` | 5 | Link padding responsive |
| `src/components/labi/LabiFAB.tsx` | 5 | Safe-area bottom offset |
| `src/components/labor/LaborClient.tsx` | 6 | Padding responsive |
| `src/components/labor/StepIndicator.tsx` | 6 | Connector + label compact |
| `src/app/impressum/page.tsx` | 7 | Outer padding Tailwind |
| `src/app/datenschutz/page.tsx` | 7 | Outer padding Tailwind |
| `src/components/labi/WelcomeModal.tsx` | 8 | InfoCards + padding clamp |
| `src/components/labi/SourceChatModal.tsx` | 9 | height: min(600px, 85vh) |
| `src/components/labor/Step1Thema.tsx` | 10 | Grid + FlaskAnimation scaled |
| `src/components/labor/Step2Ergebnisse.tsx` | 11 | Grid + sticky fix |
| `src/components/labor/Step3Dokument.tsx` | 12 | Grid + sticky fix |
| `src/components/labor/DocPreviewModal.tsx` | 13 | Stacked mobile layout |
| `src/components/fortbildner/FortbildnerClient.tsx` | 14 | Padding + tool grid |
| `src/components/fortbildner/Station1.tsx` | 15 | 2-col grid mobile |
| `src/components/fortbildner/Station2.tsx` | 15 | 2-col grids (×2) mobile |
| `src/components/fortbildner/Station3.tsx` | 15 | 2-col grid mobile |

---

## Task 1 — Block A: page.tsx — Hero section

**Files:**
- Modify: `src/app/page.tsx` (lines ~41-71)

**Context:** The hero `<section>` has `className="grid items-center gap-12"` and a `style` with `gridTemplateColumns: '60% 1fr'` and `padding: '56px 64px'`. On mobile, this creates a 2-column layout inside a 375px viewport — unreadable.

- [ ] **Step 1: Apply hero section change**

  **Before (line 41-43):**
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
  (Remove `padding` and `gridTemplateColumns` from `style`. Keep only `background`.)

- [ ] **Step 2: Apply H1 font-size clamp**

  **Before (line ~50):**
  ```tsx
  <h1 style={{ fontSize: '48px', fontWeight: 900, color: '#fff', lineHeight: 1.05, marginBottom: '10px', letterSpacing: '-.02em' }}>
  ```
  **After:** Change only `fontSize`:
  ```tsx
  <h1 style={{ fontSize: 'clamp(28px, 7vw, 48px)', fontWeight: 900, color: '#fff', lineHeight: 1.05, marginBottom: '10px', letterSpacing: '-.02em' }}>
  ```

- [ ] **Step 3: Run build check**

  ```bash
  npm run build && npm run lint
  ```
  Expected: 0 errors

- [ ] **Step 4: Commit**

  ```bash
  git add src/app/page.tsx
  git commit -m "Responsive: hero grid cols + H1 clamp font"
  ```

---

## Task 2 — Block A: page.tsx — Sections, divider, CTA block

**Files:**
- Modify: `src/app/page.tsx` (lines ~74, 90, 93, 106-130)

- [ ] **Step 1: Apply module section padding (line ~74)**

  **Before:**
  ```tsx
  <section style={{ padding: '56px 64px' }}>
  ```
  **After:**
  ```tsx
  <section className="px-4 py-10 md:px-16 md:py-14">
  ```

- [ ] **Step 2: Apply divider margin (line ~90)**

  **Before:**
  ```tsx
  <hr style={{ border: 'none', borderTop: '2px solid #2A2623', margin: '0 64px' }} />
  ```
  **After:**
  ```tsx
  <hr className="mx-4 md:mx-16" style={{ border: 'none', borderTop: '2px solid #2A2623' }} />
  ```

- [ ] **Step 3: Apply Wissensdatenbank section padding (line ~93)**

  **Before:**
  ```tsx
  <section id="wissensdatenbank" style={{ padding: '48px 64px' }}>
  ```
  **After:**
  ```tsx
  <section id="wissensdatenbank" className="px-4 py-10 md:px-16 md:py-12">
  ```

- [ ] **Step 4: Apply CTA outer wrapper (line ~106)**

  **Before:**
  ```tsx
  <div style={{ margin: '0 64px 56px', display: 'flex', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 4px 32px rgba(42,38,35,.12)' }}>
  ```
  **After:**
  ```tsx
  <div className="mx-4 mb-10 md:mx-16 md:mb-14 flex flex-col md:flex-row" style={{ borderRadius: '12px', overflow: 'hidden', boxShadow: '0 4px 32px rgba(42,38,35,.12)' }}>
  ```

- [ ] **Step 5: Apply CTA left part (line ~108)**

  **Before:**
  ```tsx
  <div style={{ flex: '0 0 65%', background: '#2A2623', padding: '44px 48px' }}>
  ```
  **After:**
  ```tsx
  <div className="w-full md:w-[65%] p-6 md:p-11 md:px-12" style={{ background: '#2A2623' }}>
  ```

- [ ] **Step 6: Apply CTA right part (lines ~122-126)**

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
  Expected: 0 errors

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
- Modify: `src/components/content/WissensdatenbankTable.tsx` (lines ~131-142)

**Context:** The table container has `overflow: 'hidden'` for border-radius clipping. This blocks horizontal scroll on mobile. Solution: add a new outer wrapper that owns the scroll, then remove `overflow: hidden` from the inner container.

- [ ] **Step 1: Add outer scroll wrapper and fix inner container**

  **Before (lines ~131-142):**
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
  Changes: (1) add new outer `<div className="overflow-x-auto rounded-[14px]">`, (2) change `overflow: 'hidden'` to `overflow: 'visible'`, (3) add `minWidth: '640px'` to table.

- [ ] **Step 2: Add closing `</div>` for the outer wrapper**

  Find the `</div>` that closes the original container div (the one that now has `overflow: 'visible'`). After that `</div>`, add a new `</div>` to close the outer scroll wrapper.

- [ ] **Step 3: Run build check**

  ```bash
  npm run build && npm run lint
  ```
  Expected: 0 errors

- [ ] **Step 4: Commit**

  ```bash
  git add src/components/content/WissensdatenbankTable.tsx
  git commit -m "Responsive: WissensdatenbankTable horizontal scroll"
  ```

---

## Task 5 — Block B: Nav.tsx + LabiFAB.tsx

**Files:**
- Modify: `src/components/layout/Nav.tsx` (lines ~8, 14, 20, 26)
- Modify: `src/components/labi/LabiFAB.tsx` (line ~11)

- [ ] **Step 1: Nav.tsx — All 3 navigation links: px-5 → px-2 sm:px-5**

  The 3 nav links at lines ~14, ~20, ~26 each contain `px-5`. Change all 3 to `px-2 sm:px-5`.

  **Before (same pattern on lines ~14, ~20, ~26):**
  ```tsx
  className="relative top-0.5 flex h-[60px] items-center border-b-2 border-transparent px-5 text-sm font-medium text-bw-gray6 transition-colors hover:border-bw-yellow hover:text-bw-black"
  ```
  **After:**
  ```tsx
  className="relative top-0.5 flex h-[60px] items-center border-b-2 border-transparent px-2 sm:px-5 text-sm font-medium text-bw-gray6 transition-colors hover:border-bw-yellow hover:text-bw-black"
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
  (96px instead of 80px — prevents FAB from hiding behind iOS Safari browser toolbar)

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

- [ ] **Step 2: StepIndicator.tsx — Label text size**

  **Before (line ~24):**
  ```tsx
  <span className="text-sm font-medium text-bw-gray6">{step.label}</span>
  ```
  **After:**
  ```tsx
  <span className="text-xs sm:text-sm font-medium text-bw-gray6">{step.label}</span>
  ```

- [ ] **Step 3: StepIndicator.tsx — Connector line width**

  **Before (line ~27):**
  ```tsx
  <div className={`w-12 h-px mx-3 ${currentStep > step.n ? 'bg-bw-black' : 'bg-bw-gray2'}`} />
  ```
  **After:**
  ```tsx
  <div className={`w-6 sm:w-12 h-px mx-1 sm:mx-3 ${currentStep > step.n ? 'bg-bw-black' : 'bg-bw-gray2'}`} />
  ```

- [ ] **Step 4: Run build check**

  ```bash
  npm run build && npm run lint
  ```

- [ ] **Step 5: Commit**

  ```bash
  git add src/components/labor/LaborClient.tsx src/components/labor/StepIndicator.tsx
  git commit -m "Responsive: LaborClient padding + StepIndicator compact"
  ```

---

## Task 7 — Block B: impressum/page.tsx + datenschutz/page.tsx

**Files:**
- Modify: `src/app/impressum/page.tsx` (line ~9)
- Modify: `src/app/datenschutz/page.tsx` (line ~9)

Both files share the identical outer wrapper pattern.

- [ ] **Step 1: impressum/page.tsx — outer wrapper**

  **Before (line ~9):**
  ```tsx
  <div style={{ maxWidth: '720px', margin: '0 auto', padding: '64px 48px' }}>
  ```
  **After:**
  ```tsx
  <div className="max-w-[720px] mx-auto px-4 py-10 md:px-12 md:py-16">
  ```
  (Remove `style` attribute entirely)

- [ ] **Step 2: datenschutz/page.tsx — outer wrapper**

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
- Modify: `src/components/labi/WelcomeModal.tsx` (lines ~84-89, ~150, ~170)

- [ ] **Step 1: Header padding → clamp (line ~84-89)**

  **Before:**
  ```tsx
  <div style={{
    background: 'radial-gradient(ellipse at 50% 140%, #3D3430 0%, #2A2623 55%)',
    padding: '32px 32px 28px',
    textAlign: 'center',
    position: 'relative',
  }}>
  ```
  **After:** Change only `padding`:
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

- [ ] **Step 3: InfoCards div → Tailwind (line ~170)**

  **Before:**
  ```tsx
  <div style={{ display: 'flex', gap: '10px', marginBottom: '22px' }}>
  ```
  **After:**
  ```tsx
  <div className="flex flex-col sm:flex-row gap-[10px] mb-[22px]">
  ```
  (Remove `style` attribute entirely)

- [ ] **Step 4: Run build check**

  ```bash
  npm run build && npm run lint
  ```

- [ ] **Step 5: Commit**

  ```bash
  git add src/components/labi/WelcomeModal.tsx
  git commit -m "Responsive: WelcomeModal InfoCards + padding clamp"
  ```

---

## Task 9 — Block B: SourceChatModal.tsx

**Files:**
- Modify: `src/components/labi/SourceChatModal.tsx` (line ~136)

**Context:** `height: '600px'` ist auf Landscape-Viewports (568×320) zu groß und schneidet das Modal ab.

- [ ] **Step 1: Change fixed height to viewport-aware value (line ~136)**

  **Before:**
  ```tsx
  style={{ width: '720px', maxWidth: '95vw', height: '600px', maxHeight: '90vh', background: '#fff', borderRadius: '16px', boxShadow: '0 24px 80px rgba(42,38,35,.28)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
  ```
  **After:** Change only `height`:
  ```tsx
  style={{ width: '720px', maxWidth: '95vw', height: 'min(600px, 85vh)', maxHeight: '90vh', background: '#fff', borderRadius: '16px', boxShadow: '0 24px 80px rgba(42,38,35,.28)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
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
- Modify: `src/components/labor/Step1Thema.tsx` (lines ~205, ~281-284)

- [ ] **Step 1: Grid layout (line ~205)**

  **Before:**
  ```tsx
  <div className="grid grid-cols-[1fr_260px] gap-8 items-start">
  ```
  **After:**
  ```tsx
  <div className="grid grid-cols-1 md:grid-cols-[1fr_260px] gap-8 items-start">
  ```

- [ ] **Step 2: FlaskAnimation — scale on mobile instead of hide (lines ~281-284)**

  **Before:**
  ```tsx
  <div>
    <FlaskAnimation fillPercent={fillPercent} selectedModules={selectedModules} />
  </div>
  ```
  **After:**
  ```tsx
  <div className="flex justify-center md:block">
    <div className="scale-75 md:scale-100 origin-center">
      <FlaskAnimation fillPercent={fillPercent} selectedModules={selectedModules} />
    </div>
  </div>
  ```
  (The flask animation is the app's visual identity — shown at 75% scale on mobile, full size on desktop)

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

**Accessibility note:** Use `flex-col` (NOT `flex-col-reverse`). `flex-col-reverse` reverses DOM order, breaking tab navigation and screenreaders. On mobile, the sidebar (with CTA) appears below the source list — the correct accessible reading order (content first, then action).

- [ ] **Step 1: Main grid (line ~484)**

  **Before:**
  ```tsx
  <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '28px', alignItems: 'start' }}>
  ```
  **After:**
  ```tsx
  <div className="flex flex-col md:grid md:grid-cols-[1fr_360px] gap-7 items-start">
  ```
  (Remove `style` attribute entirely — it had only layout properties)

- [ ] **Step 2: Sticky sidebar (line ~615)**

  **Before:**
  ```tsx
  <div style={{ position: 'sticky', top: '80px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
  ```
  **After:**
  ```tsx
  <div className="md:sticky md:top-[100px] flex flex-col gap-[14px]">
  ```
  (Remove `style` attribute entirely. `top: 100px` fixes existing bug: Nav 60px + Ticker 34px + 6px buffer = 100px, not 80px)

- [ ] **Step 3: Run build check**

  ```bash
  npm run build && npm run lint
  ```

- [ ] **Step 4: Commit**

  ```bash
  git add src/components/labor/Step2Ergebnisse.tsx
  git commit -m "Responsive: Step2 grid + sticky top bug fix"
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
  (Remove `style` attribute entirely)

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
  git commit -m "Responsive: Step3 grid + sticky top bug fix"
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
  **After:** Change only `padding`:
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
  (Remove `style` attribute entirely)

- [ ] **Step 3: Left panel (line ~490)**

  **Before:**
  ```tsx
  <div style={{ overflow: 'auto', padding: '24px', borderRight: '1px solid #E4E0E0', minHeight: 0 }}>
  ```
  **After:**
  ```tsx
  <div className="overflow-auto p-6 border-b md:border-b-0 md:border-r border-[#E4E0E0] min-h-0 max-h-[45vh] md:max-h-none">
  ```
  (Remove `style` attribute entirely. `max-h-[45vh]` on mobile prevents preview from taking the full screen)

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
  (Remove `style` attribute entirely)

- [ ] **Step 2: Tool-Grid (line ~248)**

  **Before:**
  ```tsx
  <div id="tools-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '16px' }}>
  ```
  **After:**
  ```tsx
  <div id="tools-grid" className="grid grid-cols-1 sm:grid-cols-3 gap-[10px] mb-4">
  ```
  (Remove `style` attribute entirely)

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

- [ ] **Step 1: Station1.tsx — 2-column grid (line ~140)**

  **Before:**
  ```tsx
  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
  ```
  **After:**
  ```tsx
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
  ```

- [ ] **Step 2: Station2.tsx — First grid (line ~137)**

  **Before:**
  ```tsx
  <div style={{ padding: '14px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
  ```
  **After:**
  ```tsx
  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-[14px]">
  ```

- [ ] **Step 3: Station2.tsx — Second grid (line ~168)**

  **Before:**
  ```tsx
  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
  ```
  **After:**
  ```tsx
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
  ```

- [ ] **Step 4: Station3.tsx — 2-column grid (line ~110)**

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

**Prerequisite:** All tasks 1–15 complete.

- [ ] **Step 1: Full build + lint**

  ```bash
  npm run build && npm run lint
  ```
  Expected: 0 errors, 0 new warnings (pre-existing bw-* token warnings are acceptable)

- [ ] **Step 2: Take Playwright screenshots at 375×812**

  Save this as `test-responsive.js` in the project root (delete after use):

  ```js
  const { chromium } = require('./node_modules/playwright')
  ;(async () => {
    const browser = await chromium.launch()
    const ctx = await browser.newContext({
      viewport: { width: 375, height: 812 },
      storageState: {
        cookies: [],
        origins: [{
          origin: 'http://localhost:3099',
          localStorage: [{ name: 'ki-labor-welcomed-v1', value: '1' }]
        }]
      }
    })
    const page = await ctx.newPage()
    await page.goto('http://localhost:3099')
    await page.waitForLoadState('networkidle')
    await page.screenshot({ path: 'ss-375-home.png', fullPage: true })
    await page.goto('http://localhost:3099/labor')
    await page.waitForLoadState('networkidle')
    await page.screenshot({ path: 'ss-375-labor.png', fullPage: true })
    await page.goto('http://localhost:3099/impressum')
    await page.waitForLoadState('networkidle')
    await page.screenshot({ path: 'ss-375-impressum.png', fullPage: true })
    await browser.close()
    console.log('Screenshots saved.')
  })()
  ```

  Run: `node test-responsive.js`
  (Dev server must be running on port 3099: `npm run dev -- -p 3099`)

- [ ] **Step 3: Verify screenshots**

  Open each screenshot and confirm:
  - `ss-375-home.png`: Hero is single column, ModuleGrid shows 2 columns, CTA is stacked (KI-Labor text above, yellow arrow below), table has scroll indicator
  - `ss-375-labor.png`: LaborClient has full-width layout with small padding, StepIndicator fits 3 steps, no horizontal overflow
  - `ss-375-impressum.png`: Content has comfortable reading margin, no clipped text

- [ ] **Step 4: Delete test artifacts**

  ```bash
  del test-responsive.js ss-375-home.png ss-375-labor.png ss-375-impressum.png
  ```

- [ ] **Step 5: Accessibility spot-check**

  Open http://localhost:3099/labor in Chrome DevTools → Device mode (375px).
  - Tab through Step2: focus moves in DOM order (Quellenlist → then Sidebar), not reversed
  - StepIndicator: all 3 step labels visible without overflow
  - LabiFAB: button is visible above the browser toolbar

- [ ] **Step 6: Final commit if any cleanup**

  ```bash
  git status
  # Only commit if there are actual changes
  git add -A
  git commit -m "Responsive design complete: all public pages mobile-ready"
  ```
