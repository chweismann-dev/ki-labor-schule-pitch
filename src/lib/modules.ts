export const MODULES = [
  { id: 'M1', name: 'KI im Bildungskontext',           color: '#309AAF', count: 27 },
  { id: 'M2', name: 'Rechtliche Rahmenbedingungen',    color: '#68108C', count: 22 },
  { id: 'M3', name: 'Prompting im Bildungskontext',    color: '#DD6F06', count: 8  },
  { id: 'M4', name: 'Verantwortungsvoller KI-Einsatz', color: '#FD4D4D', count: 20 },
  { id: 'M5', name: 'KI fortbilden',                   color: '#609D0F', count: 11 },
  { id: 'M6', name: 'Aufgabenformate mit KI',          color: '#C761EC', count: 7  },
  { id: 'M7', name: 'Technologische Grundlagen',       color: '#508CF1', count: 12 },
  { id: 'M8', name: 'Lernen und unterstützen mit KI',  color: '#094954', count: 9  },
] as const

export type ModuleId = typeof MODULES[number]['id']
