import type { ContentItem } from '@/db/schema'

interface NewsTickerProps {
  items: Pick<ContentItem, 'quelle' | 'createdAt'>[]
}

export function NewsTicker({ items }: NewsTickerProps) {
  if (items.length === 0) return null

  const doubled = [...items, ...items]

  return (
    <div className="bg-bw-yellow text-bw-black flex h-[34px] items-center overflow-hidden">
      <div className="z-10 flex h-full flex-shrink-0 items-center whitespace-nowrap bg-bw-black px-3.5 text-[10px] font-black uppercase tracking-widest text-bw-yellow">
        Neu
      </div>
      <div className="flex-1 overflow-hidden">
        <div
          className="flex gap-0 whitespace-nowrap"
          style={{ animation: 'ticker-scroll 28s linear infinite' }}
        >
          {doubled.map((item, i) => (
            <span key={i} className="inline-flex items-center gap-2.5 px-10 text-xs font-bold">
              <span className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-bw-black" />
              {item.quelle.slice(0, 80)}…
            </span>
          ))}
        </div>
      </div>
      <style>{`
        @keyframes ticker-scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  )
}
