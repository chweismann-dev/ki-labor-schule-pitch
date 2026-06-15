'use client'

import { useState } from 'react'
import { MODULES } from '@/lib/modules'
import { ModuleModal } from './ModuleModal'
import type { ContentItem } from '@/db/schema'

interface ModuleGridProps {
  itemsByModule: Record<string, ContentItem[]>
}

function ModuleIcon({ id, color }: { id: string; color: string }) {
  const cls = 'w-7 h-7'
  const stroke = { stroke: color, fill: 'none', strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  switch (id) {
    case 'M1': return (
      <svg className={cls} viewBox="0 0 24 24" {...stroke}>
        <circle cx="12" cy="12" r="10" />
        <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
    )
    case 'M2': return (
      <svg className={cls} viewBox="0 0 24 24" {...stroke}>
        <rect x="3" y="11" width="18" height="11" rx="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    )
    case 'M3': return (
      <svg className={cls} viewBox="0 0 24 24" {...stroke}>
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        <line x1="8" y1="10" x2="16" y2="10" />
        <line x1="8" y1="14" x2="12" y2="14" />
      </svg>
    )
    case 'M4': return (
      <svg className={cls} viewBox="0 0 24 24" {...stroke}>
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    )
    case 'M5': return (
      <svg className={cls} viewBox="0 0 24 24" {...stroke}>
        <path d="M22 10v6M2 10l10-5 10 5-10 5-10-5z" />
        <path d="M6 12v5c3 3 9 3 12 0v-5" />
      </svg>
    )
    case 'M6': return (
      <svg className={cls} viewBox="0 0 24 24" {...stroke}>
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
      </svg>
    )
    case 'M7': return (
      <svg className={cls} viewBox="0 0 24 24" {...stroke}>
        <rect x="2" y="7" width="20" height="14" rx="2" />
        <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
        <circle cx="9" cy="14" r="1" fill={color} stroke="none" />
        <circle cx="15" cy="14" r="1" fill={color} stroke="none" />
        <path d="M9 17h6" />
      </svg>
    )
    case 'M8': return (
      <svg className={cls} viewBox="0 0 24 24" {...stroke}>
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
      </svg>
    )
    default: return null
  }
}

export function ModuleGrid({ itemsByModule }: ModuleGridProps) {
  const [openModule, setOpenModule] = useState<string | null>(null)

  const counts = MODULES.map((mod) => itemsByModule[mod.id]?.length ?? 0)
  const maxCount = Math.max(...counts, 1)

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-[14px]">
        {MODULES.map((mod, i) => {
          const count = counts[i]
          const pct = Math.round((count / maxCount) * 100)
          const modulItems = itemsByModule[mod.id] ?? []
          const tags = [...new Set(modulItems.map((item) => item.materialform))].slice(0, 3)
          return (
            <button
              key={mod.id}
              onClick={() => setOpenModule(mod.id)}
              className="relative overflow-hidden rounded-[12px] p-[18px] text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
              style={{
                background: 'rgba(255,255,255,0.75)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                border: '1px solid rgba(255,255,255,0.9)',
                boxShadow: '0 2px 20px rgba(42,38,35,0.06)',
              }}
            >
              {/* Color bar top */}
              <div
                className="absolute inset-x-0 top-0 h-1"
                style={{ background: mod.color }}
              />

              {/* Top row: icon + badge */}
              <div className="mb-3 flex items-center justify-between">
                <ModuleIcon id={mod.id} color={mod.color} />
                <span className="rounded-[3px] bg-bw-black px-1.5 py-0.5 text-[9px] font-black uppercase tracking-[.06em] text-white">
                  {mod.id}
                </span>
              </div>

              {/* Name */}
              <p className="mb-2 text-[12px] font-bold leading-snug text-bw-black">
                {mod.name}
              </p>

              {/* Count */}
              <div className="text-[34px] font-black leading-none text-bw-black">
                {count}
              </div>
              <div className="mb-2.5 mt-0.5 text-[11px] uppercase tracking-[.06em] text-bw-gray5">
                Materialien
              </div>

              {/* Tags aus echten Materialformen */}
              <div className="mb-2.5 flex flex-wrap gap-1">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-[10px] px-[7px] py-[2px] text-[10px] font-semibold"
                    style={{ color: mod.color, background: `${mod.color}1A` }}
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Progress bar */}
              <div className="h-[2px] overflow-hidden rounded-[1px] bg-bw-gray2">
                <div
                  className="h-full rounded-[1px] transition-all duration-700"
                  style={{ width: `${pct}%`, background: mod.color }}
                />
              </div>
            </button>
          )
        })}
      </div>

      {openModule !== null && (
        <ModuleModal
          moduleId={openModule}
          items={itemsByModule[openModule] ?? []}
          onClose={() => setOpenModule(null)}
        />
      )}
    </>
  )
}
