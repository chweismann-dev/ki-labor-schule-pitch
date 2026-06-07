import Link from 'next/link'
import { getContentItemsForAdmin } from '@/actions/content'
import { ContentAdminTable } from '@/components/admin/ContentAdminTable'

export const metadata = { title: 'Inhalte | KI-Labor Admin' }

type Props = { searchParams: Promise<{ q?: string; page?: string }> }

export default async function ContentAdminPage({ searchParams }: Props) {
  const { q = '', page = '1' } = await searchParams
  const pageNum = Math.max(1, parseInt(page, 10) || 1)
  const PAGE_SIZE = 20

  const result = await getContentItemsForAdmin({ q, page: pageNum, pageSize: PAGE_SIZE })

  if (result.error) {
    return (
      <div style={{ color: '#c0392b', fontSize: '14px' }}>
        Fehler beim Laden: {result.error.message}
      </div>
    )
  }

  const { items, total } = result.data
  const totalPages = Math.ceil(total / PAGE_SIZE)

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 700, color: '#2A2623', margin: '0 0 4px' }}>
            Inhalte
          </h1>
          <p style={{ fontSize: '13px', color: '#918C8C', margin: 0 }}>
            {total} Einträge gesamt
          </p>
        </div>
        <Link
          href="/admin/content/new"
          style={{
            padding: '9px 18px', borderRadius: '8px',
            background: '#FFFC00', color: '#2A2623',
            fontWeight: 700, fontSize: '13px', textDecoration: 'none',
          }}
        >
          + Neuer Inhalt
        </Link>
      </div>

      {/* Search */}
      <form method="get" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '10px' }}>
          <input
            name="q"
            defaultValue={q}
            placeholder="Quelle oder URL durchsuchen …"
            style={{
              flex: 1, padding: '9px 14px', borderRadius: '8px',
              border: '1px solid #E4E0E0', fontSize: '13px', color: '#2A2623',
              background: '#fff', outline: 'none',
            }}
          />
          <button
            type="submit"
            style={{
              padding: '9px 18px', borderRadius: '8px',
              background: '#2A2623', color: '#fff',
              fontWeight: 600, fontSize: '13px', border: 'none', cursor: 'pointer',
            }}
          >
            Suchen
          </button>
          {q && (
            <Link
              href="/admin/content"
              style={{
                padding: '9px 14px', borderRadius: '8px',
                border: '1px solid #E4E0E0', background: '#F4F3F3',
                color: '#6D6766', fontSize: '13px', textDecoration: 'none',
              }}
            >
              ✕
            </Link>
          )}
        </div>
      </form>

      <ContentAdminTable items={items} />

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ marginTop: '20px', display: 'flex', gap: '8px', alignItems: 'center' }}>
          {pageNum > 1 && (
            <Link
              href={`/admin/content?q=${encodeURIComponent(q)}&page=${pageNum - 1}`}
              style={paginationLinkStyle}
            >
              ← Zurück
            </Link>
          )}
          <span style={{ fontSize: '13px', color: '#6D6766' }}>
            Seite {pageNum} von {totalPages}
          </span>
          {pageNum < totalPages && (
            <Link
              href={`/admin/content?q=${encodeURIComponent(q)}&page=${pageNum + 1}`}
              style={paginationLinkStyle}
            >
              Weiter →
            </Link>
          )}
        </div>
      )}
    </div>
  )
}

const paginationLinkStyle = {
  padding: '7px 14px', borderRadius: '8px',
  border: '1px solid #E4E0E0', background: '#fff',
  color: '#2A2623', fontSize: '13px', textDecoration: 'none',
  fontWeight: 500,
}
