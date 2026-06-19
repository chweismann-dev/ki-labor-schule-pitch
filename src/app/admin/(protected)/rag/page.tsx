import { db } from '@/db/index'
import { ragDocuments } from '@/db/schema'
import { RagDocClient } from '@/components/admin/RagDocClient'
import { RAG_SCOPE_OPTIONS } from '@/lib/ragScopes'
import { desc } from 'drizzle-orm'

export const metadata = { title: 'RAG-Dokumente · Admin | KI-Labor Schule' }

export default async function RagPage() {
  const docs = await db
    .select()
    .from(ragDocuments)
    .orderBy(desc(ragDocuments.createdAt))

  const activeDocs = docs.filter((d) => d.active).length

  return (
    <div style={{ maxWidth: '900px' }}>
      <div style={{ marginBottom: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
          <h1 style={{ fontSize: '22px', fontWeight: 800, color: '#2A2623', margin: 0 }}>RAG-Dokumente</h1>
          {activeDocs > 0 && (
            <span style={{ fontSize: '11px', background: '#dcfce7', color: '#16a34a', fontWeight: 700, padding: '3px 10px', borderRadius: '12px', border: '1px solid #86efac' }}>
              {activeDocs} aktiv
            </span>
          )}
        </div>
        <p style={{ fontSize: '13px', color: '#6D6766', margin: 0, lineHeight: 1.6, marginBottom: '12px' }}>
          Referenzdokumente werden dem LAbbI-System-Prompt für die gewählten Kontexte angehängt.
          So kann LAbbI auf spezifische Inhalte (z.B. Curricula, Strategiepapiere, Richtlinien) verweisen.
        </p>

        {/* Scope explanation */}
        <div style={{ background: '#F4F3F3', borderRadius: '10px', padding: '12px 16px' }}>
          <p style={{ fontSize: '11px', fontWeight: 700, color: '#2A2623', margin: '0 0 6px' }}>Verfügbare Kontexte</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {RAG_SCOPE_OPTIONS.map((opt) => (
              <span key={opt.value} style={{ fontSize: '10px', background: '#fff', border: '1px solid #E4E0E0', borderRadius: '6px', padding: '3px 8px', color: '#47403C' }}>
                <span style={{ fontFamily: 'monospace', color: '#6D6766', marginRight: '4px' }}>{opt.value}</span>
                {opt.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      <RagDocClient initialDocs={docs} />
    </div>
  )
}
