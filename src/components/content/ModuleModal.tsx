'use client'

import { useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { SourceChatModal } from '@/components/labi/SourceChatModal'
import { MODULES } from '@/lib/modules'
import type { ContentItem } from '@/db/schema'

interface ModuleModalProps {
  moduleId: string
  items: ContentItem[]
  onClose: () => void
}

const TYPE_STYLE: Record<string, { bg: string; color: string }> = {
  PDF:     { bg: 'rgba(48,154,175,0.12)',  color: '#309AAF' },
  Link:    { bg: 'rgba(221,111,6,0.12)',   color: '#DD6F06' },
  Video:   { bg: 'rgba(80,140,241,0.12)',  color: '#508CF1' },
  Podcast: { bg: 'rgba(199,97,236,0.12)',  color: '#C761EC' },
}

function Stars({ value }: { value: number }) {
  return (
    <span className="whitespace-nowrap text-sm tracking-tight">
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} style={{ color: i < value ? '#FFFC00' : '#BBB6B5', textShadow: i < value ? '0 0 1px rgba(0,0,0,.3)' : 'none' }}>★</span>
      ))}
    </span>
  )
}

export function ModuleModal({ moduleId, items, onClose }: ModuleModalProps) {
  const [chatSource, setChatSource] = useState<ContentItem | null>(null)
  const mod = MODULES.find((m) => m.id === moduleId)
  if (!mod) return null

  const typeStyle = (form: string) => TYPE_STYLE[form] ?? { bg: 'rgba(0,0,0,0.06)', color: '#47403C' }

  return (
    <>
      <Modal open onClose={onClose} maxWidth="max-w-3xl">
        {/* Color bar */}
        <div className="h-1.5 rounded-t-2xl" style={{ background: mod.color }} />

        <div className="p-6">
          {/* Header */}
          <div className="mb-5 flex items-center gap-3">
            <span
              className="rounded-[3px] px-2 py-0.5 text-[11px] font-black uppercase tracking-wider text-white"
              style={{ background: mod.color }}
            >
              {mod.id}
            </span>
            <h2 className="text-xl font-bold text-bw-black">{mod.name}</h2>
            <span className="ml-auto text-sm text-bw-gray4">{items.length} Materialien</span>
          </div>

          {/* Item list */}
          <div className="max-h-[60vh] space-y-3 overflow-y-auto pr-1">
            {items.length === 0 && (
              <p className="text-sm text-bw-gray4">Keine Materialien für dieses Modul vorhanden.</p>
            )}
            {items.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-bw-gray2 bg-white p-4 transition-shadow hover:shadow-md"
              >
                {/* Top row */}
                <div className="mb-2 flex items-start justify-between gap-3">
                  <p className="text-sm font-medium leading-snug text-bw-gray6">{item.quelle}</p>
                  <Stars value={item.sterne} />
                </div>

                {/* Badges */}
                <div className="mb-2 flex flex-wrap gap-2">
                  <span
                    style={{
                      fontSize: '10px', fontWeight: 700, padding: '2px 8px',
                      borderRadius: '10px', textTransform: 'uppercase', letterSpacing: '.06em',
                      background: typeStyle(item.materialform).bg,
                      color: typeStyle(item.materialform).color,
                    }}
                  >
                    {item.materialform}
                  </span>
                  <span
                    className="rounded-[10px] px-2 py-0.5 text-[10px] font-semibold text-bw-gray5"
                    style={{ background: '#F4F3F3' }}
                  >
                    {item.kategorie}
                  </span>
                </div>

                {/* Summary */}
                {item.zusammenfassung && (
                  <p className="mb-3 text-xs leading-relaxed text-bw-gray5">{item.zusammenfassung}</p>
                )}

                {/* Actions */}
                <div className="flex items-center gap-2">
                  {item.url && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-bw-gray5 underline hover:text-bw-black"
                    >
                      Quelle öffnen ↗
                    </a>
                  )}
                  <button
                    onClick={() => setChatSource(item)}
                    style={{
                      marginLeft: 'auto',
                      display: 'flex', alignItems: 'center', gap: '4px',
                      padding: '4px 10px', borderRadius: '6px',
                      border: '1px solid #FFFC00', background: '#FFFC00',
                      cursor: 'pointer', fontSize: '11px', fontWeight: 700, color: '#2A2623',
                    }}
                  >
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#2A2623" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                    </svg>
                    Mit LAbbI besprechen
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Modal>

      {chatSource && (
        <SourceChatModal source={chatSource} onClose={() => setChatSource(null)} />
      )}
    </>
  )
}
