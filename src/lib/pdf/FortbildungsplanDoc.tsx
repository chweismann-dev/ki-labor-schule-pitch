import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'
import type { ContentItem } from '@/db/schema'

const MODULE_LABEL: Record<string, string> = {
  M1: 'M1 – Grundlagen KI',
  M2: 'M2 – KI & Recht',
  M3: 'M3 – KI im Unterricht',
  M4: 'M4 – KI & Sprache',
  M5: 'M5 – Naturwissenschaften',
  M6: 'M6 – KI & Kreativität',
  M7: 'M7 – KI & Gesellschaft',
  M8: 'M8 – KI-Forschung',
}

const styles = StyleSheet.create({
  page: { padding: 44, fontFamily: 'Helvetica', fontSize: 10, backgroundColor: '#fff' },
  accent: { width: '100%', height: 4, backgroundColor: '#FFFC00', marginBottom: 20 },
  header: { marginBottom: 24 },
  title: { fontSize: 22, fontFamily: 'Helvetica-Bold', color: '#2A2623', marginBottom: 4 },
  subtitle: { fontSize: 11, color: '#6D6766', marginBottom: 6 },
  meta: { fontSize: 9, color: '#918C8C' },
  sectionTitle: { fontSize: 13, fontFamily: 'Helvetica-Bold', color: '#2A2623', marginBottom: 8, marginTop: 16, borderBottomWidth: 1, borderBottomColor: '#E4E0E0', paddingBottom: 4 },
  moduleBlock: { marginBottom: 12 },
  moduleLabel: { fontSize: 10, fontFamily: 'Helvetica-Bold', color: '#fff', backgroundColor: '#2A2623', padding: '3 8', borderRadius: 4, marginBottom: 4, alignSelf: 'flex-start' },
  itemRow: { flexDirection: 'row', gap: 8, marginBottom: 5, paddingLeft: 8 },
  bullet: { fontSize: 9, color: '#FFFC00', fontFamily: 'Helvetica-Bold', width: 10 },
  itemText: { fontSize: 9, color: '#47403C', flex: 1, lineHeight: 1.5 },
  disclaimer: { marginTop: 24, fontSize: 8, color: '#BBB6B5', borderTopWidth: 1, borderTopColor: '#E4E0E0', paddingTop: 8 },
  statRow: { flexDirection: 'row', gap: 20, marginBottom: 16 },
  statBox: { borderWidth: 1, borderColor: '#E4E0E0', borderRadius: 6, padding: '8 12', flex: 1 },
  statNum: { fontSize: 18, fontFamily: 'Helvetica-Bold', color: '#2A2623' },
  statLbl: { fontSize: 8, color: '#918C8C' },
})

function formatDate(): string {
  return new Date().toLocaleDateString('de-DE', { day: '2-digit', month: 'long', year: 'numeric' })
}

interface Props {
  items: ContentItem[]
  thema: string
  planText?: string
}

export function FortbildungsplanDoc({ items, thema, planText }: Props) {
  const moduleGroups = items.reduce<Record<string, ContentItem[]>>((acc, item) => {
    if (!acc[item.modul]) acc[item.modul] = []
    acc[item.modul]!.push(item)
    return acc
  }, {})

  const moduleIds = Object.keys(moduleGroups).sort()
  const materialCount = { PDF: 0, Link: 0, Video: 0, Podcast: 0 }
  items.forEach((i) => { materialCount[i.materialform] = (materialCount[i.materialform] ?? 0) + 1 })

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.accent} />

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Fortbildungsplan</Text>
          <Text style={styles.subtitle}>
            {thema || 'KI in der Bildung'} · {items.length} Quellen aus {moduleIds.length} Modulen
          </Text>
          <Text style={styles.meta}>KI-Labor Schule · Erstellt am {formatDate()}</Text>
        </View>

        {/* Stats */}
        <View style={styles.statRow}>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{items.length}</Text>
            <Text style={styles.statLbl}>Quellen gesamt</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{moduleIds.length}</Text>
            <Text style={styles.statLbl}>Module abgedeckt</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{Math.round(items.reduce((s, i) => s + i.sterne, 0) / items.length * 10) / 10}</Text>
            <Text style={styles.statLbl}>Ø Bewertung</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{materialCount.PDF + materialCount.Link}</Text>
            <Text style={styles.statLbl}>Dokumente & Links</Text>
          </View>
        </View>

        {planText ? (
          <View style={{ marginBottom: 16 }}>
            <Text style={[styles.sectionTitle, { marginTop: 0 }]}>Fortbildungsinhalt</Text>
            <Text style={{ fontSize: 9, color: '#47403C', lineHeight: 1.7 }}>{planText}</Text>
          </View>
        ) : null}

        <Text style={styles.sectionTitle}>Quellen nach Modul</Text>

        {moduleIds.map((mod) => (
          <View key={mod} style={styles.moduleBlock} wrap={false}>
            <Text style={[styles.moduleLabel, { backgroundColor: '#2A2623' }]}>
              {MODULE_LABEL[mod] ?? mod}
            </Text>
            {moduleGroups[mod]!.map((item) => (
              <View key={item.id} style={styles.itemRow}>
                <Text style={styles.bullet}>›</Text>
                <Text style={styles.itemText}>
                  {item.quelle.slice(0, 130)}
                  {item.quelle.length > 130 ? '…' : ''}{'\n'}
                  <Text style={{ fontSize: 8, color: '#918C8C' }}>
                    {item.materialform} · {'★'.repeat(item.sterne)} · {item.kategorie}
                  </Text>
                </Text>
              </View>
            ))}
          </View>
        ))}

        <Text style={styles.disclaimer}>
          KI-Labor Schule · Erstellt mit LAbbI (KI-generierte Unterstützung) · Inhalte sind kuratiert, nicht KI-generiert. · Alle Zitationen bitte im Original prüfen.
        </Text>
      </Page>
    </Document>
  )
}
