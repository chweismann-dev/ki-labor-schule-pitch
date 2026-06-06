'use client'

import { useState, useMemo, Fragment } from 'react'
import { Badge } from '@/components/ui/Badge'
import { StarRating } from '@/components/ui/StarRating'
import type { ContentItem } from '@/db/schema'

interface Props {
  items: ContentItem[]
}

export function WissensdatenbankTable({ items }: Props) {
  const [modulFilter, setModulFilter] = useState('')
  const [formFilter, setFormFilter] = useState('')
  const [expanded, setExpanded] = useState<string | null>(null)

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (modulFilter && item.modul !== modulFilter) return false
      if (formFilter && item.materialform !== formFilter) return false
      return true
    })
  }, [items, modulFilter, formFilter])

  return (
    <div>
      <div className="mb-4 flex gap-3">
        <select
          value={modulFilter}
          onChange={(e) => setModulFilter(e.target.value)}
          className="rounded border border-bw-gray2 bg-white px-3 py-1.5 text-sm text-bw-gray6"
        >
          <option value="">Alle Module</option>
          {['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8'].map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
        <select
          value={formFilter}
          onChange={(e) => setFormFilter(e.target.value)}
          className="rounded border border-bw-gray2 bg-white px-3 py-1.5 text-sm text-bw-gray6"
        >
          <option value="">Alle Typen</option>
          {['PDF', 'Link', 'Video', 'Podcast'].map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
        <span className="self-center text-sm text-bw-gray4">{filtered.length} Einträge</span>
      </div>

      <div className="overflow-x-auto rounded-xl border border-bw-gray2">
        <table className="w-full text-sm">
          <thead className="border-b border-bw-gray2 bg-bw-gray1">
            <tr>
              <th className="px-4 py-3 text-left font-semibold text-bw-gray6">Quelle</th>
              <th className="px-4 py-3 text-left font-semibold text-bw-gray6">Modul</th>
              <th className="px-4 py-3 text-left font-semibold text-bw-gray6">Typ</th>
              <th className="px-4 py-3 text-left font-semibold text-bw-gray6">Güte</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {filtered.map((item) => (
              <Fragment key={item.id}>
                <tr className="border-b border-bw-gray1 hover:bg-bw-gray1/50">
                  <td className="max-w-xs px-4 py-3 text-bw-gray6">
                    <p className="line-clamp-2 text-xs">{item.quelle}</p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge label={item.modul} variant="module" />
                  </td>
                  <td className="px-4 py-3">
                    <Badge label={item.materialform} />
                  </td>
                  <td className="px-4 py-3">
                    <StarRating value={item.sterne} />
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setExpanded(expanded === item.id ? null : item.id)}
                      className="text-xs text-bw-gray5 hover:text-bw-black"
                      aria-label={expanded === item.id ? 'Einklappen' : 'Ausklappen'}
                    >
                      {expanded === item.id ? '▲' : '▼'}
                    </button>
                  </td>
                </tr>
                {expanded === item.id && (
                  <tr className="bg-bw-gray1/50">
                    <td colSpan={5} className="px-4 py-3">
                      {item.zusammenfassung && (
                        <p className="mb-2 text-xs text-bw-gray5">{item.zusammenfassung}</p>
                      )}
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-blue-600 hover:underline"
                      >
                        Quelle öffnen →
                      </a>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
