export type DocTyp = 'Literaturuebersicht' | 'OnePager' | 'Fortbildungsplan'
export type DocSource = { quelle: string; modul: string; zusammenfassung: string | null }

export const DOC_PROMPT_TEMPLATES: Record<DocTyp, string> = {
  Literaturuebersicht: `Schreibe eine knappe wissenschaftliche Einleitung (2–3 Sätze) für eine Literaturübersicht zum Thema "{thema}".
Die Einleitung setzt den thematischen Rahmen und erklärt kurz, warum die {quellenzahl} ausgewählten Quellen für Lehrkräfte und Fortbildner in BaWü relevant sind.

Ausgewählte Quellen:
{quellenList}

Keine Überschrift. Direkt mit dem Text beginnen.`,

  OnePager: `Erstelle eine wissenschaftliche Zusammenfassung (150–200 Wörter) zum Thema "{thema}" für Lehrkräfte und Fortbildner in BaWü.

Aufbau (als Fließtext, keine Zwischenüberschriften):
Absatz 1 – Kern-Erkenntnis: Die wichtigste Botschaft der ausgewählten Quellen in 1–2 Sätzen.
Absatz 2 – Wichtigste Befunde: 3–4 konkrete, praxisrelevante Erkenntnisse aus den Quellen.
Absatz 3 – Empfehlung: Ein konkreter Hinweis für die Fortbildungspraxis.

Ausgewählte Quellen ({quellenzahl} gesamt):
{quellenList}

Kein Markdown. Direkt mit Absatz 1 beginnen.`,

  Fortbildungsplan: `Erstelle einen Fortbildungsplan zum Thema "{thema}" auf Basis von {quellenzahl} Quellen aus {moduleCount} Modulen.

Aufbau (als Fließtext, keine Überschriften oder Aufzählungszeichen):
Absatz 1 – Lernziele: 3–5 konkrete, messbare Lernziele für die Teilnehmenden.
Absatz 2 – Empfohlener Ablauf: Zeitliche Struktur (z.B. Halbtag: 3 Blöcke à 90 Min.) mit kurzer Inhaltsangabe je Block.
Absatz 3 – Methodische Hinweise: Wie die ausgewählten Materialien in der Fortbildung eingesetzt werden können.

Ausgewählte Quellen ({quellenzahl} gesamt, aus {moduleCount} Modulen):
{quellenList}

Kein Markdown. Direkt mit Absatz 1 beginnen.`,
}

function applyTemplate(template: string, thema: string, sources: DocSource[]): string {
  const quellenList = sources
    .slice(0, 12)
    .map(
      (s, i) =>
        `${i + 1}. [${s.modul}] ${s.quelle.slice(0, 100)}${s.zusammenfassung ? ` – ${s.zusammenfassung.slice(0, 80)}` : ''}`,
    )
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
