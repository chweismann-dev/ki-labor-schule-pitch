export type DocTyp = 'Literaturuebersicht' | 'OnePager' | 'Fortbildungsplan'
export type DocSource = { quelle: string; modul: string; zusammenfassung: string | null }

export const DOC_PROMPT_TEMPLATES: Record<DocTyp, string> = {
  Literaturuebersicht: `Schreibe eine wissenschaftliche Einleitung (3–4 Sätze) für eine Literaturübersicht zum Thema "{thema}".
Die Einleitung ordnet das Thema in den bildungswissenschaftlichen Kontext ein, begründet seine Relevanz für Lehrkräfte und Fortbildner in Baden-Württemberg und erläutert kurz, wie die {quellenzahl} ausgewählten Quellen zur Erschließung des Themas beitragen.
Weise abschließend auf die Quellenvielfalt nach Modulen hin, die eine multiperspektivische Auseinandersetzung ermöglicht.

Ausgewählte Quellen:
{quellenList}

Keine Überschrift. Direkt mit dem Text beginnen. Kein Markdown, keine Asterisks, nur Klartext.`,

  OnePager: `Erstelle einen wissenschaftlich fundierten OnePager (200–250 Wörter) zum Thema "{thema}" für Lehrkräfte und Fortbildner in Baden-Württemberg.

Gliederung (Abschnittstiteln in GROSSBUCHSTABEN, eine Leerzeile zwischen Abschnitten, kein Markdown):

KERNBOTSCHAFT
Formuliere die zentrale Aussage der ausgewählten Quellen in 2–3 prägnanten Sätzen.

ZENTRALE BEFUNDE
Nenne 3–5 konkrete, praxisrelevante Erkenntnisse aus den Quellen. Nummerierte Auflistung (1. 2. 3. ...).

PRAXISEMPFEHLUNG
Gib einen konkreten, umsetzbaren Hinweis für die Fortbildungs- und Unterrichtspraxis in BaWü (2–3 Sätze).

QUELLENGRUNDLAGE
Kurze Notiz zum Umfang und zur Modulzusammensetzung der Quellenbasis (1–2 Sätze).

Ausgewählte Quellen ({quellenzahl} gesamt):
{quellenList}

Kein Markdown, keine Asterisks, nur Klartext. Direkt mit KERNBOTSCHAFT beginnen.`,

  Fortbildungsplan: `Erstelle einen strukturierten Fortbildungsplan zum Thema "{thema}" auf Basis von {quellenzahl} Quellen aus {moduleCount} Modulen.

Gliederung (Abschnittstiteln in GROSSBUCHSTABEN, eine Leerzeile zwischen Abschnitten, kein Markdown):

LERNZIELE
Liste 3–5 SMART-Lernziele auf. Jedes Lernziel beginnt mit "Die Teilnehmenden können ...". Nummeriert (1. 2. 3. ...).

ZEITSTRUKTUR (Empfehlung Halbtag, ca. 3,5 Stunden)
Gliedere die Fortbildung in Phasen mit konkreten Minutenangaben, z.B.:
- Einstieg (20 Min.): ...
- Block 1 (60 Min.): ...
- Pause (15 Min.)
- Block 2 (60 Min.): ...
- Transfer & Abschluss (25 Min.): ...

METHODISCHE HINWEISE
Erkläre in 3–5 Sätzen, wie die ausgewählten Quellen und Materialien in der Fortbildung konkret eingesetzt werden können (Gruppenarbeit, Textlektüre, Diskussion, Fallbeispiele o.ä.).

TRANSFER & PRAXIS
Formuliere einen konkreten Transferimpuls für die Teilnehmenden: Was können sie direkt im Unterricht oder in der Schule umsetzen? (2–3 Sätze)

Ausgewählte Quellen ({quellenzahl} gesamt, aus {moduleCount} Modulen):
{quellenList}

Kein Markdown, keine Asterisks, nur Klartext. Direkt mit LERNZIELE beginnen.`,
}

function applyTemplate(template: string, thema: string, sources: DocSource[]): string {
  const quellenList = sources
    .slice(0, 12)
    .map((s, i) => {
      const summary = s.zusammenfassung ? ` - ${s.zusammenfassung.slice(0, 80)}` : ''
      return `${i + 1}. [${s.modul}] ${s.quelle.slice(0, 100)}${summary}`
    })
    .join('\n')
  const moduleCount = new Set(sources.map((s) => s.modul)).size

  return template
    .replace(/{thema}/g, thema || 'KI in der Bildung')
    .replace(/{quellenList}/g, quellenList)
    .replace(/{quellenzahl}/g, String(sources.length))
    .replace(/{moduleCount}/g, String(moduleCount))
}

export function buildDocInitialMessage(typ: DocTyp, thema: string, sources: DocSource[]): string {
  return applyTemplate(DOC_PROMPT_TEMPLATES[typ], thema, sources)
}
