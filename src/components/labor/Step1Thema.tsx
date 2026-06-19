'use client'

import { useState, useRef } from 'react'
import { useLabStore, type ModuleId } from '@/store/useLabStore'
import { createResearchSession } from '@/actions/research'
import { ModuleChip } from './ModuleChip'
import { FlaskAnimation } from './FlaskAnimation'
import { QUOTA_MESSAGE } from '@/lib/quotaError'
import { DotLoader } from '@/components/ui/DotLoader'
import { LabiSpinner } from '@/components/ui/LabiSpinner'

const ALL_MODULES: ModuleId[] = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8']

const MODULE_LABELS: Record<ModuleId, string> = {
  M1: 'Grundlagen KI', M2: 'KI & Recht', M3: 'KI im Unterricht', M4: 'KI & Sprache',
  M5: 'Naturwissenschaften', M6: 'KI & Kreativität', M7: 'KI & Gesellschaft', M8: 'KI-Forschung',
}

async function readStreamText(body: ReadableStream<Uint8Array>): Promise<string> {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let text = ''
  while (true) {
    const { done, value } = await reader.read()
    if (done) {
      const tail = decoder.decode()
      return tail ? text + tail : text
    }
    text += decoder.decode(value, { stream: true })
  }
}

function parseNumberedList(raw: string): string[] {
  return raw
    .split('\n')
    .map((l) => l.replace(/^\d+\.\s*/, '').replace(/\*\*/g, '').trim())
    .filter((l) => l.length > 5)
    .slice(0, 3)
}

async function fetchSuggestions(thema: string, signal: AbortSignal): Promise<string[]> {
  const prompt = thema.trim().length > 0
    ? `Ich möchte "${thema}" als Forschungsthema nutzen. Schlage mir 3 konkrete, wissenschaftliche Themenformulierungen vor (je max. 12 Wörter). Antworte NUR mit einer nummerierten Liste ohne Erklärungen.`
    : `Schlage mir 3 konkrete, wissenschaftliche Forschungsthemen im Bereich KI & Bildung vor (je max. 12 Wörter). Antworte NUR mit einer nummerierten Liste ohne Erklärungen.`

  const res = await fetch('/api/labi/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: prompt,
      context: { context: 'research', thema },
    }),
    signal,
  })
  if (res.status === 429) throw new Error('QUOTA_EXCEEDED')
  if (!res.ok || !res.body) throw new Error('AI_ERROR')
  const text = await readStreamText(res.body)
  return parseNumberedList(text)
}

interface SuggestionsPanelProps {
  suggestLoading: boolean
  quotaError: boolean
  aiError: boolean
  suggestions: string[]
  onSelect: (s: string) => void
}

function SuggestionsPanel({ suggestLoading, quotaError, aiError, suggestions, onSelect }: SuggestionsPanelProps) {
  if (!suggestLoading && !quotaError && !aiError && suggestions.length === 0) return null
  return (
    <div className="mt-3 flex flex-col gap-2">
      {suggestLoading && (
        <div style={{ padding: '8px 0' }}>
          <LabiSpinner label="LAbbI denkt …" size="sm" />
        </div>
      )}
      {quotaError ? (
        <div style={{ fontSize: '11px', color: '#DC2626', background: '#FEF2F2', borderRadius: '8px', padding: '8px 12px', lineHeight: 1.55 }}>
          {QUOTA_MESSAGE}
        </div>
      ) : aiError ? (
        <div style={{ fontSize: '11px', color: '#DD6F06', background: '#FFF7ED', borderRadius: '8px', padding: '8px 12px', lineHeight: 1.55 }}>
          LAbbI ist gerade überlastet – bitte erneut versuchen.
        </div>
      ) : (
        suggestions.map((s, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onSelect(s)}
            style={{
              textAlign: 'left', fontSize: '12px', color: '#47403C',
              background: '#F4F3F3', border: '1px solid #E4E0E0',
              borderRadius: '8px', padding: '7px 12px', cursor: 'pointer', transition: 'border-color .12s',
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = '#2A2623' }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = '#E4E0E0' }}
          >
            {s}
          </button>
        ))
      )}
    </div>
  )
}

function handleSuggestError(
  err: unknown,
  setQuotaError: (v: boolean) => void,
  setAiError: (v: boolean) => void,
): void {
  if (err instanceof Error && err.name === 'AbortError') return
  if (err instanceof Error && err.message === 'QUOTA_EXCEEDED') { setQuotaError(true); return }
  setAiError(true)
}

interface ModuleSectionProps {
  selectedModules: ModuleId[]
  allSelected: boolean
  onToggle: (id: ModuleId) => void
  onSelectAll: () => void
  onClear: () => void
}

function ModuleSection({ selectedModules, allSelected, onToggle, onSelectAll, onClear }: ModuleSectionProps) {
  return (
    <div className="glass rounded-2xl p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-4">
        <label className="text-sm font-semibold text-bw-gray6">
          Relevante Forschungsschwerpunkte
          <span className="ml-1 text-xs font-normal text-bw-gray4">(Mehrfachauswahl möglich)</span>
        </label>
        <button
          type="button"
          onClick={allSelected ? onClear : onSelectAll}
          className="self-start sm:self-auto flex-shrink-0"
          style={{
            fontSize: '11px', fontWeight: 600, cursor: 'pointer',
            color: allSelected ? '#2A2623' : '#6D6766',
            background: allSelected ? '#FFFC00' : 'transparent',
            border: '1px solid', borderColor: allSelected ? '#FFFC00' : '#BBB6B5',
            borderRadius: '12px', padding: '3px 10px', transition: 'all .15s',
          }}
        >
          {allSelected ? 'Auswahl aufheben' : 'Alle auswählen'}
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {ALL_MODULES.map((id) => (
          <ModuleChip key={id} moduleId={id} selected={selectedModules.includes(id)} onClick={() => onToggle(id)} />
        ))}
      </div>
      {selectedModules.length > 0 && (
        <p className="mt-3 text-xs text-bw-gray4">
          {selectedModules.map((m) => MODULE_LABELS[m]).join(' · ')}
        </p>
      )}
    </div>
  )
}

export function Step1Thema() {
  const { thema, selectedModules, setThema, toggleModule, selectAllModules, clearModules, setStep, setSessionId } =
    useLabStore()
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [suggestLoading, setSuggestLoading] = useState(false)
  const [quotaError, setQuotaError] = useState(false)
  const [aiError, setAiError] = useState(false)
  const abortRef = useRef<AbortController | null>(null)

  const handleLabiClick = () => {
    abortRef.current?.abort()
    abortRef.current = new AbortController()
    setSuggestions([])
    setSuggestLoading(true)
    setQuotaError(false)
    setAiError(false)

    fetchSuggestions(thema, abortRef.current.signal)
      .then((results) => { setSuggestions(results) })
      .catch((err: unknown) => handleSuggestError(err, setQuotaError, setAiError))
      .finally(() => { setSuggestLoading(false) })
  }

  const allSelected = selectedModules.length === 8
  const hasThema = thema.trim().length > 0
  const fillPercent = ((selectedModules.length + (hasThema ? 1 : 0)) / 9) * 100
  const canStart = selectedModules.length > 0

  const handleStart = async () => {
    setError(null)
    setLoading(true)
    const result = await createResearchSession({ thema, module: selectedModules })
    setLoading(false)
    if (result.error) { setError(result.error.message); return }
    setSessionId(result.data.id)
    setStep(2)
  }

  const startResearch = () => { handleStart().catch(() => undefined) }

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
      <div className="grid grid-cols-1 md:grid-cols-[1fr_260px] gap-8 items-start">
        <div className="flex flex-col gap-5">
        <div className="glass rounded-2xl p-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-3">
            <label className="text-sm font-semibold text-bw-gray6">
              Forschungsfrage / Thema
              <span className="ml-2 text-xs font-normal text-bw-gray4">(optional)</span>
            </label>
            <button
              type="button"
              onClick={handleLabiClick}
              disabled={suggestLoading}
              title="LAbbI schlägt dir sofort 3 passende Forschungsthemen vor – mit oder ohne eigene Eingabe"
              className="self-start sm:self-auto"
              style={{
                display: 'flex', alignItems: 'center', gap: '5px',
                fontSize: '11px', fontWeight: 600,
                color: suggestLoading ? '#918C8C' : '#2A2623',
                background: suggestLoading ? 'transparent' : '#FFFC00',
                border: '1px solid', borderColor: suggestLoading ? '#BBB6B5' : '#FFFC00',
                borderRadius: '12px', padding: '3px 10px',
                cursor: suggestLoading ? 'not-allowed' : 'pointer', transition: 'all .15s',
              }}
            >
              {suggestLoading ? (
                <DotLoader />
              ) : (
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7z"/>
                  <circle cx="12" cy="9" r="2.5"/>
                </svg>
              )}
              LAbbI-Vorschläge
            </button>
          </div>
          <textarea
            value={thema}
            onChange={(e) => setThema(e.target.value)}
            placeholder="z.B. Wie kann KI zur Differenzierung im Unterricht eingesetzt werden?"
            rows={3}
            maxLength={1000}
            className="w-full text-sm border border-bw-gray2 rounded-lg px-4 py-3 focus:outline-none focus:border-bw-black resize-none"
          />
          <SuggestionsPanel
            suggestLoading={suggestLoading}
            quotaError={quotaError}
            aiError={aiError}
            suggestions={suggestions}
            onSelect={(s) => { setThema(s); setSuggestions([]) }}
          />
        </div>

        <ModuleSection
          selectedModules={selectedModules}
          allSelected={allSelected}
          onToggle={toggleModule}
          onSelectAll={selectAllModules}
          onClear={clearModules}
        />

        {error && (
          <p className="text-sm text-red-600 bg-red-50 rounded-lg px-4 py-2">{error}</p>
        )}

        <button
          onClick={startResearch}
          disabled={!canStart || loading}
          style={{
            alignSelf: 'flex-start',
            background: canStart && !loading ? '#2A2623' : '#BBB6B5',
            color: '#fff', border: 'none', borderRadius: '4px',
            padding: '12px 32px', fontWeight: 700, fontSize: '14px',
            cursor: canStart && !loading ? 'pointer' : 'default', transition: 'background .15s',
          }}
        >
          {loading ? 'Starte…' : 'Recherche starten →'}
        </button>
        </div>

        <div className="hidden md:block">
          <FlaskAnimation fillPercent={fillPercent} selectedModules={selectedModules} />
        </div>

      </div>
    </div>
  )
}
