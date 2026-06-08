export const EVIDENCE_SCALE = {
  1: { label: 'Explorativer Input', description: 'Perspektivgebend, begrenzte wissenschaftliche Validierung' },
  2: { label: 'Begrenzte Evidenz', description: 'Kleinere Studien, Praxiserfahrungsberichte' },
  3: { label: 'Moderate Evidenz', description: 'Mehrere validierte Studien, Evidenzbasiert' },
  4: { label: 'Starke Evidenz', description: 'Qualitätsgesicherte Reviews, mehrere unabhängige Studien' },
  5: { label: 'Höchste Evidenz', description: 'Meta-Analysen, Systematic Reviews, Handlungsrahmen' },
} as const satisfies Record<number, { label: string; description: string }>

export type EvidenceLevel = keyof typeof EVIDENCE_SCALE
