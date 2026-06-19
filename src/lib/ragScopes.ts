export const RAG_SCOPE_OPTIONS = [
  { value: '*', label: 'Alle Kontexte' },
  { value: 'labi.general', label: 'LAbbI Allgemein' },
  { value: 'labi.research', label: 'KI-Labor Recherche' },
  { value: 'labi.chat', label: 'Wissenschaftlicher Chat' },
  { value: 'labi.doc', label: 'Dokumentgenerierung (alle Typen)' },
  { value: 'labi.source', label: 'Quellenspezifischer Chat' },
  { value: 'labi.briefing', label: 'Daily Briefing' },
  { value: 'labi.analyze', label: 'Materialanalyse' },
] as const
