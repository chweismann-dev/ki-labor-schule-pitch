import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'
import type { ContentItem } from '@/db/schema'

const styles = StyleSheet.create({
  page: { padding: 48, fontFamily: 'Helvetica', fontSize: 10 },
  header: { backgroundColor: '#2A2623', padding: 20, marginBottom: 24, borderRadius: 4 },
  headerTitle: { fontSize: 22, fontFamily: 'Helvetica-Bold', color: '#FFFC00', marginBottom: 4 },
  headerSub: { fontSize: 11, color: 'rgba(255,255,255,0.7)' },
  section: { marginBottom: 16 },
  sectionTitle: {
    fontSize: 12, fontFamily: 'Helvetica-Bold', color: '#2A2623', marginBottom: 6,
    borderBottomWidth: 1, borderBottomColor: '#FFFC00', paddingBottom: 3,
  },
  item: { marginBottom: 8, paddingLeft: 10, borderLeftWidth: 2, borderLeftColor: '#E4E0E0' },
  itemTitle: { fontSize: 9, fontFamily: 'Helvetica-Bold', color: '#2A2623', marginBottom: 2 },
  itemText: { fontSize: 8, color: '#6D6766', lineHeight: 1.4 },
  footer: {
    position: 'absolute', bottom: 20, left: 48, right: 48,
    fontSize: 8, color: '#918C8C', textAlign: 'center',
  },
})

interface Props {
  items: ContentItem[]
  thema: string
  summary?: string
}

export function OnePagerDoc({ items, thema, summary }: Props) {
  const byModule = items.reduce<Record<string, ContentItem[]>>((acc, item) => {
    acc[item.modul] = [...(acc[item.modul] ?? []), item]
    return acc
  }, {})

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>OnePager: {thema.slice(0, 60)}</Text>
          <Text style={styles.headerSub}>
            {items.length} Quellen · KI-Labor Schule · {new Date().getFullYear()}
          </Text>
        </View>

        {summary ? (
          <View style={{ marginBottom: 16, padding: '10 12', backgroundColor: '#F4F3F3', borderLeftWidth: 3, borderLeftColor: '#FFFC00', borderRadius: 2 }}>
            <Text style={{ fontSize: 9, color: '#47403C', lineHeight: 1.65 }}>{summary}</Text>
          </View>
        ) : null}

        {Object.entries(byModule).map(([moduleId, moduleItems]) => (
          <View key={moduleId} style={styles.section}>
            <Text style={styles.sectionTitle}>
              {moduleId} — {moduleItems.length} Quellen
            </Text>
            {moduleItems.slice(0, 3).map((item) => (
              <View key={item.id} style={styles.item}>
                <Text style={styles.itemTitle}>{item.quelle.slice(0, 100)}</Text>
                <Text style={styles.itemText}>{(item.zusammenfassung ?? '').slice(0, 200)}</Text>
              </View>
            ))}
          </View>
        ))}

        <Text style={styles.footer}>
          Generiert mit KI-Labor Schule · Alle Angaben ohne Gewähr
        </Text>
      </Page>
    </Document>
  )
}
