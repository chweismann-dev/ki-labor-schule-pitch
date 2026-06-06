'use client'

import { useState } from 'react'
import { useLabStore } from '@/store/useLabStore'

type DocTyp = 'Literaturuebersicht' | 'OnePager'

export function Step3Dokument() {
  const { thema, selectedModules, sessionId, setStep, reset } = useLabStore()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [docTyp, setDocTyp] = useState<DocTyp>('Literaturuebersicht')

  const handleGenerate = async () => {
    if (!sessionId) return
    setLoading(true)
    setError(null)

    try {
      const itemsRes = await fetch(`/api/content-ids?modules=${selectedModules.join(',')}`)
      if (!itemsRes.ok) throw new Error('Inhalte konnten nicht geladen werden')
      const { ids } = (await itemsRes.json()) as { ids: string[] }

      if (ids.length === 0) {
        setError('Keine Quellen für die gewählten Module gefunden.')
        return
      }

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
      setError(err instanceof Error ? err.message : 'Dokument konnte nicht erstellt werden. Bitte versuche es erneut.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-lg mx-auto">
      <div className="glass rounded-2xl p-8 text-center">
        <div className="w-16 h-16 bg-bw-yellow rounded-full flex items-center justify-center mx-auto mb-4">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2A2623" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-bw-black mb-2">Dokument erstellen</h3>
        <p className="text-sm text-bw-gray5 mb-6">Thema: „{thema}"</p>

        <label className="block text-sm font-semibold text-bw-gray6 mb-2 text-left">
          Dokumenttyp
        </label>
        <select
          value={docTyp}
          onChange={(e) => setDocTyp(e.target.value as DocTyp)}
          className="w-full text-sm border border-bw-gray2 rounded px-3 py-2 mb-6 bg-white"
        >
          <option value="Literaturuebersicht">Literaturübersicht (PDF-Tabelle)</option>
          <option value="OnePager">OnePager (Zusammenfassung)</option>
        </select>

        {error && <p className="text-sm text-red-600 mb-4 bg-red-50 rounded-lg px-4 py-2">{error}</p>}

        <button
          onClick={() => void handleGenerate()}
          disabled={loading || !sessionId}
          className="w-full bg-bw-black text-white rounded-sm px-6 py-3 font-semibold text-sm hover:opacity-85 disabled:opacity-40 transition-opacity mb-3"
        >
          {loading ? 'Generiere PDF…' : 'PDF herunterladen'}
        </button>

        <button
          onClick={() => {
            reset()
            setStep(1)
          }}
          className="w-full text-sm text-bw-gray5 hover:text-bw-black py-2"
        >
          Neue Recherche starten
        </button>
      </div>
    </div>
  )
}
