import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'
import type { ContentItem } from '@/db/schema'

const styles = StyleSheet.create({
  page: { padding: 40, fontFamily: 'Helvetica', fontSize: 10 },
  title: { fontSize: 18, fontFamily: 'Helvetica-Bold', marginBottom: 4 },
  subtitle: { fontSize: 11, color: '#6D6766', marginBottom: 20 },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E4E0E0',
    paddingVertical: 8,
    gap: 8,
  },
  header: { backgroundColor: '#F4F3F3', fontFamily: 'Helvetica-Bold' },
  col1: { width: '35%' },
  col2: { width: '8%' },
  col3: { width: '12%' },
  col4: { width: '8%' },
  col5: { width: '37%' },
  cell: { fontSize: 9, color: '#47403C' },
  headerCell: { fontSize: 9, color: '#2A2623', fontFamily: 'Helvetica-Bold' },
})

const einleitungStyle = StyleSheet.create({
  block: { marginBottom: 16, padding: '8 10', backgroundColor: '#F4F3F3', borderLeftWidth: 3, borderLeftColor: '#FFFC00', borderRadius: 2 },
  text: { fontSize: 9, color: '#47403C', lineHeight: 1.6 },
})

interface Props {
  items: ContentItem[]
  thema: string
  einleitung?: string
}

export function LiteraturuebersichtDoc({ items, thema, einleitung }: Props) {
  return (
    <Document>
      <Page size="A4" orientation="landscape" style={styles.page}>
        <Text style={styles.title}>Literaturübersicht</Text>
        <Text style={styles.subtitle}>
          Thema: {thema} · {items.length} Quellen · KI-Labor Schule
        </Text>
        {einleitung ? (
          <View style={einleitungStyle.block}>
            <Text style={einleitungStyle.text}>{einleitung}</Text>
          </View>
        ) : null}

        <View style={[styles.row, styles.header]}>
          <View style={styles.col1}><Text style={styles.headerCell}>Quelle (APA 7)</Text></View>
          <View style={styles.col2}><Text style={styles.headerCell}>Modul</Text></View>
          <View style={styles.col3}><Text style={styles.headerCell}>Typ</Text></View>
          <View style={styles.col4}><Text style={styles.headerCell}>Güte</Text></View>
          <View style={styles.col5}><Text style={styles.headerCell}>Zusammenfassung</Text></View>
        </View>

        {items.map((item) => (
          <View key={item.id} style={styles.row} wrap={false}>
            <View style={styles.col1}><Text style={styles.cell}>{item.quelle.slice(0, 120)}</Text></View>
            <View style={styles.col2}><Text style={styles.cell}>{item.modul}</Text></View>
            <View style={styles.col3}><Text style={styles.cell}>{item.materialform}</Text></View>
            <View style={styles.col4}><Text style={styles.cell}>{'★'.repeat(item.sterne)}</Text></View>
            <View style={styles.col5}><Text style={styles.cell}>{(item.zusammenfassung ?? '').slice(0, 200)}</Text></View>
          </View>
        ))}
      </Page>
    </Document>
  )
}
