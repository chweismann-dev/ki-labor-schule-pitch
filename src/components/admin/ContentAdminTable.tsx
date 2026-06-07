'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { deleteContentItem } from '@/actions/content'
import type { ContentItem } from '@/db/schema'
import { MODULE_COLORS, TYPE_STYLE } from '@/lib/modules'

interface Props {
  items: ContentItem[]
}

function parseTitle(quelle: string): string {
  const yearMatch = quelle.match(/\(\d{4}[a-z]?\)/)
  if (!yearMatch || yearMatch.index === undefined) return quelle.slice(0, 70)
  const afterYear = quelle.slice(yearMatch.index + yearMatch[0].length).replace(/^\.\s*/, '').trim()
  const title = afterYear.split(/\.\s/)[0]?.trim() ?? quelle.slice(0, 70)
  return title.length > 70 ? `${title.slice(0, 70)}…` : title
}

export function ContentAdminTable({ items }: Props) {
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  function confirmDelete(id: string) {
    setDeleteId(id)
    setErrorMsg(null)
  }

  function handleDelete() {
    if (!deleteId) return
    startTransition(async () => {
      const result = await deleteContentItem(deleteId)
      if (result.error) {
        setErrorMsg(result.error.message)
      } else {
        setDeleteId(null)
        router.refresh()
      }
    })
  }

  return (
    <>
      <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #E4E0E0', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#2A2623' }}>
              {['Titel / Quelle', 'Modul', 'Typ', 'Sterne', 'Aktionen'].map((h) => (
                <th
                  key={h}
                  style={{
                    padding: '11px 16px', textAlign: 'left',
                    fontSize: '11px', fontWeight: 700,
                    color: 'rgba(255,255,255,0.8)',
                    textTransform: 'uppercase', letterSpacing: '.08em',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => {
              const title = parseTitle(item.quelle)
              const typeStyle = TYPE_STYLE[item.materialform] ?? { bg: 'rgba(0,0,0,0.06)', color: '#47403C' }
              const modColor = MODULE_COLORS[item.modul] ?? '#47403C'
              return (
                <tr
                  key={item.id}
                  style={{
                    borderBottom: '1px solid #E4E0E0',
                    background: idx % 2 === 1 ? '#FAFAFA' : '#fff',
                  }}
                >
                  <td style={{ padding: '11px 16px', maxWidth: '320px' }}>
                    <div style={{ fontWeight: 600, color: '#2A2623', fontSize: '13px', lineHeight: 1.35 }}>
                      {title}
                    </div>
                    <div style={{ fontSize: '11px', color: '#918C8C', marginTop: '2px' }}>
                      {item.url.length > 50 ? `${item.url.slice(0, 50)}…` : item.url}
                    </div>
                  </td>
                  <td style={{ padding: '11px 16px' }}>
                    <span style={{
                      fontSize: '11px', fontWeight: 700, padding: '2px 7px',
                      borderRadius: '10px', color: '#fff', background: modColor,
                    }}>
                      {item.modul}
                    </span>
                  </td>
                  <td style={{ padding: '11px 16px' }}>
                    <span style={{
                      fontSize: '11px', fontWeight: 700, padding: '2px 8px',
                      borderRadius: '10px', textTransform: 'uppercase', letterSpacing: '.06em',
                      background: typeStyle.bg, color: typeStyle.color,
                    }}>
                      {item.materialform}
                    </span>
                  </td>
                  <td style={{ padding: '11px 16px', fontSize: '13px', color: '#FFBB00', letterSpacing: '-1px' }}>
                    {'★'.repeat(item.sterne)}{'☆'.repeat(5 - item.sterne)}
                  </td>
                  <td style={{ padding: '11px 16px', whiteSpace: 'nowrap' }}>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <Link
                        href={`/admin/content/${item.id}/edit`}
                        style={{
                          padding: '5px 10px', borderRadius: '6px',
                          border: '1px solid #E4E0E0', background: '#F4F3F3',
                          color: '#47403C', fontSize: '12px', textDecoration: 'none', fontWeight: 500,
                        }}
                      >
                        Bearbeiten
                      </Link>
                      <button
                        onClick={() => confirmDelete(item.id)}
                        style={{
                          padding: '5px 10px', borderRadius: '6px',
                          border: '1px solid rgba(253,77,77,0.3)',
                          background: 'rgba(253,77,77,0.06)',
                          color: '#c0392b', fontSize: '12px', cursor: 'pointer', fontWeight: 500,
                        }}
                      >
                        Löschen
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
            {items.length === 0 && (
              <tr>
                <td colSpan={5} style={{ padding: '32px 16px', textAlign: 'center', color: '#918C8C', fontSize: '13px' }}>
                  Keine Einträge gefunden.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Delete modal */}
      {deleteId && (
        <div
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
          }}
          onClick={() => setDeleteId(null)}
        >
          <div
            style={{
              background: '#fff', borderRadius: '14px', padding: '28px 32px',
              maxWidth: '400px', width: '90%', boxShadow: '0 8px 40px rgba(0,0,0,0.18)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 style={{ fontSize: '17px', fontWeight: 700, color: '#2A2623', margin: '0 0 10px' }}>
              Eintrag löschen?
            </h2>
            <p style={{ fontSize: '14px', color: '#6D6766', margin: '0 0 20px', lineHeight: 1.5 }}>
              Diese Aktion kann nicht rückgängig gemacht werden. Der Eintrag wird endgültig gelöscht.
            </p>
            {errorMsg && (
              <p style={{ fontSize: '13px', color: '#c0392b', marginBottom: '16px' }}>{errorMsg}</p>
            )}
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setDeleteId(null)}
                disabled={isPending}
                style={{
                  padding: '9px 18px', borderRadius: '8px',
                  border: '1px solid #E4E0E0', background: '#F4F3F3',
                  color: '#47403C', fontSize: '13px', cursor: 'pointer', fontWeight: 500,
                }}
              >
                Abbrechen
              </button>
              <button
                onClick={handleDelete}
                disabled={isPending}
                style={{
                  padding: '9px 18px', borderRadius: '8px',
                  background: isPending ? '#918C8C' : '#c0392b',
                  color: '#fff', fontSize: '13px', border: 'none',
                  cursor: isPending ? 'not-allowed' : 'pointer', fontWeight: 700,
                }}
              >
                {isPending ? 'Löschen …' : 'Endgültig löschen'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
