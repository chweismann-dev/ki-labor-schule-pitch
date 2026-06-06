import { Badge } from '@/components/ui/Badge'
import { StarRating } from '@/components/ui/StarRating'
import type { ContentItem } from '@/db/schema'

interface ResultCardProps {
  item: ContentItem
}

export function ResultCard({ item }: ResultCardProps) {
  return (
    <div className="glass rounded-xl p-4">
      <div className="flex items-start justify-between gap-3 mb-2">
        <p className="text-sm text-bw-gray6 leading-snug font-medium">{item.quelle}</p>
        <StarRating value={item.sterne} />
      </div>
      <div className="flex gap-2 mb-2 flex-wrap">
        <Badge label={item.modul} variant="module" />
        <Badge label={item.materialform} />
        <Badge label={item.kategorie} />
      </div>
      {item.zusammenfassung && (
        <p className="text-xs text-bw-gray5 leading-relaxed mb-2">{item.zusammenfassung}</p>
      )}
      <a
        href={item.url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-xs text-blue-600 hover:underline"
      >
        Quelle öffnen →
      </a>
    </div>
  )
}
