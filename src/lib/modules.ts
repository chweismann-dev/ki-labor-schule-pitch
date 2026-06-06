export type ModuleId = 'M1' | 'M2' | 'M3' | 'M4' | 'M5' | 'M6' | 'M7' | 'M8'

export interface ModuleInfo {
  readonly id: ModuleId
  readonly name: string
  readonly color: string
  readonly desc: string
}

export const MODULES: readonly ModuleInfo[] = [
  {
    id: 'M1', name: 'KI im Bildungskontext', color: '#309AAF',
    desc: 'Rahmen und aktuelle Entwicklungen: Überblick über KI-Systeme, gesellschaftliche Einordnung und Trends.',
  },
  {
    id: 'M2', name: 'Rechtliche Rahmenbedingungen', color: '#68108C',
    desc: 'Datenschutz (DSGVO), Urheberrecht, Schulrecht und rechtssicherer KI-Einsatz.',
  },
  {
    id: 'M3', name: 'Prompting im Bildungskontext', color: '#DD6F06',
    desc: 'Strategien zur effektiven Kommunikation mit KI-Systemen für Lehr- und Lernzwecke.',
  },
  {
    id: 'M4', name: 'Verantwortungsvoller KI-Einsatz', color: '#FD4D4D',
    desc: 'Ethische Grundsätze, Bias, Transparenz und kritischer Umgang mit KI.',
  },
  {
    id: 'M5', name: 'KI fortbilden', color: '#609D0F',
    desc: 'Konzepte und Materialien für die Lehrerfortbildung im Bereich Künstliche Intelligenz.',
  },
  {
    id: 'M6', name: 'Aufgabenformate mit KI', color: '#C761EC',
    desc: 'KI-robuste Aufgaben, neue Prüfungsformate und kreative Lernszenarien.',
  },
  {
    id: 'M7', name: 'Technologische Grundlagen', color: '#508CF1',
    desc: 'LLMs, neuronale Netze und Machine Learning – verständlich und didaktisch aufbereitet.',
  },
  {
    id: 'M8', name: 'Lernen und unterstützen mit KI', color: '#094954',
    desc: 'Differenzierung, Förderung und individuelles Lernen mit KI-Werkzeugen.',
  },
] as const
