'use client'

import { useState } from 'react'
import { MODULES } from '@/lib/modules'
import { ModuleModal } from './ModuleModal'
import type { ContentItem } from '@/db/schema'

interface ModuleGridProps {
  itemsByModule: Record<string, ContentItem[]>
}

export function ModuleGrid({ itemsByModule }: ModuleGridProps) {
  const [openModule, setOpenModule] = useState<string | null>(null)

  return (
    <>
      <div className="grid grid-cols-4 gap-4">
        {MODULES.map((mod) => (
          <button
            key={mod.id}
            onClick={() => setOpenModule(mod.id)}
            className="glass rounded-2xl p-5 text-left transition-shadow hover:shadow-lg"
          >
            <div className="mb-3 flex items-center justify-between">
              <span
                className="text-xs font-black uppercase tracking-wider"
                style={{ color: mod.color }}
              >
                {mod.id}
              </span>
              <span className="text-bw-gray4 text-xs">
                {itemsByModule[mod.id]?.length ?? 0} Quellen
              </span>
            </div>
            <p className="text-bw-gray6 text-sm font-semibold leading-snug">{mod.name}</p>
          </button>
        ))}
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
