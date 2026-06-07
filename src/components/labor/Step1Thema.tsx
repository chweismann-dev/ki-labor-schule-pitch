'use client'

import { useState, useEffect, useRef } from 'react'
import { useLabStore, type ModuleId } from '@/store/useLabStore'
import { createResearchSession } from '@/actions/research'
import { ModuleChip } from './ModuleChip'
import { FlaskAnimation } from './FlaskAnimation'
import { QUOTA_MESSAGE } from '@/lib/quotaError'
import { DotLoader } from '@/components/ui/DotLoader'

const ALL_MODULES: ModuleId[] = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8']

const MODULE_LABELS: Record<ModuleId, string> = {
  M1: 'Grundlagen KI', M2: 'KI & Recht', M3: 'KI im Unterricht', M4: 'KI & Sprache',
  M5: 'Naturwissenschaften', M6: 'KI & Kreativität', M7: 'KI & Gesellschaft', M8: 'KI-Forschung',
}

async function fetchSuggestions(thema: string, signal: AbortSignal): Promise<string[]> {
  const res = await fetch('/api/labi/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: `Ich tippe gerade "${thema}" als Forschungsthema. Schlage mir 3 konkrete, wissenschaftliche Themenformulierungen vor (je max. 12 Wörter). Antworte NUR mit einer nummerierten Liste ohne Erklärungen.`,
      context: { context: 'research', thema },
    }),
    signal,
  })
  if (res.status === 429) throw new Error('QUOTA_EXCEEDED')
  if (!res.ok || !res.body) return []

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let text = ''
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    text += decoder.decode(value, { stream: true })
  }
  return text
    .split('\n')
    .map((l) => l.replace(/^\d+\.\s*/, '').trim())
    .filter((l) => l.length > 5)
    .slice(0, 3)
}

function useLabiThemasuche(thema: string, active: boolean) {
  const [rawSuggestions, setRawSuggestions] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [quotaError, setQuotaError] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
    if (!active || thema.trim().length < 6) return

    timerRef.current = setTimeout(() => {
      abortRef.current?.abort()
      abortRef.current = new AbortController()
      setLoading(true)
      setRawSuggestions([])
      setQuotaError(false)

      fetchSuggestions(thema, abortRef.current.signal)
        .then((results) => { setRawSuggestions(results) })
        .catch((err: unknown) => {
          if (err instanceof Error && err.name === 'AbortError') return
          if (err instanceof Error && err.message === 'QUOTA_EXCEEDED') setQuotaError(true)
        })
        .finally(() => { setLoading(false) })
    }, 650)

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
      abortRef.current?.abort()
    }
  }, [thema, active])

  const suggestions = active && thema.trim().length >= 6 ? rawSuggestions : []
  return { suggestions, loading, quotaError }
}

export function Step1Thema() {
  const { thema, selectedModules, setThema, toggleModule, selectAllModules, clearModules, setStep, setSessionId } =
    useLabStore()
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [labiActive, setLabiActive] = useState(false)

  const { suggestions, loading: suggestLoading, quotaError } = useLabiThemasuche(thema, labiActive)

  const allSelected = selectedModules.length === 8
  const fillPercent = (selectedModules.length / 8) * 100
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
    <div className="grid grid-cols-[1fr_260px] gap-8 items-start">
      <div className="flex flex-col gap-5">
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-semibold text-bw-gray6">
              Forschungsfrage / Thema
              <span className="ml-2 text-xs font-normal text-bw-gray4">(optional)</span>
            </label>
            <button
              type="button"
              onClick={() => setLabiActive((v) => !v)}
              style={{
                display: 'flex', alignItems: 'center', gap: '5px',
                fontSize: '11px', fontWeight: 600,
                color: labiActive ? '#2A2623' : '#918C8C',
                background: labiActive ? '#FFFC00' : 'transparent',
                border: '1px solid', borderColor: labiActive ? '#FFFC00' : '#BBB6B5',
                borderRadius: '12px', padding: '3px 10px', cursor: 'pointer', transition: 'all .15s',
              }}
            >
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7z"/>
                <circle cx="12" cy="9" r="2.5"/>
              </svg>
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

          {labiActive && thema.trim().length >= 6 && (
            <div className="mt-3">
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '10px', fontWeight: 700, color: '#918C8C', letterSpacing: '.08em', textTransform: 'uppercase', marginBottom: '6px' }}>
                <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7z"/>
                  <circle cx="12" cy="9" r="2.5"/>
                </svg>
                LAbbI-Vorschläge
              </div>
              <div className="flex flex-col gap-2">
                {suggestLoading && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#918C8C' }}>
                    <DotLoader /> LAbbI denkt …
                  </div>
                )}
                {quotaError ? (
                  <div style={{ fontSize: '11px', color: '#DC2626', background: '#FEF2F2', borderRadius: '8px', padding: '8px 12px', lineHeight: 1.55 }}>
                    {QUOTA_MESSAGE}
                  </div>
                ) : (
                  suggestions.map((s, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setThema(s)}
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
            </div>
          )}
        </div>

        <div className="glass rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <label className="text-sm font-semibold text-bw-gray6">Fortbildungsmodule</label>
            <button
              type="button"
              onClick={allSelected ? clearModules : selectAllModules}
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
              <ModuleChip key={id} moduleId={id} selected={selectedModules.includes(id)} onClick={() => toggleModule(id)} />
            ))}
          </div>
          {selectedModules.length > 0 && (
            <p className="mt-3 text-xs text-bw-gray4">
              {selectedModules.map((m) => MODULE_LABELS[m]).join(' · ')}
            </p>
          )}
        </div>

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

      <div>
        <FlaskAnimation fillPercent={fillPercent} selectedModules={selectedModules} />
      </div>

    </div>
  )
}
