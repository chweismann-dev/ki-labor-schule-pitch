# Plan B: KI-Labor + LAbbI + PDF

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Den 3-Schritte-KI-Labor-Flow bauen, LAbbI-Agentin via Gemini anbinden (Streaming), Modul-Modal mit LAbbI-Chat, LAbbI-FAB, PDF-Export (Literaturübersicht + OnePager).

**Architecture:** KI-Labor ist ein Client Component mit Zustand-Store für Schritt-Navigation. Gemini-Streaming läuft über `/api/labi/stream` Route Handler. PDF-Generierung läuft serverseitig in einem eigenen Route Handler.

**Voraussetzung:** Plan A ist vollständig ausgeführt (DB, Seeding, Startseite laufen).

**Tech Stack:** Zustand · `@google/generative-ai` · `@react-pdf/renderer` · Zod · Pino

---

## Datei-Übersicht

```
src/
  store/
    useLabStore.ts
  agents/
    labi.ts
  lib/
    gemini.ts
    pdf/
      LiteraturuebersichtDoc.tsx
      OnePagerDoc.tsx
  app/
    labor/
      page.tsx
    api/
      labi/
        stream/route.ts
      pdf/
        route.ts
  components/
    labor/
      StepIndicator.tsx
      Step1Thema.tsx
      Step2Ergebnisse.tsx
      Step3Dokument.tsx
      ModuleChip.tsx
      ResultCard.tsx
      FlaskAnimation.tsx
    labi/
      LabiFAB.tsx
      LabiPanel.tsx
      LabiMessage.tsx
      useLabiChat.ts
  actions/
    research.ts
    documents.ts
```

---

## Task 1: Zustand-Store für KI-Labor

**Files:**
- Create: `src/store/useLabStore.ts`

- [ ] **Schritt 1: Failing-Test schreiben**

```typescript
// src/store/useLabStore.test.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { useLabStore } from './useLabStore'

describe('useLabStore', () => {
  beforeEach(() => {
    useLabStore.setState({
      step: 1, thema: '', selectedModules: [], sessionId: null, isLabiOpen: false,
    })
  })

  it('startet auf Schritt 1', () => {
    expect(useLabStore.getState().step).toBe(1)
  })

  it('toggleModule fügt Modul hinzu und entfernt es wieder', () => {
    useLabStore.getState().toggleModule('M1')
    expect(useLabStore.getState().selectedModules).toContain('M1')
    useLabStore.getState().toggleModule('M1')
    expect(useLabStore.getState().selectedModules).not.toContain('M1')
  })

  it('reset setzt alles zurück', () => {
    useLabStore.getState().setThema('Test')
    useLabStore.getState().toggleModule('M3')
    useLabStore.getState().reset()
    expect(useLabStore.getState().thema).toBe('')
    expect(useLabStore.getState().selectedModules).toHaveLength(0)
  })
})
```

- [ ] **Schritt 2: Test ausführen — muss scheitern**

```bash
npm test -- src/store/useLabStore.test.ts
```

Erwartetes Ergebnis: FAIL — "Cannot find module './useLabStore'"

- [ ] **Schritt 3: `src/store/useLabStore.ts` erstellen**

```typescript
// src/store/useLabStore.ts
import { create } from 'zustand'

export type Step = 1 | 2 | 3
export type ModuleId = 'M1' | 'M2' | 'M3' | 'M4' | 'M5' | 'M6' | 'M7' | 'M8'

interface LabStore {
  step: Step
  thema: string
  selectedModules: ModuleId[]
  sessionId: string | null
  isLabiOpen: boolean
  setStep: (step: Step) => void
  setThema: (thema: string) => void
  toggleModule: (module: ModuleId) => void
  setSessionId: (id: string) => void
  toggleLabi: () => void
  reset: () => void
}

export const useLabStore = create<LabStore>((set) => ({
  step: 1,
  thema: '',
  selectedModules: [],
  sessionId: null,
  isLabiOpen: false,
  setStep: (step) => set({ step }),
  setThema: (thema) => set({ thema }),
  toggleModule: (module) =>
    set((state) => ({
      selectedModules: state.selectedModules.includes(module)
        ? state.selectedModules.filter((m) => m !== module)
        : [...state.selectedModules, module],
    })),
  setSessionId: (sessionId) => set({ sessionId }),
  toggleLabi: () => set((state) => ({ isLabiOpen: !state.isLabiOpen })),
  reset: () =>
    set({ step: 1, thema: '', selectedModules: [], sessionId: null }),
}))
```

- [ ] **Schritt 4: Test erneut ausführen — muss bestehen**

```bash
npm test -- src/store/useLabStore.test.ts
```

Erwartetes Ergebnis: PASS (3 Tests)

- [ ] **Schritt 5: Commit**

```bash
git add src/store/useLabStore.ts src/store/useLabStore.test.ts
git commit -m "Add Zustand store for KI-Labor"
```

---

## Task 2: Server Actions für ResearchSession + GeneratedDocument

**Files:**
- Create: `src/actions/research.ts`
- Create: `src/actions/documents.ts`

- [ ] **Schritt 1: Failing-Tests schreiben**

```typescript
// src/actions/research.test.ts
import { describe, it, expect, vi } from 'vitest'

vi.mock('@/db/index', () => ({
  db: {
    insert: vi.fn(() => ({
      values: vi.fn(() => ({
        returning: vi.fn(() => Promise.resolve([{ id: 'test-uuid', thema: 'Test', module: ['M1'], createdAt: new Date() }])),
      })),
    })),
  },
}))

vi.mock('@/db/schema', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/db/schema')>()
  return { ...actual }
})

import { createResearchSession } from './research'

describe('createResearchSession', () => {
  it('gibt Fehler zurück wenn Thema leer', async () => {
    const result = await createResearchSession({ thema: '', module: ['M1'] })
    expect(result.error).toBeTruthy()
    expect(result.data).toBeNull()
  })

  it('gibt Fehler zurück wenn keine Module gewählt', async () => {
    const result = await createResearchSession({ thema: 'Test', module: [] })
    expect(result.error).toBeTruthy()
  })
})
```

- [ ] **Schritt 2: Test ausführen — muss scheitern**

```bash
npm test -- src/actions/research.test.ts
```

Erwartetes Ergebnis: FAIL

- [ ] **Schritt 3: `src/actions/research.ts` erstellen**

```typescript
// src/actions/research.ts
'use server'

import { z } from 'zod'
import { db } from '@/db/index'
import { researchSessions, type ResearchSession } from '@/db/schema'
import { logger } from '@/lib/logger'

const schema = z.object({
  thema: z.string().min(3, 'Thema muss mindestens 3 Zeichen haben'),
  module: z.array(z.string()).min(1, 'Mindestens ein Modul muss gewählt sein'),
})

type Result<T> = { data: T; error: null } | { data: null; error: { code: string; message: string } }

export async function createResearchSession(
  input: z.infer<typeof schema>
): Promise<Result<ResearchSession>> {
  const parsed = schema.safeParse(input)
  if (!parsed.success) {
    return {
      data: null,
      error: { code: 'VALIDATION_ERROR', message: parsed.error.errors[0].message },
    }
  }

  try {
    const [session] = await db
      .insert(researchSessions)
      .values({ thema: parsed.data.thema, module: parsed.data.module })
      .returning()
    return { data: session, error: null }
  } catch (err) {
    logger.error({ err }, 'createResearchSession failed')
    return { data: null, error: { code: 'INTERNAL_ERROR', message: 'Sitzung konnte nicht erstellt werden' } }
  }
}
```

- [ ] **Schritt 4: `src/actions/documents.ts` erstellen**

```typescript
// src/actions/documents.ts
'use server'

import { z } from 'zod'
import { db } from '@/db/index'
import { generatedDocuments, type GeneratedDocument } from '@/db/schema'
import { logger } from '@/lib/logger'

const schema = z.object({
  sessionId: z.string().uuid(),
  typ: z.enum(['Literaturuebersicht', 'OnePager']),
})

type Result<T> = { data: T; error: null } | { data: null; error: { code: string; message: string } }

export async function createGeneratedDocument(
  input: z.infer<typeof schema>
): Promise<Result<GeneratedDocument>> {
  const parsed = schema.safeParse(input)
  if (!parsed.success) {
    return { data: null, error: { code: 'VALIDATION_ERROR', message: parsed.error.errors[0].message } }
  }

  try {
    const [doc] = await db
      .insert(generatedDocuments)
      .values({ sessionId: parsed.data.sessionId, typ: parsed.data.typ })
      .returning()
    return { data: doc, error: null }
  } catch (err) {
    logger.error({ err }, 'createGeneratedDocument failed')
    return { data: null, error: { code: 'INTERNAL_ERROR', message: 'Dokument konnte nicht gespeichert werden' } }
  }
}
```

- [ ] **Schritt 5: Test erneut ausführen**

```bash
npm test -- src/actions/research.test.ts
```

Erwartetes Ergebnis: PASS

- [ ] **Schritt 6: Commit**

```bash
git add src/actions/research.ts src/actions/documents.ts src/actions/research.test.ts
git commit -m "Add Server Actions for ResearchSession and GeneratedDocument"
```

---

## Task 3: Gemini Client + LAbbI Agent

**Files:**
- Create: `src/lib/gemini.ts`
- Create: `src/agents/labi.ts`

- [ ] **Schritt 1: Failing-Test schreiben**

```typescript
// src/agents/labi.test.ts
import { describe, it, expect } from 'vitest'
import { buildSystemPrompt } from './labi'

describe('buildSystemPrompt', () => {
  it('enthält LAbbI-Identität', () => {
    const prompt = buildSystemPrompt({ context: 'general' })
    expect(prompt).toContain('LAbbI')
    expect(prompt).toContain('Deutsch')
  })

  it('enthält Modul-Kontext wenn angegeben', () => {
    const prompt = buildSystemPrompt({ context: 'module', moduleId: 'M3' })
    expect(prompt).toContain('M3')
  })

  it('enthält Recherche-Kontext wenn angegeben', () => {
    const prompt = buildSystemPrompt({ context: 'research', thema: 'KI und Bewertung' })
    expect(prompt).toContain('KI und Bewertung')
  })
})
```

- [ ] **Schritt 2: Test ausführen — muss scheitern**

```bash
npm test -- src/agents/labi.test.ts
```

Erwartetes Ergebnis: FAIL

- [ ] **Schritt 3: `src/lib/gemini.ts` erstellen**

```typescript
// src/lib/gemini.ts
import { GoogleGenerativeAI } from '@google/generative-ai'

if (!process.env.GEMINI_API_KEY) {
  throw new Error('GEMINI_API_KEY ist nicht gesetzt')
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)

export const geminiFlash = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })
```

- [ ] **Schritt 4: `src/agents/labi.ts` erstellen**

```typescript
// src/agents/labi.ts
type LabiContext =
  | { context: 'general' }
  | { context: 'module'; moduleId: string }
  | { context: 'research'; thema: string; moduleIds?: string[] }

export function buildSystemPrompt(ctx: LabiContext): string {
  const base = `Du bist LAbbI, die KI-Assistentin der Plattform "KI-Zentrum Schule".
Du begleitest Lehrkräfte, Lehrtrainer und Studierende bei der wissenschaftlichen Recherche zu KI in der Bildung.

Deine Persönlichkeit:
- Wissenschaftlich fundiert, aber verständlich und freundlich
- Antwortest immer auf Deutsch
- Gibst keine spekulativen Aussagen — nur belegbare Inhalte
- Bist präzise und strukturiert
- Empfiehlst konkrete nächste Schritte`

  if (ctx.context === 'module') {
    return `${base}

Aktueller Kontext: Du befindest dich im Modul ${ctx.moduleId}.
Beziehe dich auf die Inhalte dieses Moduls und beantworte fachspezifische Fragen dazu.`
  }

  if (ctx.context === 'research') {
    const moduleHint = ctx.moduleIds?.length
      ? `\nAusgewählte Module: ${ctx.moduleIds.join(', ')}`
      : ''
    return `${base}

Aktueller Kontext: Der Nutzer recherchiert zum Thema "${ctx.thema}".${moduleHint}
Kommentiere die gefundenen Quellen, erkläre Zusammenhänge und empfehle weiterführende Schritte.`
  }

  return `${base}

Aktueller Kontext: Startseite / allgemeiner Chat.
Erkläre die Plattform, hilf bei der Navigation und beantworte allgemeine Fragen zu KI & Bildung.`
}
```

- [ ] **Schritt 5: Test ausführen — muss bestehen**

```bash
npm test -- src/agents/labi.test.ts
```

Erwartetes Ergebnis: PASS (3 Tests)

- [ ] **Schritt 6: Commit**

```bash
git add src/lib/gemini.ts src/agents/labi.ts src/agents/labi.test.ts
git commit -m "Add Gemini client and LAbbI agent with system prompt"
```

---

## Task 4: Gemini Streaming Route Handler

**Files:**
- Create: `src/app/api/labi/stream/route.ts`

- [ ] **Schritt 1: `route.ts` erstellen**

```typescript
// src/app/api/labi/stream/route.ts
import { NextRequest } from 'next/server'
import { z } from 'zod'
import { geminiFlash } from '@/lib/gemini'
import { buildSystemPrompt } from '@/agents/labi'
import { logger } from '@/lib/logger'

export const runtime = 'nodejs'

const bodySchema = z.object({
  message: z.string().min(1).max(2000),
  context: z.discriminatedUnion('context', [
    z.object({ context: z.literal('general') }),
    z.object({ context: z.literal('module'), moduleId: z.string() }),
    z.object({
      context: z.literal('research'),
      thema: z.string(),
      moduleIds: z.array(z.string()).optional(),
    }),
  ]),
})

export async function POST(req: NextRequest): Promise<Response> {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON' }), { status: 400 })
  }

  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) {
    return new Response(JSON.stringify({ error: 'VALIDATION_ERROR' }), { status: 400 })
  }

  const { message, context } = parsed.data
  const systemPrompt = buildSystemPrompt(context)

  try {
    const chat = geminiFlash.startChat({
      systemInstruction: systemPrompt,
      history: [],
    })

    const result = await chat.sendMessageStream(message)

    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of result.stream) {
            const text = chunk.text()
            if (text) controller.enqueue(new TextEncoder().encode(text))
          }
        } finally {
          controller.close()
        }
      },
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch (err) {
    logger.error({ err }, 'LAbbI stream failed')
    return new Response(JSON.stringify({ error: 'AI_ERROR' }), { status: 500 })
  }
}
```

- [ ] **Schritt 2: Manuell testen**

Dev-Server starten und mit curl prüfen:

```bash
npm run dev
```

```bash
curl -X POST http://localhost:3000/api/labi/stream \
  -H "Content-Type: application/json" \
  -d '{"message":"Was ist LAbbI?","context":{"context":"general"}}' \
  --no-buffer
```

Erwartetes Ergebnis: Gestreamter Text kommt Stück für Stück an.

- [ ] **Schritt 3: Commit**

```bash
git add src/app/api/labi/stream/route.ts
git commit -m "Add Gemini streaming route handler for LAbbI"
```

---

## Task 5: LAbbI Chat-Hook + FAB

**Files:**
- Create: `src/components/labi/useLabiChat.ts`
- Create: `src/components/labi/LabiMessage.tsx`
- Create: `src/components/labi/LabiPanel.tsx`
- Create: `src/components/labi/LabiFAB.tsx`

- [ ] **Schritt 1: `useLabiChat.ts` erstellen**

```typescript
// src/components/labi/useLabiChat.ts
'use client'

import { useState, useCallback } from 'react'

export interface ChatMessage {
  role: 'user' | 'labi'
  text: string
}

type LabiContextInput =
  | { context: 'general' }
  | { context: 'module'; moduleId: string }
  | { context: 'research'; thema: string; moduleIds?: string[] }

export function useLabiChat(defaultContext: LabiContextInput = { context: 'general' }) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isStreaming, setIsStreaming] = useState(false)

  const sendMessage = useCallback(async (text: string, context = defaultContext) => {
    if (!text.trim() || isStreaming) return

    setMessages((prev) => [...prev, { role: 'user', text }])
    setIsStreaming(true)

    let accumulated = ''
    setMessages((prev) => [...prev, { role: 'labi', text: '' }])

    try {
      const res = await fetch('/api/labi/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, context }),
      })

      if (!res.ok || !res.body) throw new Error('Stream fehler')

      const reader = res.body.getReader()
      const decoder = new TextDecoder()

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        accumulated += decoder.decode(value, { stream: true })
        setMessages((prev) => {
          const next = [...prev]
          next[next.length - 1] = { role: 'labi', text: accumulated }
          return next
        })
      }
    } catch {
      setMessages((prev) => {
        const next = [...prev]
        next[next.length - 1] = { role: 'labi', text: 'Entschuldigung, es gab einen Fehler. Bitte versuche es erneut.' }
        return next
      })
    } finally {
      setIsStreaming(false)
    }
  }, [isStreaming, defaultContext])

  return { messages, isStreaming, sendMessage }
}
```

- [ ] **Schritt 2: `LabiMessage.tsx` erstellen**

```tsx
// src/components/labi/LabiMessage.tsx
interface LabiMessageProps {
  role: 'user' | 'labi'
  text: string
}

export function LabiMessage({ role, text }: LabiMessageProps) {
  if (role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="bg-bw-black text-white text-sm rounded-2xl rounded-br-sm px-4 py-2.5 max-w-[80%]">
          {text}
        </div>
      </div>
    )
  }

  return (
    <div className="flex gap-2.5">
      <div className="w-7 h-7 bg-bw-yellow rounded-full flex items-center justify-center font-black text-bw-black text-xs flex-shrink-0 mt-0.5">
        L
      </div>
      <div className="bg-bw-gray1 text-bw-gray6 text-sm rounded-2xl rounded-tl-sm px-4 py-2.5 max-w-[85%] leading-relaxed whitespace-pre-wrap">
        {text || <span className="animate-pulse text-bw-gray3">…</span>}
      </div>
    </div>
  )
}
```

- [ ] **Schritt 3: `LabiPanel.tsx` erstellen**

```tsx
// src/components/labi/LabiPanel.tsx
'use client'

import { useRef, useEffect, useState } from 'react'
import { useLabiChat } from './useLabiChat'
import { LabiMessage } from './LabiMessage'

interface LabiPanelProps {
  onClose: () => void
}

export function LabiPanel({ onClose }: LabiPanelProps) {
  const { messages, isStreaming, sendMessage } = useLabiChat({ context: 'general' })
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return
    sendMessage(input)
    setInput('')
  }

  return (
    <div className="w-80 bg-white rounded-2xl shadow-2xl border border-bw-gray2 flex flex-col overflow-hidden">
      <div className="bg-bw-black px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-bw-yellow rounded-full flex items-center justify-center font-black text-bw-black text-xs">
            L
          </div>
          <div>
            <p className="text-white text-sm font-bold">LAbbI</p>
            <p className="text-green-400 text-xs flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              Aktiv
            </p>
          </div>
        </div>
        <button onClick={onClose} className="text-white/60 hover:text-white text-lg leading-none">
          ×
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[200px] max-h-[400px]">
        {messages.length === 0 && (
          <p className="text-bw-gray4 text-sm text-center mt-8">
            Stelle mir eine Frage zu KI & Bildung
          </p>
        )}
        {messages.map((msg, i) => (
          <LabiMessage key={i} role={msg.role} text={msg.text} />
        ))}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSubmit} className="p-3 border-t border-bw-gray2 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Frag LAbbI…"
          disabled={isStreaming}
          className="flex-1 text-sm border border-bw-gray2 rounded-lg px-3 py-2 focus:outline-none focus:border-bw-black disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={isStreaming || !input.trim()}
          className="bg-bw-yellow text-bw-black rounded-lg px-3 py-2 text-sm font-bold hover:opacity-90 disabled:opacity-40 transition-opacity"
        >
          →
        </button>
      </form>
    </div>
  )
}
```

- [ ] **Schritt 4: `LabiFAB.tsx` erstellen**

```tsx
// src/components/labi/LabiFAB.tsx
'use client'

import { useState } from 'react'
import { LabiPanel } from './LabiPanel'

export function LabiFAB() {
  const [open, setOpen] = useState(false)

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {open && <LabiPanel onClose={() => setOpen(false)} />}
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-14 h-14 rounded-full bg-bw-black border-2 border-bw-yellow flex items-center justify-center shadow-lg hover:shadow-xl transition-shadow"
        aria-label="LAbbI öffnen"
      >
        <span className="font-black text-bw-yellow text-sm">L</span>
        <span className="absolute bottom-0.5 right-0.5 w-3 h-3 bg-green-400 rounded-full border-2 border-white" />
      </button>
    </div>
  )
}
```

- [ ] **Schritt 5: LabiFAB in Root Layout einbinden**

In `src/app/layout.tsx` LabiFAB importieren und vor `</body>` einfügen:

```tsx
// src/app/layout.tsx — ergänze den Import
import { LabiFAB } from '@/components/labi/LabiFAB'

// Im body, nach <main>:
<LabiFAB />
```

- [ ] **Schritt 6: Manuell testen**

```bash
npm run dev
```

Browser: `http://localhost:3000` → FAB rechts unten klicken → Panel öffnet sich → Nachricht senden → LAbbI antwortet streaming.

- [ ] **Schritt 7: Commit**

```bash
git add src/components/labi/ src/app/layout.tsx
git commit -m "Add LAbbI FAB, chat panel and streaming hook"
```

---

## Task 6: KI-Labor Layout + StepIndicator

**Files:**
- Create: `src/components/labor/StepIndicator.tsx`
- Create: `src/app/labor/page.tsx`

- [ ] **Schritt 1: `StepIndicator.tsx` erstellen**

```tsx
// src/components/labor/StepIndicator.tsx
interface StepIndicatorProps {
  currentStep: 1 | 2 | 3
}

const STEPS = [
  { n: 1, label: 'Thema & Module' },
  { n: 2, label: 'Ergebnisse' },
  { n: 3, label: 'Dokument' },
]

export function StepIndicator({ currentStep }: StepIndicatorProps) {
  return (
    <div className="flex items-center gap-0 mb-8">
      {STEPS.map((step, i) => (
        <div key={step.n} className="flex items-center">
          <div className={`flex items-center gap-2 ${currentStep === step.n ? 'opacity-100' : 'opacity-40'}`}>
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black ${
              currentStep >= step.n ? 'bg-bw-black text-white' : 'bg-bw-gray2 text-bw-gray5'
            }`}>
              {step.n}
            </div>
            <span className="text-sm font-medium text-bw-gray6">{step.label}</span>
          </div>
          {i < STEPS.length - 1 && (
            <div className={`w-12 h-px mx-3 ${currentStep > step.n ? 'bg-bw-black' : 'bg-bw-gray2'}`} />
          )}
        </div>
      ))}
    </div>
  )
}
```

- [ ] **Schritt 2: `src/app/labor/page.tsx` erstellen**

```tsx
// src/app/labor/page.tsx
import { db } from '@/db/index'
import { contentItems } from '@/db/schema'
import { LaborClient } from '@/components/labor/LaborClient'
import type { ContentItem } from '@/db/schema'

export default async function LaborPage() {
  const items = await db.select().from(contentItems)
  return <LaborClient allItems={items} />
}
```

- [ ] **Schritt 3: Commit**

```bash
git add src/components/labor/StepIndicator.tsx src/app/labor/page.tsx
git commit -m "Add KI-Labor page and StepIndicator"
```

---

## Task 7: KI-Labor Schritt 1 — Thema & Module

**Files:**
- Create: `src/components/labor/ModuleChip.tsx`
- Create: `src/components/labor/FlaskAnimation.tsx`
- Create: `src/components/labor/Step1Thema.tsx`
- Create: `src/components/labor/LaborClient.tsx`

- [ ] **Schritt 1: `ModuleChip.tsx` erstellen**

```tsx
// src/components/labor/ModuleChip.tsx
import { MODULES } from '@/lib/modules'

interface ModuleChipProps {
  moduleId: string
  selected: boolean
  onClick: () => void
}

export function ModuleChip({ moduleId, selected, onClick }: ModuleChipProps) {
  const mod = MODULES.find((m) => m.id === moduleId)
  if (!mod) return null

  return (
    <button
      onClick={onClick}
      className={`px-3 py-2 rounded-lg text-sm font-semibold border-2 transition-all ${
        selected
          ? 'text-white border-transparent'
          : 'bg-white text-bw-gray6 border-bw-gray2 hover:border-bw-gray4'
      }`}
      style={selected ? { backgroundColor: mod.color, borderColor: mod.color } : {}}
    >
      <span className="font-black mr-1">{mod.id}</span>
      {mod.name}
    </button>
  )
}
```

- [ ] **Schritt 2: `FlaskAnimation.tsx` erstellen**

```tsx
// src/components/labor/FlaskAnimation.tsx
interface FlaskAnimationProps {
  fillPercent: number
}

export function FlaskAnimation({ fillPercent }: FlaskAnimationProps) {
  const level = 160 - (fillPercent / 100) * 120

  return (
    <svg viewBox="0 0 140 200" fill="none" className="w-24 h-32">
      <defs>
        <clipPath id="flaskClip">
          <path d="M45 20 L45 100 L10 170 Q10 185 25 185 L115 185 Q130 185 130 170 L95 100 L95 20 Z" />
        </clipPath>
        <linearGradient id="liquidGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFC00" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#F0E000" stopOpacity="1" />
        </linearGradient>
      </defs>

      <rect
        x="0" y={level} width="140" height={185 - level}
        fill="url(#liquidGrad)"
        clipPath="url(#flaskClip)"
        style={{ transition: 'y 0.5s cubic-bezier(.34,1.2,.64,1)' }}
      />

      <path
        d="M45 20 L45 100 L10 170 Q10 185 25 185 L115 185 Q130 185 130 170 L95 100 L95 20"
        stroke="#2A2623" strokeWidth="3" strokeLinecap="round"
      />
      <rect x="40" y="10" width="60" height="15" rx="3" stroke="#2A2623" strokeWidth="2" fill="white" />
    </svg>
  )
}
```

- [ ] **Schritt 3: `Step1Thema.tsx` erstellen**

```tsx
// src/components/labor/Step1Thema.tsx
'use client'

import { useLabStore, type ModuleId } from '@/store/useLabStore'
import { ModuleChip } from './ModuleChip'
import { FlaskAnimation } from './FlaskAnimation'
import { createResearchSession } from '@/actions/research'
import { useState } from 'react'

const ALL_MODULES: ModuleId[] = ['M1','M2','M3','M4','M5','M6','M7','M8']

export function Step1Thema() {
  const { thema, selectedModules, setThema, toggleModule, setStep, setSessionId } = useLabStore()
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const fillPercent = (selectedModules.length / 8) * 100

  const handleStart = async () => {
    setError(null)
    setLoading(true)
    const result = await createResearchSession({ thema, module: selectedModules })
    setLoading(false)
    if (result.error) {
      setError(result.error.message)
      return
    }
    setSessionId(result.data.id)
    setStep(2)
  }

  return (
    <div className="grid grid-cols-[1fr_280px] gap-8">
      <div>
        <div className="glass rounded-2xl p-6 mb-6">
          <label className="block text-sm font-semibold text-bw-gray6 mb-2">
            Forschungsfrage / Thema
          </label>
          <textarea
            value={thema}
            onChange={(e) => setThema(e.target.value)}
            placeholder="z.B. Wie kann KI zur Differenzierung im Unterricht eingesetzt werden?"
            rows={3}
            className="w-full text-sm border border-bw-gray2 rounded-lg px-4 py-3 focus:outline-none focus:border-bw-black resize-none"
          />
        </div>

        <div className="glass rounded-2xl p-6">
          <label className="block text-sm font-semibold text-bw-gray6 mb-3">
            Fortbildungsmodule wählen
          </label>
          <div className="flex flex-wrap gap-2">
            {ALL_MODULES.map((id) => (
              <ModuleChip
                key={id}
                moduleId={id}
                selected={selectedModules.includes(id)}
                onClick={() => toggleModule(id)}
              />
            ))}
          </div>
        </div>

        {error && (
          <p className="mt-3 text-sm text-red-600 bg-red-50 rounded-lg px-4 py-2">{error}</p>
        )}

        <button
          onClick={handleStart}
          disabled={!thema.trim() || selectedModules.length === 0 || loading}
          className="mt-6 bg-bw-black text-white rounded-sm px-8 py-3 font-semibold text-sm hover:opacity-85 disabled:opacity-40 transition-opacity"
        >
          {loading ? 'Starte…' : 'Recherche starten →'}
        </button>
      </div>

      <div className="flex flex-col items-center justify-center gap-4">
        <FlaskAnimation fillPercent={fillPercent} />
        <p className="text-sm text-bw-gray5 text-center">
          {selectedModules.length === 0
            ? 'Wähle Module aus'
            : `${selectedModules.length} Modul${selectedModules.length > 1 ? 'e' : ''} ausgewählt`}
        </p>
      </div>
    </div>
  )
}
```

- [ ] **Schritt 4: `LaborClient.tsx` erstellen**

```tsx
// src/components/labor/LaborClient.tsx
'use client'

import { useLabStore } from '@/store/useLabStore'
import { StepIndicator } from './StepIndicator'
import { Step1Thema } from './Step1Thema'
import { Step2Ergebnisse } from './Step2Ergebnisse'
import { Step3Dokument } from './Step3Dokument'
import type { ContentItem } from '@/db/schema'

interface LaborClientProps {
  allItems: ContentItem[]
}

export function LaborClient({ allItems }: LaborClientProps) {
  const { step } = useLabStore()

  return (
    <div className="px-16 py-10">
      <div className="mb-2 text-xs font-bold text-bw-gray4 uppercase tracking-wider">
        Schritt {step} von 3
      </div>
      <StepIndicator currentStep={step} />

      {step === 1 && <Step1Thema />}
      {step === 2 && <Step2Ergebnisse allItems={allItems} />}
      {step === 3 && <Step3Dokument />}
    </div>
  )
}
```

- [ ] **Schritt 5: Build-Check**

```bash
npm run build
```

- [ ] **Schritt 6: Commit**

```bash
git add src/components/labor/ src/app/labor/page.tsx
git commit -m "Add KI-Labor Step 1 with module chips and flask animation"
```

---

## Task 8: KI-Labor Schritt 2 — Ergebnisse

**Files:**
- Create: `src/components/labor/ResultCard.tsx`
- Create: `src/components/labor/Step2Ergebnisse.tsx`

- [ ] **Schritt 1: `ResultCard.tsx` erstellen**

```tsx
// src/components/labor/ResultCard.tsx
import { Badge } from '@/components/ui/Badge'
import { StarRating } from '@/components/ui/StarRating'
import type { ContentItem } from '@/db/schema'

interface ResultCardProps {
  item: ContentItem
}

export function ResultCard({ item }: ResultCardProps) {
  return (
    <div className="glass rounded-xl p-4">
      <div className="flex items-start justify-between gap-3 mb-2">
        <p className="text-sm text-bw-gray6 leading-snug font-medium">{item.quelle}</p>
        <StarRating value={item.sterne} />
      </div>
      <div className="flex gap-2 mb-2">
        <Badge label={item.modul} variant="module" />
        <Badge label={item.materialform} />
        <Badge label={item.kategorie} />
      </div>
      {item.zusammenfassung && (
        <p className="text-xs text-bw-gray5 leading-relaxed mb-2">{item.zusammenfassung}</p>
      )}
      <a
        href={item.url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-xs text-blue-600 hover:underline"
      >
        Quelle öffnen →
      </a>
    </div>
  )
}
```

- [ ] **Schritt 2: `Step2Ergebnisse.tsx` erstellen**

```tsx
// src/components/labor/Step2Ergebnisse.tsx
'use client'

import { useMemo, useState } from 'react'
import { useLabStore } from '@/store/useLabStore'
import { ResultCard } from './ResultCard'
import { useLabiChat } from '@/components/labi/useLabiChat'
import { LabiMessage } from '@/components/labi/LabiMessage'
import type { ContentItem } from '@/db/schema'

interface Step2Props {
  allItems: ContentItem[]
}

export function Step2Ergebnisse({ allItems }: Step2Props) {
  const { thema, selectedModules, setStep } = useLabStore()
  const [docTyp, setDocTyp] = useState<'Literaturuebersicht' | 'OnePager'>('Literaturuebersicht')

  const filtered = useMemo(
    () => allItems.filter((item) => selectedModules.includes(item.modul as 'M1')),
    [allItems, selectedModules]
  )

  const { messages, isStreaming, sendMessage } = useLabiChat({
    context: 'research',
    thema,
    moduleIds: selectedModules,
  })

  const handleCommentRequest = () => {
    const titles = filtered.slice(0, 5).map((i) => `- ${i.quelle.slice(0, 60)}`).join('\n')
    sendMessage(
      `Ich habe ${filtered.length} Quellen gefunden. Kannst du die wichtigsten kommentieren?\n${titles}`
    )
  }

  return (
    <div className="grid grid-cols-[1fr_340px] gap-8">
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-bw-black">
            {filtered.length} Ergebnisse für „{thema}"
          </h3>
          <button
            onClick={() => setStep(1)}
            className="text-sm text-bw-gray5 hover:text-bw-black"
          >
            ← Zurück
          </button>
        </div>
        <div className="space-y-3">
          {filtered.map((item) => (
            <ResultCard key={item.id} item={item} />
          ))}
          {filtered.length === 0 && (
            <p className="text-bw-gray4 text-sm text-center py-12">
              Keine Quellen für die gewählten Module gefunden.
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {/* LAbbI Kommentar */}
        <div className="glass rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 bg-bw-yellow rounded-full flex items-center justify-center font-black text-bw-black text-xs">
              L
            </div>
            <span className="text-sm font-bold">LAbbI</span>
          </div>
          <div className="space-y-2 max-h-48 overflow-y-auto mb-3">
            {messages.map((msg, i) => (
              <LabiMessage key={i} role={msg.role} text={msg.text} />
            ))}
            {messages.length === 0 && (
              <button
                onClick={handleCommentRequest}
                className="w-full text-left text-sm text-bw-gray5 hover:text-bw-black border border-dashed border-bw-gray3 rounded-lg px-3 py-2"
              >
                Ergebnisse von LAbbI kommentieren lassen →
              </button>
            )}
          </div>
        </div>

        {/* Dokument erstellen */}
        <div className="glass rounded-2xl p-4">
          <h4 className="text-sm font-bold text-bw-black mb-3">Dokument erstellen</h4>
          <label className="block text-xs text-bw-gray5 mb-1">Dokumenttyp</label>
          <select
            value={docTyp}
            onChange={(e) => setDocTyp(e.target.value as typeof docTyp)}
            className="w-full text-sm border border-bw-gray2 rounded px-3 py-2 mb-4 bg-white"
          >
            <option value="Literaturuebersicht">Literaturübersicht (PDF-Tabelle)</option>
            <option value="OnePager">OnePager (Zusammenfassung)</option>
          </select>
          <button
            onClick={() => setStep(3)}
            disabled={filtered.length === 0}
            className="w-full bg-bw-black text-white rounded-sm px-4 py-2.5 text-sm font-semibold hover:opacity-85 disabled:opacity-40 transition-opacity"
          >
            Dokument generieren →
          </button>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Schritt 3: Commit**

```bash
git add src/components/labor/ResultCard.tsx src/components/labor/Step2Ergebnisse.tsx
git commit -m "Add KI-Labor Step 2 with results and LAbbI commentary"
```

---

## Task 9: PDF-Templates + Schritt 3

**Files:**
- Create: `src/lib/pdf/LiteraturuebersichtDoc.tsx`
- Create: `src/lib/pdf/OnePagerDoc.tsx`
- Create: `src/app/api/pdf/route.ts`
- Create: `src/components/labor/Step3Dokument.tsx`

- [ ] **Schritt 1: `LiteraturuebersichtDoc.tsx` erstellen**

```tsx
// src/lib/pdf/LiteraturuebersichtDoc.tsx
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'
import type { ContentItem } from '@/db/schema'

const styles = StyleSheet.create({
  page: { padding: 40, fontFamily: 'Helvetica', fontSize: 10 },
  title: { fontSize: 18, fontFamily: 'Helvetica-Bold', marginBottom: 4 },
  subtitle: { fontSize: 11, color: '#6D6766', marginBottom: 20 },
  row: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#E4E0E0', paddingVertical: 8, gap: 8 },
  header: { backgroundColor: '#F4F3F3', fontFamily: 'Helvetica-Bold' },
  col1: { width: '35%' },
  col2: { width: '8%' },
  col3: { width: '12%' },
  col4: { width: '8%' },
  col5: { width: '37%' },
  cell: { fontSize: 9, color: '#47403C' },
  headerCell: { fontSize: 9, color: '#2A2623', fontFamily: 'Helvetica-Bold' },
})

interface Props {
  items: ContentItem[]
  thema: string
}

export function LiteraturuebersichtDoc({ items, thema }: Props) {
  return (
    <Document>
      <Page size="A4" orientation="landscape" style={styles.page}>
        <Text style={styles.title}>Literaturübersicht</Text>
        <Text style={styles.subtitle}>Thema: {thema} · {items.length} Quellen · KI-Zentrum Schule</Text>

        <View style={[styles.row, styles.header]}>
          <View style={styles.col1}><Text style={styles.headerCell}>Quelle (APA 7)</Text></View>
          <View style={styles.col2}><Text style={styles.headerCell}>Modul</Text></View>
          <View style={styles.col3}><Text style={styles.headerCell}>Typ</Text></View>
          <View style={styles.col4}><Text style={styles.headerCell}>Güte</Text></View>
          <View style={styles.col5}><Text style={styles.headerCell}>Zusammenfassung</Text></View>
        </View>

        {items.map((item) => (
          <View key={item.id} style={styles.row} wrap={false}>
            <View style={styles.col1}><Text style={styles.cell}>{item.quelle.slice(0, 120)}</Text></View>
            <View style={styles.col2}><Text style={styles.cell}>{item.modul}</Text></View>
            <View style={styles.col3}><Text style={styles.cell}>{item.materialform}</Text></View>
            <View style={styles.col4}><Text style={styles.cell}>{'★'.repeat(item.sterne)}</Text></View>
            <View style={styles.col5}><Text style={styles.cell}>{(item.zusammenfassung ?? '').slice(0, 200)}</Text></View>
          </View>
        ))}
      </Page>
    </Document>
  )
}
```

- [ ] **Schritt 2: `OnePagerDoc.tsx` erstellen**

```tsx
// src/lib/pdf/OnePagerDoc.tsx
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'
import type { ContentItem } from '@/db/schema'

const styles = StyleSheet.create({
  page: { padding: 48, fontFamily: 'Helvetica', fontSize: 10 },
  header: { backgroundColor: '#2A2623', padding: 20, marginBottom: 24, borderRadius: 4 },
  headerTitle: { fontSize: 22, fontFamily: 'Helvetica-Bold', color: '#FFFC00', marginBottom: 4 },
  headerSub: { fontSize: 11, color: 'rgba(255,255,255,0.7)' },
  section: { marginBottom: 16 },
  sectionTitle: { fontSize: 12, fontFamily: 'Helvetica-Bold', color: '#2A2623', marginBottom: 6, borderBottomWidth: 1, borderBottomColor: '#FFFC00', paddingBottom: 3 },
  item: { marginBottom: 8, paddingLeft: 10, borderLeftWidth: 2, borderLeftColor: '#E4E0E0' },
  itemTitle: { fontSize: 9, fontFamily: 'Helvetica-Bold', color: '#2A2623', marginBottom: 2 },
  itemText: { fontSize: 8, color: '#6D6766', lineHeight: 1.4 },
  footer: { position: 'absolute', bottom: 20, left: 48, right: 48, fontSize: 8, color: '#918C8C', textAlign: 'center' },
})

interface Props {
  items: ContentItem[]
  thema: string
}

export function OnePagerDoc({ items, thema }: Props) {
  const byModule = items.reduce<Record<string, ContentItem[]>>((acc, item) => {
    acc[item.modul] = [...(acc[item.modul] ?? []), item]
    return acc
  }, {})

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>OnePager: {thema.slice(0, 60)}</Text>
          <Text style={styles.headerSub}>{items.length} Quellen · KI-Zentrum Schule · {new Date().getFullYear()}</Text>
        </View>

        {Object.entries(byModule).map(([moduleId, moduleItems]) => (
          <View key={moduleId} style={styles.section}>
            <Text style={styles.sectionTitle}>{moduleId} — {moduleItems.length} Quellen</Text>
            {moduleItems.slice(0, 3).map((item) => (
              <View key={item.id} style={styles.item}>
                <Text style={styles.itemTitle}>{item.quelle.slice(0, 100)}</Text>
                <Text style={styles.itemText}>{(item.zusammenfassung ?? '').slice(0, 200)}</Text>
              </View>
            ))}
          </View>
        ))}

        <Text style={styles.footer}>
          Generiert mit KI-Zentrum Schule · Alle Angaben ohne Gewähr
        </Text>
      </Page>
    </Document>
  )
}
```

- [ ] **Schritt 3: PDF Route Handler erstellen**

```typescript
// src/app/api/pdf/route.ts
import { NextRequest } from 'next/server'
import { renderToBuffer } from '@react-pdf/renderer'
import { z } from 'zod'
import { db } from '@/db/index'
import { contentItems } from '@/db/schema'
import { inArray } from 'drizzle-orm'
import { LiteraturuebersichtDoc } from '@/lib/pdf/LiteraturuebersichtDoc'
import { OnePagerDoc } from '@/lib/pdf/OnePagerDoc'
import { createGeneratedDocument } from '@/actions/documents'
import { logger } from '@/lib/logger'
import React from 'react'

export const runtime = 'nodejs'

const bodySchema = z.object({
  sessionId: z.string().uuid(),
  typ: z.enum(['Literaturuebersicht', 'OnePager']),
  thema: z.string(),
  itemIds: z.array(z.string().uuid()),
})

export async function POST(req: NextRequest): Promise<Response> {
  let body: unknown
  try { body = await req.json() } catch {
    return new Response('Invalid JSON', { status: 400 })
  }

  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) {
    return new Response('VALIDATION_ERROR', { status: 400 })
  }

  const { sessionId, typ, thema, itemIds } = parsed.data

  try {
    const items = await db
      .select()
      .from(contentItems)
      .where(inArray(contentItems.id, itemIds))

    const doc = typ === 'OnePager'
      ? React.createElement(OnePagerDoc, { items, thema })
      : React.createElement(LiteraturuebersichtDoc, { items, thema })

    const buffer = await renderToBuffer(doc)

    await createGeneratedDocument({ sessionId, typ })

    return new Response(buffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${typ}-${Date.now()}.pdf"`,
      },
    })
  } catch (err) {
    logger.error({ err }, 'PDF generation failed')
    return new Response('AI_ERROR', { status: 500 })
  }
}
```

- [ ] **Schritt 4: `Step3Dokument.tsx` erstellen**

```tsx
// src/components/labor/Step3Dokument.tsx
'use client'

import { useState } from 'react'
import { useLabStore } from '@/store/useLabStore'

export function Step3Dokument() {
  const { thema, selectedModules, sessionId, setStep, reset } = useLabStore()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [docTyp, setDocTyp] = useState<'Literaturuebersicht' | 'OnePager'>('Literaturuebersicht')

  const handleGenerate = async () => {
    if (!sessionId) return
    setLoading(true)
    setError(null)

    try {
      const itemsRes = await fetch(
        `/api/content-ids?modules=${selectedModules.join(',')}`
      )
      const { ids } = await itemsRes.json() as { ids: string[] }

      const res = await fetch('/api/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, typ: docTyp, thema, itemIds: ids }),
      })

      if (!res.ok) throw new Error('PDF-Generierung fehlgeschlagen')

      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${docTyp}-${Date.now()}.pdf`
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      setError('Dokument konnte nicht erstellt werden. Bitte versuche es erneut.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-lg mx-auto">
      <div className="glass rounded-2xl p-8 text-center">
        <div className="w-16 h-16 bg-bw-yellow rounded-full flex items-center justify-center mx-auto mb-4">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2A2623" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
          </svg>
        </div>
        <h3 className="text-xl font-bold text-bw-black mb-2">Dokument erstellen</h3>
        <p className="text-sm text-bw-gray5 mb-6">Thema: „{thema}"</p>

        <label className="block text-sm font-semibold text-bw-gray6 mb-2 text-left">Dokumenttyp</label>
        <select
          value={docTyp}
          onChange={(e) => setDocTyp(e.target.value as typeof docTyp)}
          className="w-full text-sm border border-bw-gray2 rounded px-3 py-2 mb-6 bg-white"
        >
          <option value="Literaturuebersicht">Literaturübersicht (PDF-Tabelle)</option>
          <option value="OnePager">OnePager (Zusammenfassung)</option>
        </select>

        {error && <p className="text-sm text-red-600 mb-4 bg-red-50 rounded-lg px-4 py-2">{error}</p>}

        <button
          onClick={handleGenerate}
          disabled={loading}
          className="w-full bg-bw-black text-white rounded-sm px-6 py-3 font-semibold text-sm hover:opacity-85 disabled:opacity-40 transition-opacity mb-3"
        >
          {loading ? 'Generiere PDF…' : 'PDF herunterladen'}
        </button>

        <button
          onClick={() => { reset(); setStep(1) }}
          className="w-full text-sm text-bw-gray5 hover:text-bw-black py-2"
        >
          Neue Recherche starten
        </button>
      </div>
    </div>
  )
}
```

- [ ] **Schritt 5: Hilfs-Route für Content-IDs erstellen**

```typescript
// src/app/api/content-ids/route.ts
import { NextRequest } from 'next/server'
import { db } from '@/db/index'
import { contentItems } from '@/db/schema'
import { inArray } from 'drizzle-orm'

export const runtime = 'nodejs'

export async function GET(req: NextRequest): Promise<Response> {
  const modules = req.nextUrl.searchParams.get('modules')?.split(',') ?? []
  if (modules.length === 0) return Response.json({ ids: [] })

  const items = await db
    .select({ id: contentItems.id })
    .from(contentItems)
    .where(inArray(contentItems.modul, modules as 'M1'[]))

  return Response.json({ ids: items.map((i) => i.id) })
}
```

- [ ] **Schritt 6: Build-Check + manueller Test**

```bash
npm run build
npm run dev
```

KI-Labor öffnen → Thema eingeben → Module wählen → Recherche starten → Schritt 2 → Dokument generieren → PDF wird heruntergeladen.

- [ ] **Schritt 7: Commit und Push**

```bash
git add src/lib/pdf/ src/app/api/pdf/ src/app/api/content-ids/ src/components/labor/Step3Dokument.tsx
git commit -m "Add PDF generation for Literaturuebersicht and OnePager"
git push
```

---

**Plan B abgeschlossen.** Ergebnis: LAbbI-Chat, vollständiger 3-Schritte-KI-Labor-Flow, PDF-Export.

Weiter mit **Plan C: Admin-Interface + Deployment**.
