'use client'

import { useMemo } from 'react'
import { useLabStore } from '@/store/useLabStore'
import { useLabiChat } from '@/components/labi/useLabiChat'
import { LabiMessage } from '@/components/labi/LabiMessage'
import { ResultCard } from './ResultCard'
import type { ContentItem } from '@/db/schema'

interface Step2Props {
  allItems: ContentItem[]
}

export function Step2Ergebnisse({ allItems }: Step2Props) {
  const { thema, selectedModules, setStep } = useLabStore()

  const filtered = useMemo(
    () => allItems.filter((item) => (selectedModules as string[]).includes(item.modul)),
    [allItems, selectedModules],
  )

  const { messages, isStreaming, sendMessage } = useLabiChat({
    context: 'research',
    thema,
    moduleIds: selectedModules,
  })

  const handleCommentRequest = () => {
    const titles = filtered
      .slice(0, 5)
      .map((i) => `- ${i.quelle.slice(0, 60)}`)
      .join('\n')
    void sendMessage(
      `Ich habe ${filtered.length} Quellen zu "${thema}" gefunden. Kannst du die wichtigsten kommentieren?\n${titles}`,
    )
  }

  return (
    <div className="grid grid-cols-[1fr_340px] gap-8">
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-bw-black">
            {filtered.length} Ergebnis{filtered.length !== 1 ? 'se' : ''} für „{thema}"
          </h3>
          <button onClick={() => setStep(1)} className="text-sm text-bw-gray5 hover:text-bw-black">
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
            <span className="ml-auto text-xs text-bw-gray4" style={{ fontSize: '9px' }}>
              KI-generiert
            </span>
          </div>
          <div className="space-y-2 max-h-48 overflow-y-auto mb-3">
            {messages.length === 0 && !isStreaming && (
              <button
                onClick={handleCommentRequest}
                className="w-full text-left text-sm text-bw-gray5 hover:text-bw-black border border-dashed border-bw-gray3 rounded-lg px-3 py-2 transition-colors"
              >
                Ergebnisse von LAbbI kommentieren lassen →
              </button>
            )}
            {messages.map((msg, i) => (
              <LabiMessage key={i} role={msg.role} text={msg.text} />
            ))}
          </div>
        </div>

        {/* Dokument erstellen */}
        <div className="glass rounded-2xl p-4">
          <h4 className="text-sm font-bold text-bw-black mb-3">Dokument erstellen</h4>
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
