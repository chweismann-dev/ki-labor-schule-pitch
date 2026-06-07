import Link from 'next/link'
import { createContentItem } from '@/actions/content'
import { ContentItemForm } from '@/components/admin/ContentItemForm'

export const metadata = { title: 'Neuer Inhalt | KI-Labor Admin' }

export default function NewContentPage() {
  return (
    <div style={{ maxWidth: '720px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '28px' }}>
        <Link
          href="/admin/content"
          style={{ color: '#6D6766', fontSize: '13px', textDecoration: 'none' }}
        >
          ← Inhalte
        </Link>
        <span style={{ color: '#BBB6B5', fontSize: '13px' }}>/</span>
        <h1 style={{ fontSize: '20px', fontWeight: 700, color: '#2A2623', margin: 0 }}>
          Neuer Inhalt
        </h1>
      </div>

      <div style={{ background: '#fff', borderRadius: '14px', border: '1px solid #E4E0E0', padding: '28px 32px' }}>
        <ContentItemForm action={createContentItem} />
      </div>
    </div>
  )
}
