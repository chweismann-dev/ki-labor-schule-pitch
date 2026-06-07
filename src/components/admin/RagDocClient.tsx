'use client'

import { useState, useTransition } from 'react'
import { createRagDocument, toggleRagDocument, deleteRagDocument } from '@/actions/prompts'
import type { RagDocument } from '@/db/schema'

export const RAG_SCOPE_OPTIONS = [
  { value: '*', label: 'Alle Kontexte' },
  { value: 'labi.general', label: 'LAbbI Allgemein' },
  { value: 'labi.research', label: 'KI-Labor Recherche' },
  { value: 'labi.chat', label: 'Wissenschaftlicher Chat' },
  { value: 'labi.doc', label: 'Dokumentgenerierung (alle Typen)' },
  { value: 'labi.source', label: 'Quellenspezifischer Chat' },
  { value: 'labi.briefing', label: 'Daily Briefing' },
  { value: 'labi.analyze', label: 'Materialanalyse' },
]

function NewDocForm({ onCreated }: { onCreated: () => void }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [content, setContent] = useState('')
  const [scopes, setScopes] = useState<string[]>(['*'])
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function toggleScope(value: string) {
    setScopes((prev) =>
      prev.includes(value) ? prev.filter((s) => s !== value) : [...prev, value],
    )
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !content.trim() || scopes.length === 0) {
      setError('Name, Inhalt und mindestens ein Kontext sind Pflichtfelder.')
      return
    }
    setError(null)
    startTransition(async () => {
      const result = await createRagDocument({ name, description, content, scopes })
      if (result.error) {
        setError(result.error.message)
      } else {
        setName('')
        setDescription('')
        setContent('')
        setScopes(['*'])
        onCreated()
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} style={{ background: '#fff', border: '2px solid #2A2623', borderRadius: '12px', overflow: 'hidden' }}>
      <div style={{ background: '#2A2623', padding: '12px 16px' }}>
        <p style={{ color: '#fff', fontWeight: 700, fontSize: '13px', margin: 0 }}>Neues Referenzdokument hinzufügen</p>
      </div>
      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label style={{ fontSize: '11px', fontWeight: 700, color: '#2A2623', display: 'block', marginBottom: '4px' }}>Name *</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="z.B. KMK-Strategie 2024"
              style={{ width: '100%', border: '1px solid #E4E0E0', borderRadius: '8px', padding: '7px 10px', fontSize: '12px', boxSizing: 'border-box' }}
            />
          </div>
          <div>
            <label style={{ fontSize: '11px', fontWeight: 700, color: '#2A2623', display: 'block', marginBottom: '4px' }}>Beschreibung</label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Kurze Erklärung (optional)"
              style={{ width: '100%', border: '1px solid #E4E0E0', borderRadius: '8px', padding: '7px 10px', fontSize: '12px', boxSizing: 'border-box' }}
            />
          </div>
        </div>

        <div>
          <label style={{ fontSize: '11px', fontWeight: 700, color: '#2A2623', display: 'block', marginBottom: '4px' }}>Gilt für Kontexte *</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {RAG_SCOPE_OPTIONS.map((opt) => (
              <label key={opt.value} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#47403C', cursor: 'pointer', padding: '4px 8px', background: scopes.includes(opt.value) ? '#FFFC0030' : '#F4F3F3', border: `1px solid ${scopes.includes(opt.value) ? '#FFFC00' : '#E4E0E0'}`, borderRadius: '8px' }}>
                <input
                  type="checkbox"
                  checked={scopes.includes(opt.value)}
                  onChange={() => toggleScope(opt.value)}
                  style={{ width: '12px', height: '12px', margin: 0, cursor: 'pointer' }}
                />
                {opt.label}
              </label>
            ))}
          </div>
        </div>

        <div>
          <label style={{ fontSize: '11px', fontWeight: 700, color: '#2A2623', display: 'block', marginBottom: '4px' }}>
            Dokumentinhalt (Text) *
          </label>
          <p style={{ fontSize: '10px', color: '#918C8C', margin: '0 0 6px' }}>Füge den Textinhalt des Dokuments ein. Für PDFs: Text vorher aus dem PDF kopieren.</p>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={8}
            placeholder="Inhalt des Dokuments hier einfügen…"
            style={{ width: '100%', fontFamily: 'inherit', fontSize: '12px', border: '1px solid #E4E0E0', borderRadius: '8px', padding: '8px 10px', resize: 'vertical', boxSizing: 'border-box', lineHeight: 1.55 }}
          />
          <p style={{ fontSize: '10px', color: scopes.length > 0 && content.length > 80000 ? '#dc2626' : '#918C8C', margin: '3px 0 0' }}>
            {content.length.toLocaleString('de')} / 100.000 Zeichen
          </p>
        </div>

        {error && <p style={{ fontSize: '11px', color: '#dc2626', margin: 0 }}>{error}</p>}

        <button
          type="submit"
          disabled={isPending || !name.trim() || !content.trim() || scopes.length === 0}
          style={{ alignSelf: 'flex-start', background: isPending ? '#E4E0E0' : '#FFFC00', color: '#2A2623', border: 'none', borderRadius: '8px', padding: '8px 20px', fontWeight: 700, fontSize: '13px', cursor: isPending ? 'default' : 'pointer' }}
        >
          {isPending ? 'Speichert…' : 'Dokument hinzufügen'}
        </button>
      </div>
    </form>
  )
}

function DocRow({ doc, onRefresh }: { doc: RagDocument; onRefresh: () => void }) {
  const [expanded, setExpanded] = useState(false)
  const [isPending, startTransition] = useTransition()

  function handleToggle() {
    startTransition(async () => {
      await toggleRagDocument(doc.id, !doc.active)
      onRefresh()
    })
  }

  function handleDelete() {
    if (!confirm(`"${doc.name}" wirklich löschen?`)) return
    startTransition(async () => {
      await deleteRagDocument(doc.id)
      onRefresh()
    })
  }

  return (
    <div style={{ background: '#fff', border: '1px solid #E4E0E0', borderRadius: '10px', overflow: 'hidden', opacity: doc.active ? 1 : 0.6 }}>
      <div style={{ padding: '12px 14px', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 700, fontSize: '13px', color: '#2A2623' }}>{doc.name}</span>
            <span style={{ fontSize: '10px', background: doc.active ? '#dcfce7' : '#F4F3F3', color: doc.active ? '#16a34a' : '#918C8C', fontWeight: 700, padding: '1px 7px', borderRadius: '10px', border: '1px solid', borderColor: doc.active ? '#86efac' : '#E4E0E0' }}>
              {doc.active ? 'Aktiv' : 'Inaktiv'}
            </span>
            {doc.scopes.map((s) => (
              <span key={s} style={{ fontSize: '9px', fontFamily: 'monospace', background: '#F4F3F3', color: '#47403C', padding: '1px 6px', borderRadius: '4px' }}>{s}</span>
            ))}
          </div>
          {doc.description && (
            <p style={{ fontSize: '11px', color: '#6D6766', margin: '3px 0 0' }}>{doc.description}</p>
          )}
          <p style={{ fontSize: '10px', color: '#918C8C', margin: '2px 0 0' }}>
            {doc.content.length.toLocaleString('de')} Zeichen · {new Date(doc.createdAt).toLocaleDateString('de-DE')}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
          <button onClick={() => setExpanded(!expanded)} style={{ fontSize: '11px', color: '#6D6766', background: 'none', border: '1px solid #E4E0E0', borderRadius: '6px', padding: '4px 8px', cursor: 'pointer' }}>
            {expanded ? 'Ausblenden' : 'Anzeigen'}
          </button>
          <button onClick={handleToggle} disabled={isPending} style={{ fontSize: '11px', color: doc.active ? '#6D6766' : '#16a34a', background: 'none', border: '1px solid #E4E0E0', borderRadius: '6px', padding: '4px 8px', cursor: 'pointer' }}>
            {doc.active ? 'Deaktivieren' : 'Aktivieren'}
          </button>
          <button onClick={handleDelete} disabled={isPending} style={{ fontSize: '11px', color: '#dc2626', background: 'none', border: '1px solid #fca5a5', borderRadius: '6px', padding: '4px 8px', cursor: 'pointer' }}>
            Löschen
          </button>
        </div>
      </div>
      {expanded && (
        <div style={{ borderTop: '1px solid #E4E0E0', padding: '10px 14px', background: '#FAFAF9' }}>
          <pre style={{ fontSize: '11px', color: '#47403C', margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word', maxHeight: '300px', overflowY: 'auto' }}>
            {doc.content}
          </pre>
        </div>
      )}
    </div>
  )
}

interface RagDocClientProps {
  initialDocs: RagDocument[]
}

export function RagDocClient({ initialDocs }: RagDocClientProps) {
  const [docs] = useState(initialDocs)
  const [refreshKey, setRefreshKey] = useState(0)

  function handleRefresh() {
    setRefreshKey((k) => k + 1)
    // Server will revalidate and parent re-renders on next navigation
    window.location.reload()
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <NewDocForm onCreated={handleRefresh} />

      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
          <h2 style={{ fontSize: '15px', fontWeight: 800, color: '#2A2623', margin: 0 }}>Vorhandene Dokumente</h2>
          <div style={{ flex: 1, height: '1px', background: '#E4E0E0' }} />
          <span style={{ fontSize: '11px', color: '#918C8C' }}>
            {docs.filter((d) => d.active).length}/{docs.length} aktiv
          </span>
        </div>

        {docs.length === 0 ? (
          <div style={{ background: '#F4F3F3', borderRadius: '10px', padding: '32px', textAlign: 'center' }}>
            <p style={{ color: '#918C8C', fontSize: '13px', margin: 0 }}>Noch keine RAG-Dokumente vorhanden.</p>
            <p style={{ color: '#BBB6B5', fontSize: '11px', margin: '4px 0 0' }}>Füge oben dein erstes Referenzdokument hinzu.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {docs.map((doc) => (
              <DocRow key={`${doc.id}-${refreshKey}`} doc={doc} onRefresh={handleRefresh} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
