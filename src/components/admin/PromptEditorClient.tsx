'use client'

import { useState, useTransition } from 'react'
import { savePromptOverride, deletePromptOverride } from '@/actions/prompts'

export interface PromptEntry {
  key: string
  label: string
  description: string
  group: string
  variables: string[]
  endpoint: string
  defaultText: string
  override: string | null
}

interface GroupedEntries {
  group: string
  entries: PromptEntry[]
}

interface Props {
  groups: GroupedEntries[]
}

function editModeLabel(isEditMode: boolean, override: string | null): string {
  if (isEditMode) return 'Abbrechen'
  return override ? 'Bearbeiten' : 'Anpassen'
}

function StatusBadge({ hasOverride }: { hasOverride: boolean }) {
  return (
    <span style={{
      fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '12px',
      background: hasOverride ? '#dcfce7' : '#F4F3F3',
      color: hasOverride ? '#16a34a' : '#6D6766',
      border: `1px solid ${hasOverride ? '#86efac' : '#E4E0E0'}`,
      flexShrink: 0,
    }}>
      {hasOverride ? 'Angepasst' : 'Standard'}
    </span>
  )
}

function PromptCard({ entry }: { entry: PromptEntry }) {
  const [showDefault, setShowDefault] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [localContent, setLocalContent] = useState(entry.override ?? entry.defaultText)
  const [saveMsg, setSaveMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [isPending, startTransition] = useTransition()

  const isDirty = localContent !== (entry.override ?? entry.defaultText)

  function handleSave() {
    startTransition(async () => {
      const result = await savePromptOverride(entry.key, localContent)
      if (result.error) {
        setSaveMsg({ ok: false, text: result.error.message })
      } else {
        setSaveMsg({ ok: true, text: 'Gespeichert' })
        setEditMode(false)
        setTimeout(() => setSaveMsg(null), 2500)
      }
    })
  }

  function handleReset() {
    startTransition(async () => {
      const result = await deletePromptOverride(entry.key)
      if (result.error) {
        setSaveMsg({ ok: false, text: result.error.message })
      } else {
        setLocalContent(entry.defaultText)
        setEditMode(false)
        setSaveMsg({ ok: true, text: 'Auf Standard zurückgesetzt' })
        setTimeout(() => setSaveMsg(null), 2500)
      }
    })
  }

  return (
    <div style={{ background: '#fff', border: '1px solid #E4E0E0', borderRadius: '12px', overflow: 'hidden' }}>
      {/* Card header */}
      <div style={{ padding: '14px 16px', display: 'flex', alignItems: 'flex-start', gap: '10px', borderBottom: editMode ? '1px solid #E4E0E0' : 'none' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
            <span style={{ fontWeight: 700, fontSize: '13px', color: '#2A2623' }}>{entry.label}</span>
            <StatusBadge hasOverride={entry.override !== null} />
            <span style={{ fontSize: '10px', color: '#918C8C', background: '#F4F3F3', padding: '1px 7px', borderRadius: '8px', fontFamily: 'monospace' }}>
              {entry.endpoint}
            </span>
          </div>
          <p style={{ fontSize: '11px', color: '#6D6766', margin: 0, lineHeight: 1.5 }}>{entry.description}</p>
          {entry.variables.length > 0 && (
            <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginTop: '5px' }}>
              <span style={{ fontSize: '10px', color: '#918C8C' }}>Variablen:</span>
              {entry.variables.map((v) => (
                <span key={v} style={{ fontSize: '10px', fontFamily: 'monospace', background: '#FFF7CC', color: '#7A6800', padding: '0 5px', borderRadius: '4px' }}>{v}</span>
              ))}
            </div>
          )}
        </div>
        <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
          <button
            onClick={() => setShowDefault(!showDefault)}
            style={{ fontSize: '11px', color: '#6D6766', background: showDefault ? '#F4F3F3' : 'none', border: '1px solid #E4E0E0', borderRadius: '6px', padding: '4px 10px', cursor: 'pointer' }}
          >
            {showDefault ? 'Standard ausblenden' : 'Standard anzeigen'}
          </button>
          <button
            onClick={() => setEditMode(!editMode)}
            style={{ fontSize: '11px', fontWeight: 600, color: editMode ? '#2A2623' : '#fff', background: editMode ? '#F4F3F3' : '#2A2623', border: '1px solid #2A2623', borderRadius: '6px', padding: '4px 10px', cursor: 'pointer' }}
          >
            {editModeLabel(editMode, entry.override)}
          </button>
        </div>
      </div>

      {/* Default text preview */}
      {showDefault && (
        <div style={{ padding: '12px 16px', background: '#FAFAF9', borderBottom: editMode ? '1px solid #E4E0E0' : 'none' }}>
          <p style={{ fontSize: '10px', fontWeight: 700, color: '#918C8C', margin: '0 0 6px', textTransform: 'uppercase', letterSpacing: '.05em' }}>Code-Standard</p>
          <pre style={{ fontSize: '11px', color: '#47403C', background: '#F4F3F3', borderRadius: '6px', padding: '10px 12px', overflowX: 'auto', whiteSpace: 'pre-wrap', wordBreak: 'break-word', margin: 0, maxHeight: '200px', overflowY: 'auto' }}>
            {entry.defaultText}
          </pre>
        </div>
      )}

      {/* Edit area */}
      {editMode && (
        <div style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <p style={{ fontSize: '10px', fontWeight: 700, color: '#918C8C', margin: 0, textTransform: 'uppercase', letterSpacing: '.05em' }}>
            {entry.override ? 'Aktive Überschreibung bearbeiten' : 'Neuer Überschreibungstext'}
          </p>
          <textarea
            value={localContent}
            onChange={(e) => setLocalContent(e.target.value)}
            rows={12}
            style={{ width: '100%', fontFamily: 'monospace', fontSize: '12px', color: '#2A2623', background: '#F9F8F8', border: '1px solid #E4E0E0', borderRadius: '8px', padding: '10px 12px', resize: 'vertical', outline: 'none', boxSizing: 'border-box', lineHeight: 1.55 }}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              onClick={handleSave}
              disabled={isPending || !localContent.trim() || !isDirty}
              style={{ fontSize: '12px', fontWeight: 700, color: '#2A2623', background: isPending || !isDirty ? '#E4E0E0' : '#FFFC00', border: 'none', borderRadius: '8px', padding: '7px 16px', cursor: isPending || !isDirty ? 'default' : 'pointer' }}
            >
              {isPending ? 'Speichert…' : 'Speichern'}
            </button>
            {entry.override && (
              <button
                onClick={handleReset}
                disabled={isPending}
                style={{ fontSize: '12px', color: '#dc2626', background: 'none', border: '1px solid #fca5a5', borderRadius: '8px', padding: '6px 14px', cursor: isPending ? 'default' : 'pointer' }}
              >
                Auf Standard zurücksetzen
              </button>
            )}
            {saveMsg && (
              <span style={{ fontSize: '11px', color: saveMsg.ok ? '#16a34a' : '#dc2626' }}>{saveMsg.text}</span>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export function PromptEditorClient({ groups }: Props) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {groups.map(({ group, entries }) => (
        <section key={group}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <h2 style={{ fontSize: '15px', fontWeight: 800, color: '#2A2623', margin: 0 }}>{group}</h2>
            <div style={{ flex: 1, height: '1px', background: '#E4E0E0' }} />
            <span style={{ fontSize: '11px', color: '#918C8C' }}>
              {entries.filter((e) => e.override !== null).length}/{entries.length} angepasst
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {entries.map((entry) => (
              <PromptCard key={entry.key} entry={entry} />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
