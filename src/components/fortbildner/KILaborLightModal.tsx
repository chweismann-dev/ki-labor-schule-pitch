'use client'

import { useState, useEffect, useCallback } from 'react'
import { MODULE_COLORS, MODULES } from '@/lib/modules'
import { DotLoader } from '@/components/ui/DotLoader'
import { selectItemsByThema } from '@/actions/content'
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
  )

  const [localSelected, setLocalSelected] = useState<string[]>(initialSelectedIds)
  const [isLaabbiSelecting, setIsLaabbiSelecting] = useState(false)
  const [laabbiMessage, setLaabbiMessage] = useState<string | null>(null)
  const [laabbiIsError, setLaabbiIsError] = useState(false)
  const [hoveredModule, setHoveredModule] = useState<string | null>(null)

  const sortedItems = [...allItems].sort((a, b) => {
    const modCmp = a.modul.localeCompare(b.modul)
    if (modCmp !== 0) return modCmp
    if (b.sterne !== a.sterne) return b.sterne - a.sterne
    return a.quelle.localeCompare(b.quelle)
  })

  const isModuleFullySelected = (moduleId: string): boolean => {
    const ids = allItems.filter((i) => i.modul === moduleId).map((i) => i.id)
    return ids.length > 0 && ids.every((id) => localSelected.includes(id))
  }

  const isModulePartiallySelected = (moduleId: string): boolean => {
    const ids = allItems.filter((i) => i.modul === moduleId).map((i) => i.id)
    return ids.some((id) => localSelected.includes(id)) && !ids.every((id) => localSelected.includes(id))
  }

  const toggleModule = (moduleId: string): void => {
    const moduleItemIds = allItems.filter((i) => i.modul === moduleId).map((i) => i.id)
    if (isModuleFullySelected(moduleId)) {
      setLocalSelected((prev) => prev.filter((id) => !moduleItemIds.includes(id)))
    } else {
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
      const result = await selectItemsByThema(
        thema,
        allItems.map((item) => ({ id: item.id, modul: item.modul, quelle: item.quelle })),
      )
      if (result.error) {
        setLaabbiIsError(true)
        setLaabbiMessage(result.error.message)
      } else {
        setLaabbiIsError(false)
        setLocalSelected(result.data)
        setLaabbiMessage(`LAbbI hat ${result.data.length} Quelle${result.data.length !== 1 ? 'n' : ''} vorgeschlagen — bitte prüfe die Auswahl.`)
      }
    } catch {
      setLaabbiIsError(true)
      setLaabbiMessage('Verbindungsfehler.')
    } finally {
      setIsLaabbiSelecting(false)
    }
  }

  const handleConfirm = (): void => { onConfirm(localSelected) }

  const quelleOrQuellen = localSelected.length !== 1 ? 'Quellen' : 'Quelle'
  const selectedCountLabel = localSelected.length === 0
    ? 'Keine Quelle ausgewählt'
    : `${localSelected.length} ${quelleOrQuellen} ausgewählt`

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>): void => {
    if (e.target === e.currentTarget) onClose()
  }

  const handleKeyDown = useCallback(
    (e: KeyboardEvent): void => { if (e.key === 'Escape') onClose() },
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
        position: 'fixed', inset: 0, background: 'rgba(42,38,35,0.55)',
        backdropFilter: 'blur(2px)', zIndex: 1000,
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px',
      }}
    >
      <div style={{
        background: '#fff', borderRadius: '16px', width: '100%', maxWidth: '680px',
        maxHeight: '90vh', display: 'flex', flexDirection: 'column', overflow: 'hidden',
        boxShadow: '0 24px 64px rgba(42,38,35,0.22)',
      }}>

        {/* Header */}
        <div style={{
          background: '#2A2623', padding: '16px 20px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          borderBottom: '3px solid #FFFC00', flexShrink: 0,
        }}>
          <div>
            <p style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', margin: '0 0 2px' }}>
              KI-Labor Light
            </p>
            <p style={{ fontSize: '16px', fontWeight: 900, color: '#fff', margin: 0 }}>
              Quellen auswählen
            </p>
          </div>
          <button
            type="button" onClick={onClose} aria-label="Modal schließen"
            style={{ background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '8px', padding: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {/* Modul-Chips */}
        <div style={{ padding: '12px 20px', borderBottom: '1px solid #E4E0E0', flexShrink: 0, background: '#F4F3F3' }}>
          <p style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: '#918C8C', margin: '0 0 8px' }}>
            Alle auswählen nach Modul
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {availableModules.map((m) => {
              const full = isModuleFullySelected(m.id)
              const partial = isModulePartiallySelected(m.id)
              const color = MODULE_COLORS[m.id] ?? '#47403C'

              let chipBg: string
              if (full) chipBg = `${color}25`
              else if (partial) chipBg = `${color}12`
              else chipBg = '#fff'

              let borderColor: string
              if (full) borderColor = color
              else if (partial) borderColor = `${color}80`
              else borderColor = '#E4E0E0'

              const chipColor = full || partial ? color : '#918C8C'

              let dotBg: string
              if (full) dotBg = color
              else if (partial) dotBg = `${color}80`
              else dotBg = '#BBB6B5'

              return (
                <div key={m.id} style={{ position: 'relative' }}>
                  <button
                    type="button"
                    onClick={() => toggleModule(m.id)}
                    onMouseEnter={() => setHoveredModule(m.id)}
                    onMouseLeave={() => setHoveredModule(null)}
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: '5px',
                      fontSize: '11px', fontWeight: 700, padding: '4px 10px',
                      borderRadius: '20px', cursor: 'pointer',
                      background: chipBg,
                      border: `1.5px solid ${borderColor}`,
                      color: chipColor,
                      transition: 'all .15s',
                    }}
                  >
                    <span style={{
                      width: 7, height: 7, borderRadius: '50%',
                      background: dotBg,
                      flexShrink: 0, display: 'inline-block',
                    }} />
                    {m.id}
                  </button>
                  {hoveredModule === m.id && (
                    <div style={{
                      position: 'absolute', top: '100%', left: '50%',
                      transform: 'translateX(-50%)', marginTop: '4px',
                      background: '#2A2623', color: '#fff',
                      fontSize: '10px', fontWeight: 600, whiteSpace: 'nowrap',
                      padding: '3px 8px', borderRadius: '6px',
                      pointerEvents: 'none', zIndex: 10,
                    }}>
                      {m.name}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* LAbbI-Auswahl */}
        {thema?.trim() && (
          <div style={{ padding: '10px 20px', borderBottom: '1px solid #E4E0E0', flexShrink: 0, background: '#fff', display: 'flex', alignItems: 'flex-start', gap: '10px', flexWrap: 'wrap' }}>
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
                <><DotLoader />LAbbI wählt aus…</>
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
              <p style={{ fontSize: '11px', color: laabbiIsError ? '#b45309' : '#16a34a', margin: 0, lineHeight: 1.4 }}>{laabbiMessage}</p>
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
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            {sortedItems.map((item) => (
              <label
                key={item.id}
                style={{
                  display: 'flex', alignItems: 'flex-start', gap: '10px',
                  padding: '8px 10px', borderRadius: '8px', cursor: 'pointer',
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
                <span style={{
                  background: MODULE_COLORS[item.modul],
                  color: '#fff', fontSize: '9px', fontWeight: 800,
                  padding: '1px 6px', borderRadius: '6px',
                  flexShrink: 0, marginTop: '2px',
                }}>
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
        </div>

        {/* Footer */}
        <div style={{
          padding: '14px 20px', borderTop: '1px solid #E4E0E0',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          flexWrap: 'wrap', gap: '10px',
          flexShrink: 0, background: '#F4F3F3',
        }}>
          <p style={{ fontSize: '12px', color: '#6D6766', margin: 0 }}>
            {selectedCountLabel}
          </p>
          <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
            <button
              type="button" onClick={onClose}
              style={{ fontSize: '12px', fontWeight: 600, color: '#6D6766', background: '#fff', border: '1px solid #E4E0E0', borderRadius: '8px', padding: '7px 16px', cursor: 'pointer' }}
            >
              Abbrechen
            </button>
            <button
              type="button" onClick={handleConfirm}
              style={{ fontSize: '12px', fontWeight: 700, color: '#2A2623', background: '#FFFC00', border: '1px solid #FFFC00', borderRadius: '8px', padding: '7px 18px', cursor: 'pointer' }}
            >
              Übernehmen
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
