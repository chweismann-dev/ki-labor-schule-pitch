import Link from 'next/link'
import { notFound } from 'next/navigation'
import { eq } from 'drizzle-orm'
import { db } from '@/db/index'
import { contentItems } from '@/db/schema'
import { updateContentItem } from '@/actions/content'
import { ContentItemForm } from '@/components/admin/ContentItemForm'

export const metadata = { title: 'Inhalt bearbeiten | KI-Labor Admin' }

type Props = { params: Promise<{ id: string }> }

export default async function EditContentPage({ params }: Props) {
  const { id } = await params

  const [item] = await db
    .select()
    .from(contentItems)
    .where(eq(contentItems.id, id))
    .limit(1)

  if (!item) notFound()

  // Bind the item ID — creates a Server Action with signature (prev, formData) => ...
  const boundAction = updateContentItem.bind(null, item.id)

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
          Inhalt bearbeiten
        </h1>
      </div>

      <div style={{ background: '#fff', borderRadius: '14px', border: '1px solid #E4E0E0', padding: '28px 32px' }}>
        <ContentItemForm action={boundAction} initialData={item} />
      </div>
    </div>
  )
}
