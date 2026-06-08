'use client'

import { useState, useActionState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import type { ContentItem } from '@/db/schema'
import type { ActionResult } from '@/components/admin/contentFormTypes'
import { EVIDENCE_SCALE } from '@/lib/evidenceScale'

export type ContentItemFormProps = {
  action: (prev: ActionResult<ContentItem> | null, formData: FormData) => Promise<ActionResult<ContentItem>>
  initialData?: ContentItem
}

const MODULS = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8'] as const
const KATEGORIEN = [
  { value: 'Handlungsrahmen', label: 'Handlungsrahmen' },
  { value: 'Evidenzbasiert', label: 'Evidenzbasiert' },
  { value: 'Qualitaetsgesichert', label: 'Qualitätsgesichert' },
  { value: 'Perspektivgebend', label: 'Perspektivgebend' },
  { value: 'Praxiserprobt', label: 'Praxiserprobt' },
] as const
const MATERIALFORMEN = ['PDF', 'Link', 'Video', 'Podcast'] as const

const FIELD = {
  padding: '9px 14px', borderRadius: '8px',
  border: '1px solid #E4E0E0', fontSize: '13px',
  color: '#2A2623', background: '#fff', outline: 'none',
  width: '100%', boxSizing: 'border-box' as const,
}

const LABEL = {
  fontSize: '12px', fontWeight: 600 as const,
  color: '#47403C', textTransform: 'uppercase' as const,
  letterSpacing: '.06em', marginBottom: '5px', display: 'block' as const,
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <span style={LABEL}>{label}</span>
      {children}
    </div>
  )
}

export function ContentItemForm({ action, initialData }: ContentItemFormProps) {
  const [quelleMode, setQuelleMode] = useState<'structured' | 'freetext'>(
    initialData ? 'freetext' : 'structured',
  )
  const [autor, setAutor] = useState('')
  const [jahr, setJahr] = useState('')
  const [titel, setTitel] = useState('')
  const [verlag, setVerlag] = useState('')
  const [sterne, setSterne] = useState(initialData?.sterne ?? 3)
  const [isRetracted, setIsRetracted] = useState(initialData?.isRetracted ?? false)

  const router = useRouter()
  const [state, formAction, isPending] = useActionState<ActionResult<ContentItem> | null, FormData>(
    action,
    null,
  )

  useEffect(() => {
    if (state && !state.error) {
      router.push('/admin/content')
    }
  }, [state, router])

  const verlagSuffix = verlag ? ` ${verlag}.` : ''
  const quelleAssembled = quelleMode === 'structured'
    ? `${autor || '[Autor]'} (${jahr || 'o.J.'}). ${titel || '[Titel]'}.${verlagSuffix}`
    : ''

  const apaPreviewVisible = quelleMode === 'structured' && (autor.trim() !== '' || titel.trim() !== '')

  return (
    <form action={formAction} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {state?.error && (
        <div style={{
          padding: '10px 14px', borderRadius: '8px',
          background: 'rgba(253,77,77,0.08)', border: '1px solid rgba(253,77,77,0.25)',
          color: '#c0392b', fontSize: '13px',
        }}>
          {state.error.message}
        </div>
      )}

      {/* Quelle */}
      <div>
        <span style={LABEL}>Quelle (APA 7)</span>
        <div style={{ display: 'flex', marginBottom: '10px', borderRadius: '8px', overflow: 'hidden', border: '1px solid #E4E0E0' }}>
          {(['structured', 'freetext'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setQuelleMode(m)}
              style={{
                flex: 1, padding: '7px', fontSize: '12px', fontWeight: 600,
                border: 'none', cursor: 'pointer', transition: 'all 0.15s',
                background: quelleMode === m ? '#2A2623' : '#F4F3F3',
                color: quelleMode === m ? '#FFFC00' : '#6D6766',
              }}
            >
              {m === 'structured' ? 'Strukturiert (APA 7)' : 'Freitext'}
            </button>
          ))}
        </div>

        {quelleMode === 'structured' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 80px', gap: '10px' }}>
              <div>
                <span style={{ ...LABEL, marginBottom: '4px' }}>Autor(en)</span>
                <input
                  type="text"
                  value={autor}
                  onChange={(e) => setAutor(e.target.value)}
                  placeholder="Müller, M., & Schmidt, J."
                  style={FIELD}
                />
              </div>
              <div>
                <span style={{ ...LABEL, marginBottom: '4px' }}>Jahr</span>
                <input
                  type="text"
                  value={jahr}
                  onChange={(e) => setJahr(e.target.value)}
                  placeholder="2024"
                  maxLength={4}
                  style={FIELD}
                />
              </div>
            </div>
            <div>
              <span style={{ ...LABEL, marginBottom: '4px' }}>Titel</span>
              <input
                type="text"
                value={titel}
                onChange={(e) => setTitel(e.target.value)}
                placeholder="Titel des Werks"
                style={FIELD}
              />
            </div>
            <div>
              <span style={{ ...LABEL, marginBottom: '4px' }}>Verlag / Zeitschrift</span>
              <input
                type="text"
                value={verlag}
                onChange={(e) => setVerlag(e.target.value)}
                placeholder="Springer"
                style={FIELD}
              />
            </div>
            {apaPreviewVisible && (
              <div style={{
                padding: '10px 14px', borderRadius: '8px',
                background: 'rgba(42,38,35,0.04)', border: '1px solid #E4E0E0',
                fontSize: '12px', color: '#47403C', fontStyle: 'italic',
              }}>
                Vorschau: {quelleAssembled}
              </div>
            )}
            <input type="hidden" name="quelle" value={quelleAssembled} />
          </div>
        ) : (
          <textarea
            name="quelle"
            required
            rows={3}
            defaultValue={initialData?.quelle}
            placeholder="Vollständige APA-7-Zitation oder Quellenangabe …"
            style={{ ...FIELD, resize: 'vertical' }}
          />
        )}
      </div>

      {/* URL */}
      <Field label="URL">
        <input
          type="url"
          name="url"
          required
          defaultValue={initialData?.url}
          placeholder="https://example.com/quelle"
          style={FIELD}
        />
      </Field>

      {/* Modul + Kategorie */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <Field label="Modul">
          <select name="modul" required defaultValue={initialData?.modul ?? ''} style={{ ...FIELD, cursor: 'pointer' }}>
            <option value="" disabled>Modul wählen …</option>
            {MODULS.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </Field>
        <Field label="Kategorie">
          <select name="kategorie" required defaultValue={initialData?.kategorie ?? ''} style={{ ...FIELD, cursor: 'pointer' }}>
            <option value="" disabled>Kategorie wählen …</option>
            {KATEGORIEN.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}
          </select>
        </Field>
      </div>

      {/* Materialform + Sterne */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <Field label="Materialform">
          <select name="materialform" required defaultValue={initialData?.materialform ?? ''} style={{ ...FIELD, cursor: 'pointer' }}>
            <option value="" disabled>Typ wählen …</option>
            {MATERIALFORMEN.map((f) => <option key={f} value={f}>{f}</option>)}
          </select>
        </Field>
        <div>
          <span style={LABEL}>Bewertung (Evidenzstufe)</span>
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center', height: '36px' }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setSterne(n)}
                title={`${n} Stern${n > 1 ? 'e' : ''}: ${EVIDENCE_SCALE[n as keyof typeof EVIDENCE_SCALE].label} — ${EVIDENCE_SCALE[n as keyof typeof EVIDENCE_SCALE].description}`}
                style={{
                  fontSize: '22px', background: 'none', border: 'none',
                  cursor: 'pointer', padding: '0', lineHeight: 1,
                  color: n <= sterne ? '#FFBB00' : '#BBB6B5',
                }}
              >
                ★
              </button>
            ))}
            <input type="hidden" name="sterne" value={sterne} />
          </div>
          <div style={{ fontSize: '11px', color: '#918C8C', marginTop: '4px' }}>
            {EVIDENCE_SCALE[sterne as keyof typeof EVIDENCE_SCALE].label}: {EVIDENCE_SCALE[sterne as keyof typeof EVIDENCE_SCALE].description}
          </div>
        </div>
      </div>

      {/* Zusammenfassung */}
      <Field label="Zusammenfassung (optional)">
        <textarea
          name="zusammenfassung"
          rows={4}
          defaultValue={initialData?.zusammenfassung ?? ''}
          placeholder="Kurze inhaltliche Beschreibung des Materials …"
          style={{ ...FIELD, resize: 'vertical' }}
        />
      </Field>

      {/* Retracted */}
      <div style={{ padding: '14px', borderRadius: '8px', border: `1px solid ${isRetracted ? '#FD4D4D' : '#E4E0E0'}`, background: isRetracted ? 'rgba(253,77,77,0.04)' : '#fff' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
          <input
            type="checkbox"
            name="isRetracted"
            checked={isRetracted}
            onChange={(e) => setIsRetracted(e.target.checked)}
            style={{ width: 16, height: 16, accentColor: '#FD4D4D', cursor: 'pointer' }}
          />
          <span style={{ fontSize: '13px', fontWeight: 600, color: isRetracted ? '#FD4D4D' : '#47403C' }}>
            Zurückgezogen / Retracted Paper
          </span>
        </label>
        {isRetracted && (
          <div style={{ marginTop: '10px' }}>
            <span style={{ ...LABEL, color: '#FD4D4D', marginBottom: '6px' }}>Grund (optional)</span>
            <input
              type="text"
              name="retractedReason"
              defaultValue={initialData?.retractedReason ?? ''}
              placeholder="z. B. Datenfälschung, Methodenfehler, ersetzt durch neuere Studie …"
              style={{ ...FIELD, borderColor: '#FD4D4D' }}
            />
          </div>
        )}
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: '10px', paddingTop: '4px' }}>
        <button
          type="submit"
          disabled={isPending}
          style={{
            padding: '10px 24px', borderRadius: '8px',
            background: isPending ? '#918C8C' : '#2A2623',
            color: '#FFFC00', fontWeight: 700, fontSize: '14px',
            border: 'none', cursor: isPending ? 'not-allowed' : 'pointer',
          }}
        >
          {isPending ? 'Speichern …' : 'Speichern'}
        </button>
        <a
          href="/admin/content"
          style={{
            padding: '10px 18px', borderRadius: '8px',
            border: '1px solid #E4E0E0', background: '#F4F3F3',
            color: '#6D6766', fontSize: '13px', textDecoration: 'none', fontWeight: 500,
            display: 'inline-block',
          }}
        >
          Abbrechen
        </a>
      </div>
    </form>
  )
}
