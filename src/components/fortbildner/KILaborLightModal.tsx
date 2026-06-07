'use client'

import { useState, useEffect, useCallback } from 'react'
import { MODULE_COLORS, MODULES } from '@/lib/modules'
import { DotLoader } from '@/components/ui/DotLoader'
import type { ContentItem } from '@/db/schema'

interface KILaborLightModalProps {
  allItems: ContentItem[]
  initialSelectedIds: string[]
  thema?: string
  onConfirm: (selectedIds: string[]) => void
  onClose: () => void
}

export function KILaborLightModal({
  allItems,
  initialSelectedIds,
  thema,
  onConfirm,
  onClose,
}: KILaborLightModalProps) {
  const availableModules = MODULES.filter((m) =>
    allItems.some((item) => item.modul === m.id),
  ).map((m) => m.id)

  const [activeModules, setActiveModules] = useState<string[]>(availableModules)
  const [localSelected, setLocalSelected] = useState<string[]>(initialSelectedIds)
  const [isLaabbiSelecting, setIsLaabbiSelecting] = useState(false)
  const [laabbiMessage, setLaabbiMessage] = useState<string | null>(null)

  const filteredItems = allItems
    .filter((item) => activeModules.includes(item.modul))
    .sort((a, b) => {
      if (b.sterne !== a.sterne) return b.sterne - a.sterne
      return a.quelle.localeCompare(b.quelle)
    })

  const toggleModule = (moduleId: string): void => {
    const moduleItemIds = allItems
      .filter((item) => item.modul === moduleId)
      .map((item) => item.id)

    if (activeModules.includes(moduleId)) {
      setActiveModules((prev) => prev.filter((m) => m !== moduleId))
      setLocalSelected((prev) => prev.filter((id) => !moduleItemIds.includes(id)))
    } else {
      setActiveModules((prev) => [...prev, moduleId])
      setLocalSelected((prev) => [...new Set([...prev, ...moduleItemIds])])
    }
    setLaabbiMessage(null)
  }

  const toggleLocalSelected = (id: string): void => {
    setLocalSelected((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    )
  }

  const runLaabbiSelect = async (): Promise<void> => {
    if (isLaabbiSelecting || !thema?.trim()) return
    setIsLaabbiSelecting(true)
    setLaabbiMessage(null)
    try {
      const itemList = allItems
        .map((item, i) => `${i + 1}. [${item.modul}] ${item.quelle.slice(0, 100)} (${item.sterne}★)`)
        .join('\n')
      const prompt = `Du bist ein Assistent für Fortbildungsplanung. Wähle aus der folgenden Quellenliste die am besten passenden Quellen für eine Fortbildung zum Thema "${thema}" aus.\n\nQuellen:\n${itemList}\n\nAntworte NUR mit einer kommaseparierten Liste der Nummern der passenden Quellen (z.B. "1, 3, 7, 12"). Keine Erklärungen, keine anderen Texte.`
      const res = await fetch('/api/labi/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: prompt, context: { context: 'general' } }),
      })
      if (!res.ok || !res.body) { setLaabbiMessage('Fehler bei der Anfrage.'); return }
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let acc = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        acc += decoder.decode(value, { stream: true })
      }
      const numbers = acc.match(/\d+/g)?.map(Number) ?? []
      const selectedIds = numbers
        .filter((n) => n >= 1 && n <= allItems.length)
        .map((n) => allItems[n - 1]!.id)
      if (selectedIds.length === 0) {
        setLaabbiMessage('LAbbI konnte keine passenden Quellen bestimmen.')
      } else {
        setLocalSelected(selectedIds)
        setActiveModules(availableModules)
        setLaabbiMessage(`LAbbI hat ${selectedIds.length} Quelle${selectedIds.length !== 1 ? 'n' : ''} vorgeschlagen — bitte prüfe die Auswahl.`)
      }
    } catch {
      setLaabbiMessage('Verbindungsfehler.')
    } finally {
      setIsLaabbiSelecting(false)
    }
  }

  const handleConfirm = (): void => {
    onConfirm(localSelected)
  }

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>): void => {
    if (e.target === e.currentTarget) onClose()
  }

  const handleKeyDown = useCallback(
    (e: KeyboardEvent): void => {
      if (e.key === 'Escape') onClose()
    },
    [onClose],
  )

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  return (
    <div
      onClick={handleBackdropClick}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(42,38,35,0.55)',
        backdropFilter: 'blur(2px)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
    >
      <div
        style={{
          background: '#fff',
          borderRadius: '16px',
          width: '100%',
          maxWidth: '680px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 24px 64px rgba(42,38,35,0.22)',
        }}
      >
        {/* Header */}
        <div
          style={{
            background: '#2A2623',
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '3px solid #FFFC00',
            flexShrink: 0,
          }}
        >
          <div>
            <p style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', margin: '0 0 2px' }}>
              KI-Labor Light
            </p>
            <p style={{ fontSize: '16px', fontWeight: 900, color: '#fff', margin: 0 }}>
              Quellen auswählen
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Modal schließen"
            style={{
              background: 'rgba(255,255,255,0.1)',
              border: 'none',
              borderRadius: '8px',
              padding: '8px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {/* Modul-Filter */}
        <div
          style={{
            padding: '14px 20px',
            borderBottom: '1px solid #E4E0E0',
            flexShrink: 0,
            background: '#F4F3F3',
          }}
        >
          <p style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: '#918C8C', margin: '0 0 10px' }}>
            Filter nach Modul
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {MODULES.map((m) => {
              const isActive = activeModules.includes(m.id)
              const hasItems = allItems.some((item) => item.modul === m.id)
              if (!hasItems) return null
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => toggleModule(m.id)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    fontSize: '11px',
                    fontWeight: 700,
                    padding: '4px 10px',
                    borderRadius: '20px',
                    cursor: 'pointer',
                    background: isActive ? `${MODULE_COLORS[m.id]}25` : '#fff',
                    border: `1.5px solid ${isActive ? MODULE_COLORS[m.id] : '#E4E0E0'}`,
                    color: isActive ? MODULE_COLORS[m.id] : '#918C8C',
                    transition: 'all .15s',
                  }}
                >
                  <span
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: '50%',
                      background: isActive ? MODULE_COLORS[m.id] : '#BBB6B5',
                      flexShrink: 0,
                      display: 'inline-block',
                    }}
                  />
                  {m.id}
                </button>
              )
            })}
          </div>
        </div>

        {/* LAbbI-Auswahl */}
        {thema?.trim() && (
          <div style={{ padding: '10px 20px', borderBottom: '1px solid #E4E0E0', flexShrink: 0, background: '#fff', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              type="button"
              onClick={() => { void runLaabbiSelect() }}
              disabled={isLaabbiSelecting}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '6px',
                fontSize: '12px', fontWeight: 700,
                background: isLaabbiSelecting ? '#F4F3F3' : '#2A2623',
                color: isLaabbiSelecting ? '#918C8C' : '#FFFC00',
                border: 'none', borderRadius: '8px', padding: '7px 14px',
                cursor: isLaabbiSelecting ? 'default' : 'pointer', flexShrink: 0,
              }}
            >
              {isLaabbiSelecting ? (
                <>
                  <DotLoader />
                  LAbbI wählt aus…
                </>
              ) : (
                <>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/>
                  </svg>
                  LAbbI auswählen lassen
                </>
              )}
            </button>
            {laabbiMessage ? (
              <p style={{ fontSize: '11px', color: '#47403C', margin: 0, lineHeight: 1.4 }}>
                {laabbiMessage}
              </p>
            ) : (
              <p style={{ fontSize: '11px', color: '#918C8C', margin: 0, lineHeight: 1.4 }}>
                LAbbI wählt passende Quellen für <strong style={{ color: '#47403C' }}>&bdquo;{thema}&ldquo;</strong> aus.
                <span style={{ marginLeft: '5px', fontSize: '10px', color: '#BBB6B5' }}>KI kann Fehler machen — bitte prüfen.</span>
              </p>
            )}
          </div>
        )}

        {/* Quellen-Liste */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px' }}>
          {filteredItems.length === 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '120px', flexDirection: 'column', gap: '8px' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#BBB6B5" strokeWidth="1.5" strokeLinecap="round">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <p style={{ fontSize: '13px', color: '#BBB6B5', margin: 0 }}>
                Keine Quellen für diese Modul-Auswahl
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              {filteredItems.map((item) => (
                <label
                  key={item.id}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                    padding: '8px 10px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    background: localSelected.includes(item.id) ? '#FFFC0015' : 'transparent',
                    border: `1px solid ${localSelected.includes(item.id) ? '#FFFC00' : 'transparent'}`,
                    transition: 'background .1s, border-color .1s',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={localSelected.includes(item.id)}
                    onChange={() => toggleLocalSelected(item.id)}
                    style={{ marginTop: '3px', flexShrink: 0, accentColor: '#2A2623' }}
                  />
                  <span
                    style={{
                      background: MODULE_COLORS[item.modul],
                      color: '#fff',
                      fontSize: '9px',
                      fontWeight: 800,
                      padding: '1px 6px',
                      borderRadius: '6px',
                      flexShrink: 0,
                      marginTop: '2px',
                    }}
                  >
                    {item.modul}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: '11px', color: '#2A2623', lineHeight: 1.4, margin: 0 }}>
                      {item.quelle.slice(0, 120)}{item.quelle.length > 120 ? '…' : ''}
                    </p>
                    <p style={{ fontSize: '10px', color: '#918C8C', margin: '2px 0 0' }}>
                      {'★'.repeat(item.sterne)} · {item.materialform}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '14px 20px',
            borderTop: '1px solid #E4E0E0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
            background: '#F4F3F3',
          }}
        >
          <p style={{ fontSize: '12px', color: '#6D6766', margin: 0 }}>
            {localSelected.length === 0
              ? 'Keine Quelle ausgewählt'
              : `${localSelected.length} Quelle${localSelected.length !== 1 ? 'n' : ''} ausgewählt`}
          </p>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                fontSize: '12px',
                fontWeight: 600,
                color: '#6D6766',
                background: '#fff',
                border: '1px solid #E4E0E0',
                borderRadius: '8px',
                padding: '7px 16px',
                cursor: 'pointer',
              }}
            >
              Abbrechen
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              style={{
                fontSize: '12px',
                fontWeight: 700,
                color: '#2A2623',
                background: '#FFFC00',
                border: '1px solid #FFFC00',
                borderRadius: '8px',
                padding: '7px 18px',
                cursor: 'pointer',
              }}
            >
              Übernehmen
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
