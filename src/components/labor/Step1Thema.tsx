'use client'

import { useState } from 'react'
import { useLabStore, type ModuleId } from '@/store/useLabStore'
import { createResearchSession } from '@/actions/research'
import { ModuleChip } from './ModuleChip'
import { FlaskAnimation } from './FlaskAnimation'

const ALL_MODULES: ModuleId[] = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8']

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
          onClick={() => void handleStart()}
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
