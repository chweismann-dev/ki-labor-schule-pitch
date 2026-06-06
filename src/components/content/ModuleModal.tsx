'use client'

import { Modal } from '@/components/ui/Modal'
import { Badge } from '@/components/ui/Badge'
import { StarRating } from '@/components/ui/StarRating'
import { MODULES } from '@/lib/modules'
import type { ContentItem } from '@/db/schema'

interface ModuleModalProps {
  moduleId: string
  items: ContentItem[]
  onClose: () => void
}

export function ModuleModal({ moduleId, items, onClose }: ModuleModalProps) {
  const mod = MODULES.find((m) => m.id === moduleId)
  if (!mod) return null

  return (
    <Modal open onClose={onClose} maxWidth="max-w-3xl">
      <div className="h-1.5 rounded-t-2xl" style={{ background: mod.color }} />
      <div className="p-6">
        <div className="mb-4 flex items-center gap-3">
          <span
            className="text-xs font-black uppercase tracking-wider"
            style={{ color: mod.color }}
          >
            {mod.id}
          </span>
          <h2 className="text-bw-black text-xl font-bold">{mod.name}</h2>
        </div>
        <div className="max-h-[60vh] space-y-3 overflow-y-auto">
          {items.map((item) => (
            <div key={item.id} className="glass rounded-xl p-4">
              <div className="mb-2 flex items-start justify-between gap-3">
                <p className="text-bw-gray6 text-sm leading-snug">{item.quelle}</p>
                <StarRating value={item.sterne} />
              </div>
              <div className="mb-2 flex gap-2">
                <Badge label={item.materialform} />
                <Badge label={item.kategorie} />
              </div>
              {item.zusammenfassung !== null && item.zusammenfassung !== undefined && (
                <p className="text-bw-gray5 text-xs leading-relaxed">{item.zusammenfassung}</p>
              )}
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-block text-xs text-blue-600 hover:underline"
              >
                Quelle öffnen →
              </a>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  )
}
