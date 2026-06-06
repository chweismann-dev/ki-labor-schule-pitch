'use client'

import { useState, useMemo } from 'react'
import { SourceChatModal } from '@/components/labi/SourceChatModal'
import type { ContentItem } from '@/db/schema'

interface Props {
  items: ContentItem[]
}

const MODULE_COLORS: Record<string, string> = {
  M1: '#309AAF', M2: '#68108C', M3: '#DD6F06', M4: '#FD4D4D',
  M5: '#609D0F', M6: '#C761EC', M7: '#508CF1', M8: '#094954',
}

const TYPE_STYLE: Record<string, { bg: string; color: string }> = {
  PDF:     { bg: 'rgba(48,154,175,0.12)',  color: '#309AAF' },
  Link:    { bg: 'rgba(221,111,6,0.12)',   color: '#DD6F06' },
  Video:   { bg: 'rgba(80,140,241,0.12)',  color: '#508CF1' },
  Podcast: { bg: 'rgba(199,97,236,0.12)',  color: '#C761EC' },
}

function parseQuelle(quelle: string): { title: string; author: string; year: string } {
  const yearMatch = quelle.match(/\((\d{4}[a-z]?)\)/)
  const year = yearMatch?.[1] ?? ''
  const idx = yearMatch?.index ?? -1

  let author = idx > 0 ? quelle.slice(0, idx).trimEnd() : ''
  while (author.endsWith('.') || author.endsWith(',')) author = author.slice(0, -1).trimEnd()

  const afterYear = idx >= 0
    ? quelle.slice(idx + (yearMatch?.[0].length ?? 0)).replace(/^\.\s*/, '').trim()
    : quelle

  const title = afterYear.split(/\.\s/)[0]?.trim() ?? quelle.slice(0, 60)

  return { title, author, year }
}

function Stars({ value }: { value: number }) {
  return (
    <span className="whitespace-nowrap text-[13px] tracking-tight">
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} style={{ color: i < value ? '#FFFC00' : '#BBB6B5', textShadow: i < value ? '0 0 1px rgba(0,0,0,.3)' : 'none' }}>
          ★
        </span>
      ))}
    </span>
  )
}

const MODULE_OPTIONS = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8']
const TYPE_OPTIONS = ['PDF', 'Link', 'Video', 'Podcast']
const STERN_OPTIONS = [
  { label: 'Bewertung: alle', value: 0 },
  { label: '★★★★★ (5)', value: 5 },
  { label: '★★★★ (4+)', value: 4 },
  { label: '★★★ (3+)', value: 3 },
]

const SELECT_STYLE = {
  appearance: 'none' as const,
  background: 'rgba(255,255,255,0.75) url("data:image/svg+xml,%3Csvg width=\'12\' height=\'8\' viewBox=\'0 0 12 8\' fill=\'none\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M1 1l5 5 5-5\' stroke=\'%236D6766\' stroke-width=\'1.5\' stroke-linecap=\'round\'/%3E%3C/svg%3E") no-repeat right 10px center',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  border: '1px solid rgba(255,255,255,0.95)',
  boxShadow: '0 2px 12px rgba(42,38,35,0.06)',
  borderRadius: '8px',
  padding: '7px 28px 7px 12px',
  fontSize: '13px',
  color: '#47403C',
  outline: 'none',
  cursor: 'pointer',
}

export function WissensdatenbankTable({ items }: Props) {
  const [modulFilter, setModulFilter] = useState('')
  const [formFilter, setFormFilter]   = useState('')
  const [sternFilter, setSternFilter] = useState(0)
  const [search, setSearch]           = useState('')
  const [chatSource, setChatSource]   = useState<ContentItem | null>(null)

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return items.filter((item) => {
      if (modulFilter && item.modul !== modulFilter) return false
      if (formFilter && item.materialform !== formFilter) return false
      if (sternFilter > 0 && item.sterne < sternFilter) return false
      if (q && !item.quelle.toLowerCase().includes(q)) return false
      return true
    })
  }, [items, modulFilter, formFilter, sternFilter, search])

  return (
    <div>
      {/* Filter row */}
      <div className="mb-5 flex flex-wrap gap-2.5">
        <select
          value={modulFilter}
          onChange={(e) => setModulFilter(e.target.value)}
          style={SELECT_STYLE}
        >
          <option value="">Alle Module</option>
          {MODULE_OPTIONS.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>

        <select
          value={formFilter}
          onChange={(e) => setFormFilter(e.target.value)}
          style={SELECT_STYLE}
        >
          <option value="">Alle Typen</option>
          {TYPE_OPTIONS.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>

        <select
          value={sternFilter}
          onChange={(e) => setSternFilter(Number(e.target.value))}
          style={SELECT_STYLE}
        >
          {STERN_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Titel, Autor, Stichwort suchen …"
          style={{
            flex: '1 1 200px',
            background: 'rgba(255,255,255,0.75)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.95)',
            boxShadow: '0 2px 12px rgba(42,38,35,0.06)',
            borderRadius: '8px',
            padding: '7px 14px',
            fontSize: '13px',
            color: '#47403C',
            outline: 'none',
          }}
        />
      </div>

      {/* Table */}
      <div
        style={{
          background: 'rgba(255,255,255,0.8)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,0.95)',
          boxShadow: '0 4px 32px rgba(42,38,35,0.07)',
          borderRadius: '14px',
          overflow: 'hidden',
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#2A2623' }}>
              {['Titel / Autor', 'Typ', 'Modul', 'Jahr', 'Bewertung', ''].map((h) => (
                <th
                  key={h}
                  style={{
                    padding: '12px 16px', textAlign: 'left',
                    fontSize: '11px', fontWeight: 700,
                    color: 'rgba(255,255,255,0.85)',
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
            {filtered.map((item, idx) => {
              const { title, author, year } = parseQuelle(item.quelle)
              const typeStyle = TYPE_STYLE[item.materialform] ?? { bg: 'rgba(0,0,0,0.06)', color: '#47403C' }
              const modColor = MODULE_COLORS[item.modul] ?? '#47403C'
              return (
                <tr
                  key={item.id}
                  style={{
                    borderBottom: '1px solid #E4E0E0',
                    background: idx % 2 === 1 ? '#F4F3F3' : undefined,
                    cursor: 'default',
                  }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLTableRowElement).style.background = 'rgba(255,252,0,0.06)' }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLTableRowElement).style.background = idx % 2 === 1 ? '#F4F3F3' : '' }}
                >
                  <td style={{ padding: '11px 16px', maxWidth: '280px' }}>
                    <div style={{ fontWeight: 600, color: '#2A2623', fontSize: '13px', lineHeight: 1.35 }}>
                      {title.length > 70 ? `${title.slice(0, 70)}…` : title}
                    </div>
                    {author && (
                      <div style={{ fontWeight: 400, color: '#6D6766', fontSize: '12px', marginTop: '1px' }}>
                        {author.length > 50 ? `${author.slice(0, 50)}…` : author}
                      </div>
                    )}
                  </td>
                  <td style={{ padding: '11px 16px' }}>
                    <span style={{
                      fontSize: '10px', fontWeight: 700, padding: '2px 8px',
                      borderRadius: '10px', textTransform: 'uppercase', letterSpacing: '.06em',
                      display: 'inline-block', whiteSpace: 'nowrap',
                      background: typeStyle.bg, color: typeStyle.color,
                    }}>
                      {item.materialform}
                    </span>
                  </td>
                  <td style={{ padding: '11px 16px' }}>
                    <span style={{
                      fontSize: '10px', fontWeight: 700, padding: '2px 7px',
                      borderRadius: '10px', color: '#fff', whiteSpace: 'nowrap',
                      background: modColor,
                    }}>
                      {item.modul}
                    </span>
                  </td>
                  <td style={{ padding: '11px 16px', fontSize: '13px', color: '#47403C' }}>
                    {year}
                  </td>
                  <td style={{ padding: '11px 16px' }}>
                    <Stars value={item.sterne} />
                  </td>
                  <td style={{ padding: '11px 16px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end', alignItems: 'center' }}>
                      {item.url && (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Quelle öffnen"
                          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '28px', height: '28px', borderRadius: '6px', background: 'rgba(0,0,0,0.05)', color: '#6D6766', textDecoration: 'none', fontSize: '13px' }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          ↗
                        </a>
                      )}
                      <button
                        title="Mit LAbbI über diese Quelle sprechen"
                        onClick={(e) => { e.stopPropagation(); setChatSource(item) }}
                        style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '4px 9px', borderRadius: '6px', border: '1px solid #FFFC00', background: '#FFFC00', cursor: 'pointer', fontSize: '11px', fontWeight: 700, color: '#2A2623', whiteSpace: 'nowrap' }}
                      >
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#2A2623" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                        </svg>
                        LAbbI
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} style={{ padding: '24px 16px', textAlign: 'center', color: '#918C8C', fontSize: '13px' }}>
                  Keine Einträge gefunden.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: '12px', fontSize: '12px', color: '#918C8C', textTransform: 'uppercase', letterSpacing: '.08em' }}>
        {filtered.length} von {items.length} Materialien
      </div>

      {chatSource && (
        <SourceChatModal source={chatSource} onClose={() => setChatSource(null)} />
      )}
    </div>
  )
}
