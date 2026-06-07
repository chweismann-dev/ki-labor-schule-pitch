import { db } from '@/db/index'
import { promptOverrides } from '@/db/schema'
import { buildSystemPrompt, buildDailyBriefingPrompt, BASE_SYSTEM_PROMPT } from '@/agents/labi'
import { DOC_PROMPT_TEMPLATES, DEFAULT_ANALYZE_PROMPT } from '@/lib/promptStore'
import { PromptEditorClient } from '@/components/admin/PromptEditorClient'
import type { PromptEntry } from '@/components/admin/PromptEditorClient'

export const metadata = { title: 'Prompts · Admin | KI-Labor Schule' }

const EXAMPLE_SOURCE_LIST = '1. [M1] Mustermann, M. (2024). KI im Unterricht. – Einführung in grundlegende Konzepte\n2. [M3] Beispiel, B. (2023). Kompetenzrahmen für Lehrkräfte. – Überblick über DACH-Ansätze'

function buildCatalog(): Omit<PromptEntry, 'override'>[] {
  return [
    // ── LAbbI Seitenassistenz ────────────────────────────────────────────────
    {
      key: 'labi.general',
      label: 'Allgemein (Startseite & Navigation)',
      description: 'Gilt wenn Nutzer allgemein auf der Startseite oder über den FAB mit LAbbI chattet.',
      group: 'LAbbI — Seitenassistenz',
      endpoint: '/api/labi/chat (context: general)',
      variables: [],
      defaultText: buildSystemPrompt({ context: 'general' }),
    },
    {
      key: 'labi.module',
      label: 'Modul-Kontext (M1–M8)',
      description: 'Gilt wenn Nutzer eine Modul-Kachel öffnet und mit LAbbI chattet. {moduleId} wird zur Laufzeit durch das aktuelle Modul (z.B. M3) ersetzt.',
      group: 'LAbbI — Seitenassistenz',
      endpoint: '/api/labi/chat (context: module)',
      variables: ['{moduleId}'],
      defaultText: buildSystemPrompt({ context: 'module', moduleId: '{moduleId}' }),
    },
    {
      key: 'labi.chat',
      label: 'Wissenschaftlicher Chat',
      description: 'Gilt für die wissenschaftliche Diskussion in der Wissensdatenbank (Chat-Button bei Quellen).',
      group: 'LAbbI — Seitenassistenz',
      endpoint: '/api/labi/chat (context: chat)',
      variables: [],
      defaultText: buildSystemPrompt({ context: 'chat' }),
    },
    // ── KI-Labor ─────────────────────────────────────────────────────────────
    {
      key: 'labi.research',
      label: 'Recherche-Kontext (KI-Labor Schritt 2)',
      description: 'Gilt während der Quellenrecherche im KI-Labor. {thema} und {moduleIds} werden zur Laufzeit befüllt.',
      group: 'KI-Labor',
      endpoint: '/api/labi/chat (context: research)',
      variables: ['{thema}', '{moduleIds}'],
      defaultText: buildSystemPrompt({ context: 'research', thema: '{thema}', moduleIds: ['{moduleIds}'] }),
    },
    {
      key: 'labi.doc.Literaturuebersicht',
      label: 'Dokument-Kontext: Literaturübersicht',
      description: 'LAbbI-Verhalten beim Erstellen und Bearbeiten einer Literaturübersicht. {thema} wird zur Laufzeit befüllt.',
      group: 'KI-Labor',
      endpoint: '/api/labi/chat (context: doc, typ: Literaturuebersicht)',
      variables: ['{thema}'],
      defaultText: buildSystemPrompt({ context: 'doc', typ: 'Literaturuebersicht', thema: '{thema}' }),
    },
    {
      key: 'labi.doc.OnePager',
      label: 'Dokument-Kontext: OnePager',
      description: 'LAbbI-Verhalten beim Erstellen und Bearbeiten eines OnePagers.',
      group: 'KI-Labor',
      endpoint: '/api/labi/chat (context: doc, typ: OnePager)',
      variables: ['{thema}'],
      defaultText: buildSystemPrompt({ context: 'doc', typ: 'OnePager', thema: '{thema}' }),
    },
    {
      key: 'labi.doc.Fortbildungsplan',
      label: 'Dokument-Kontext: Fortbildungsplan',
      description: 'LAbbI-Verhalten beim Erstellen und Bearbeiten eines Fortbildungsplans.',
      group: 'KI-Labor',
      endpoint: '/api/labi/chat (context: doc, typ: Fortbildungsplan)',
      variables: ['{thema}'],
      defaultText: buildSystemPrompt({ context: 'doc', typ: 'Fortbildungsplan', thema: '{thema}' }),
    },
    // ── Dokument-Anforderungen ────────────────────────────────────────────────
    {
      key: 'docPrompt.Literaturuebersicht',
      label: 'Anforderungstext: Literaturübersicht',
      description: 'Der Auftrag, den LAbbI beim ersten Generierungsschritt erhält. Variablen werden zur Laufzeit ersetzt.',
      group: 'Dokument-Anforderungen',
      endpoint: '/api/labi/chat (context: doc-init, typ: Literaturuebersicht)',
      variables: ['{thema}', '{quellenList}', '{quellenzahl}'],
      defaultText: DOC_PROMPT_TEMPLATES.Literaturuebersicht,
    },
    {
      key: 'docPrompt.OnePager',
      label: 'Anforderungstext: OnePager',
      description: 'Der Auftrag für die OnePager-Generierung. Variablen werden zur Laufzeit ersetzt.',
      group: 'Dokument-Anforderungen',
      endpoint: '/api/labi/chat (context: doc-init, typ: OnePager)',
      variables: ['{thema}', '{quellenList}', '{quellenzahl}'],
      defaultText: DOC_PROMPT_TEMPLATES.OnePager,
    },
    {
      key: 'docPrompt.Fortbildungsplan',
      label: 'Anforderungstext: Fortbildungsplan',
      description: 'Der Auftrag für die Fortbildungsplan-Generierung. Zusätzlich: {moduleCount}.',
      group: 'Dokument-Anforderungen',
      endpoint: '/api/labi/chat (context: doc-init, typ: Fortbildungsplan)',
      variables: ['{thema}', '{quellenList}', '{quellenzahl}', '{moduleCount}'],
      defaultText: DOC_PROMPT_TEMPLATES.Fortbildungsplan,
    },
    // ── Wissensdatenbank ──────────────────────────────────────────────────────
    {
      key: 'labi.source',
      label: 'Quellenspezifischer Chat',
      description: 'Basis-Persönlichkeit wenn Nutzer über eine spezifische Quelle chattet. Quelleninformationen (Titel, Modul, URL etc.) werden immer automatisch angehängt.',
      group: 'Wissensdatenbank',
      endpoint: '/api/labi/stream',
      variables: [],
      defaultText: BASE_SYSTEM_PROMPT,
    },
    // ── Hero-Kachel ───────────────────────────────────────────────────────────
    {
      key: 'labi.analyze',
      label: 'Materialanalyse (URL / Datei)',
      description: 'Prompt für die Analyse von URLs und Dateien in der Hero-Kachel.',
      group: 'Hero-Kachel',
      endpoint: '/api/labi/analyze',
      variables: [],
      defaultText: DEFAULT_ANALYZE_PROMPT,
    },
    {
      key: 'labi.briefing',
      label: 'Daily Briefing',
      description: 'Vorlage für den täglichen KI-Artikel. {quellenList} wird mit den tagesaktuelle Quellen aus der Datenbank befüllt.',
      group: 'Hero-Kachel',
      endpoint: '/api/briefing',
      variables: ['{quellenList}'],
      defaultText: buildDailyBriefingPrompt([
        { quelle: 'Beispiel, M. (2024). KI im Unterricht. Journal.', zusammenfassung: EXAMPLE_SOURCE_LIST, modul: 'M1', materialform: 'PDF', sterne: 4, url: 'https://example.com' },
      ]).replace(/\n1\. .*$/s, '\n{quellenList}'),
    },
  ]
}

export default async function PromptsPage() {
  const overrideRows = await db.select().from(promptOverrides)
  const overrideMap = new Map(overrideRows.map((r) => [r.promptKey, r.content]))

  const catalog = buildCatalog()
  const entries: PromptEntry[] = catalog.map((entry) => ({
    ...entry,
    override: overrideMap.get(entry.key) ?? null,
  }))

  const groupOrder = [
    'LAbbI — Seitenassistenz',
    'KI-Labor',
    'Dokument-Anforderungen',
    'Wissensdatenbank',
    'Hero-Kachel',
  ]
  const groups = groupOrder.map((group) => ({
    group,
    entries: entries.filter((e) => e.group === group),
  }))

  const totalOverrides = overrideRows.length

  return (
    <div style={{ maxWidth: '900px' }}>
      {/* Page header */}
      <div style={{ marginBottom: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
          <h1 style={{ fontSize: '22px', fontWeight: 800, color: '#2A2623', margin: 0 }}>Prompt-Verwaltung</h1>
          {totalOverrides > 0 && (
            <span style={{ fontSize: '11px', background: '#FFFC00', color: '#2A2623', fontWeight: 700, padding: '3px 10px', borderRadius: '12px' }}>
              {totalOverrides} angepasst
            </span>
          )}
        </div>
        <p style={{ fontSize: '13px', color: '#6D6766', margin: 0, lineHeight: 1.6 }}>
          Hier kannst du die Prompts für alle LAbbI-Kontexte und Dokumentgeneratoren überschreiben.
          Angepasste Prompts werden sofort aktiv — ohne Redeploy. Auf Standard zurücksetzen stellt den Code-Standardwert wieder her.
        </p>
        <div style={{ marginTop: '10px', padding: '10px 14px', background: '#FFF9E6', border: '1px solid #FFDB00', borderRadius: '8px', display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#A07800" strokeWidth="2" strokeLinecap="round" style={{ flexShrink: 0, marginTop: '1px' }}>
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <p style={{ fontSize: '11px', color: '#7A6800', margin: 0, lineHeight: 1.5 }}>
            Angepasste Prompts gelten für alle Nutzer sofort. Prompt-Injection-Risiken beachten: Nutzer-Eingaben werden durch die App-Architektur vom System-Prompt getrennt und können den System-Prompt nicht überschreiben.
          </p>
        </div>
      </div>

      <PromptEditorClient groups={groups} />
    </div>
  )
}
