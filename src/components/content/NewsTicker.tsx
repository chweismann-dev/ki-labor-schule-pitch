'use client'

import { useState } from 'react'
import type { ContentItem } from '@/db/schema'
import { SourceChatModal } from '@/components/labi/SourceChatModal'

type TickerItem = Pick<
  ContentItem,
  'id' | 'quelle' | 'createdAt' | 'zusammenfassung' | 'modul' | 'materialform' | 'sterne' | 'url'
>

interface NewsTickerProps {
  items: TickerItem[]
}

export function NewsTicker({ items }: NewsTickerProps) {
  const [activeItem, setActiveItem] = useState<TickerItem | null>(null)

  if (items.length === 0) return null

  const doubled = [...items, ...items]

  return (
    <>
      <div className="bg-bw-yellow text-bw-black flex h-[34px] items-center overflow-hidden">
        <div className="z-10 flex h-full flex-shrink-0 items-center whitespace-nowrap bg-bw-black px-3.5 text-[10px] font-black uppercase tracking-[.12em] text-bw-yellow">
          Aktuell
        </div>
        <div className="flex-1 overflow-hidden">
          <div
            className="flex gap-0 whitespace-nowrap"
            style={{
              animation: 'ticker-scroll 28s linear infinite',
              animationPlayState: activeItem ? 'paused' : 'running',
            }}
          >
            {doubled.map((item, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setActiveItem(items[i % items.length] ?? null)}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '10px',
                  paddingRight: '40px', fontSize: '12px', fontWeight: 700,
                  background: 'transparent', border: 'none', cursor: 'pointer',
                  color: 'inherit', whiteSpace: 'nowrap',
                }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.textDecoration = 'underline' }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.textDecoration = 'none' }}
              >
                <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#2A2623', flexShrink: 0, display: 'inline-block' }} />
                {item.quelle.slice(0, 80)}…
              </button>
            ))}
          </div>
        </div>
        <style>{`
          @keyframes ticker-scroll {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
          .flex-1 > div:hover { animation-play-state: paused; }
        `}</style>
      </div>

      {activeItem && (
        <SourceChatModal source={activeItem} onClose={() => setActiveItem(null)} />
      )}
    </>
  )
}
