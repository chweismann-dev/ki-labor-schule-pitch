type DocTyp = 'Literaturuebersicht' | 'OnePager' | 'Fortbildungsplan'
type DocSource = { quelle: string; modul: string; zusammenfassung: string | null }

export function buildDocInitialMessage(typ: DocTyp, thema: string, sources: DocSource[]): string {
  const quellenList = sources
    .slice(0, 12)
    .map((s, i) =>
      `${i + 1}. [${s.modul}] ${s.quelle.slice(0, 100)}${s.zusammenfassung ? ` – ${s.zusammenfassung.slice(0, 80)}` : ''}`,
    )
    .join('\n')

  if (typ === 'Literaturuebersicht') {
    return `Schreibe eine knappe wissenschaftliche Einleitung (2–3 Sätze) für eine Literaturübersicht zum Thema "${thema || 'KI in der Bildung'}".
Die Einleitung setzt den thematischen Rahmen und erklärt kurz, warum die ${sources.length} ausgewählten Quellen für Lehrkräfte und Fortbildner in BaWü relevant sind.

Ausgewählte Quellen:
${quellenList}

Keine Überschrift. Direkt mit dem Text beginnen.`
  }

  if (typ === 'OnePager') {
    return `Erstelle eine wissenschaftliche Zusammenfassung (150–200 Wörter) zum Thema "${thema || 'KI in der Bildung'}" für Lehrkräfte und Fortbildner in BaWü.

Aufbau (als Fließtext, keine Zwischenüberschriften):
Absatz 1 – Kern-Erkenntnis: Die wichtigste Botschaft der ausgewählten Quellen in 1–2 Sätzen.
Absatz 2 – Wichtigste Befunde: 3–4 konkrete, praxisrelevante Erkenntnisse aus den Quellen.
Absatz 3 – Empfehlung: Ein konkreter Hinweis für die Fortbildungspraxis.

Ausgewählte Quellen (${sources.length} gesamt):
${quellenList}

Kein Markdown. Direkt mit Absatz 1 beginnen.`
  }

  const moduleCount = new Set(sources.map((s) => s.modul)).size
  return `Erstelle einen Fortbildungsplan zum Thema "${thema || 'KI in der Bildung'}" auf Basis von ${sources.length} Quellen aus ${moduleCount} Modulen.

Aufbau (als Fließtext, keine Überschriften oder Aufzählungszeichen):
Absatz 1 – Lernziele: 3–5 konkrete, messbare Lernziele für die Teilnehmenden.
Absatz 2 – Empfohlener Ablauf: Zeitliche Struktur (z.B. Halbtag: 3 Blöcke à 90 Min.) mit kurzer Inhaltsangabe je Block.
Absatz 3 – Methodische Hinweise: Wie die ausgewählten Materialien in der Fortbildung eingesetzt werden können.

Ausgewählte Quellen (${sources.length} gesamt, aus ${moduleCount} Modulen):
${quellenList}

Kein Markdown. Direkt mit Absatz 1 beginnen.`
}
