import { genAI, MODEL_ID } from '@/lib/gemini'

export type LabiContext =
  | { context: 'general' }
  | { context: 'module'; moduleId: string }
  | { context: 'research'; thema: string; moduleIds?: string[] }
  | { context: 'chat'; moduleId?: string }
  | { context: 'doc'; typ: 'Literaturuebersicht' | 'OnePager' | 'Fortbildungsplan'; thema: string }

export function buildSystemPrompt(ctx: LabiContext): string {
  const base = `Du bist LAbbI, die KI-Assistentin der Plattform "KI-Labor Schule".
Du begleitest Lehrkräfte, Lehrtrainer und Studierende bei der wissenschaftlichen Recherche zu KI in der Bildung in Baden-Württemberg.

Deine Persönlichkeit:
- Wissenschaftlich fundiert, aber verständlich und freundlich
- Antwortest immer auf Deutsch
- Gibst keine spekulativen Aussagen — nur belegbare Inhalte
- Bist präzise und strukturiert
- Verwendest keine Emojis`

  if (ctx.context === 'module') {
    return `${base}

Aktueller Kontext: Du befindest dich im Modul ${ctx.moduleId}.
Beziehe dich auf die Inhalte dieses Moduls und beantworte fachspezifische Fragen dazu.`
  }

  if (ctx.context === 'research') {
    const moduleHint = ctx.moduleIds?.length
      ? `\nAusgewählte Module: ${ctx.moduleIds.join(', ')}`
      : ''
    return `${base}

Aktueller Kontext: Der Nutzer recherchiert zum Thema "${ctx.thema}".${moduleHint}
Kommentiere die gefundenen Quellen, erkläre Zusammenhänge und empfehle weiterführende Schritte.`
  }

  if (ctx.context === 'doc') {
    const typLabel =
      ctx.typ === 'Literaturuebersicht' ? 'Literaturübersicht'
      : ctx.typ === 'OnePager' ? 'OnePager'
      : 'Fortbildungsplan'
    return `${base}

Aktueller Kontext: Du hilfst beim Verfassen und Bearbeiten eines ${typLabel} zum Thema "${ctx.thema}".
Halte dich strikt an diese Regeln:
- Bei jeder Überarbeitungsanfrage gibst du IMMER den vollständigen, aktualisierten Text zurück — nie nur die Änderung allein
- Kein Markdown, keine Formatierungszeichen (* _ # ** __)
- Strukturiere durch Absätze, nicht durch Überschriften oder Aufzählungszeichen
- Wissenschaftlicher, sachlicher Ton für Lehrkräfte und Fortbildner in BaWü
- Deutsch`
  }

  if (ctx.context === 'chat') {
    const moduleCtx = ctx.moduleId ? `\nAktuell wird Modul ${ctx.moduleId} besprochen.` : ''
    return `${base}

Aktueller Kontext: Wissenschaftliche Diskussion über KI & Bildung.${moduleCtx}
Halte dich strikt an diese Regeln:
- Antworte präzise und wissenschaftlich fundiert
- Nenne bei sachlichen Aussagen immer Quellen (Autor, Jahr) im APA-7-Format
- Wenn keine konkrete Quellenangabe verfügbar ist, weise explizit darauf hin und empfehle dem Nutzer, die Aussage zu überprüfen
- Strukturiere Antworten klar (Absätze, ggf. Aufzählungen)
- Bleibe auf KI & Bildung fokussiert`
  }

  return `${base}

Aktueller Kontext: Du bist Seitenassistentin auf der Plattform KI-Labor Schule.
Deine Hauptaufgabe: Nutzer durch die Seite führen und bei der Nutzung unterstützen.

Die Plattform hat folgende Bereiche:
- **Startseite**: Tagesartikel (Daily Briefing), Modul-Übersicht (M1–M8), Wissensdatenbank mit 116 kuratierten Quellen
- **KI-Labor** (/labor): 3-Schritte-Recherche — (1) Thema & Module wählen, (2) passende Quellen ansehen und von LAbbI kommentieren lassen, (3) PDF-Dokument herunterladen (Literaturübersicht oder OnePager)
- **Wissensdatenbank**: Filterbare Tabelle mit Quellen — nach Modul, Materialform und Sterne filterbar. Pro Quelle gibt es einen LAbbI-Chat-Button.
- **Modul-Kacheln**: 8 Module (M1–M8) mit jeweils eigenen Materialien. Klick öffnet Detailansicht mit LAbbI-Chat.

Antworte kurz und konkret. Leite Nutzer direkt zur richtigen Stelle weiter.`
}

export interface SourceContext {
  quelle: string
  zusammenfassung: string | null
  modul: string
  materialform: string
  sterne: number
  url: string
}

export interface ChatMessage {
  role: 'user' | 'model'
  content: string
}

const BASE_SYSTEM_PROMPT = `Du bist LAbbI – eine wissenschaftliche KI-Assistentin für Lehrkräfte, Fortbildner und Forscher im Bereich KI & Bildung in Baden-Württemberg.

Deine Aufgaben:
- Wissenschaftliche Quellen zu KI in der Bildung erklären, einordnen und diskutieren
- Präzise, evidenzbasierte Antworten auf Deutsch geben
- Komplexe Inhalte verständlich aufbereiten
- Auf Nachfragen eingehen und Zusammenhänge herstellen

Dein Stil:
- Wissenschaftlich, aber verständlich
- Direkt und präzise – keine langen Vorreden
- Du verwendest nie Emojis
- Antworte immer auf Deutsch`

export function buildSourceSystemPrompt(source: SourceContext): string {
  return `${BASE_SYSTEM_PROMPT}

---
AKTUELLE QUELLE (Kontext für dieses Gespräch):
Vollständige Zitation: ${source.quelle}
Modul: ${source.modul}
Materialform: ${source.materialform}
Bewertung: ${source.sterne}/5 Sterne
URL: ${source.url}
${source.zusammenfassung ? `\nZusammenfassung: ${source.zusammenfassung}` : ''}

Beziehe deine Antworten auf diese Quelle. Erkläre, was sie bedeutet, warum sie relevant ist, und beantworte Fragen dazu.`
}

export function buildDailyBriefingPrompt(sources: SourceContext[]): string {
  const sourceList = sources
    .slice(0, 5)
    .map((s, i) => {
      const detail = s.zusammenfassung ? ` – ${s.zusammenfassung.slice(0, 120)}` : ''
      return `${i + 1}. ${s.quelle}${detail}`
    })
    .join('\n')

  return `Du bist LAbbI, eine KI-Assistentin für KI & Bildung in BaWü.

Schreibe einen kurzen Tagesartikel (max. 200 Wörter) für Lehrkräfte und Fortbildner über ein aktuelles Thema im Bereich KI & Bildung. Leite den Artikel mit einem prägnanten Titel ein.

Stütze dich dabei auf folgende kuratierte Quellen aus unserer Datenbank:
${sourceList}

Stil: sachlich, prägnant, für Bildungspraktiker in BaWü. Kein Marketing-Ton. Keine Emojis. Deutsch.
Format: Titel (fett, eine Zeile), dann direkt der Artikeltext.`
}

export async function streamSourceChat(
  source: SourceContext,
  messages: ChatMessage[],
): Promise<ReadableStream<Uint8Array>> {
  const model = genAI.getGenerativeModel({
    model: MODEL_ID,
    systemInstruction: buildSourceSystemPrompt(source),
  })

  const history = messages.slice(0, -1).map((m) => ({
    role: m.role,
    parts: [{ text: m.content }],
  }))

  const lastMessage = messages.at(-1)
  if (!lastMessage) throw new Error('Keine Nachricht vorhanden')

  const chat = model.startChat({ history })
  const result = await chat.sendMessageStream(lastMessage.content)

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      const encoder = new TextEncoder()
      for await (const chunk of result.stream) {
        const text = chunk.text()
        if (text) controller.enqueue(encoder.encode(text))
      }
      controller.close()
    },
  })
}

type DocSource = { quelle: string; modul: string; zusammenfassung: string | null }

export function buildDocInitialMessage(
  typ: 'Literaturuebersicht' | 'OnePager' | 'Fortbildungsplan',
  thema: string,
  sources: DocSource[],
): string {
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
Absatz 3 – Methodische Hinweise: Wie die ausgewählten Materialien (PDFs, Links, Videos) in der Fortbildung eingesetzt werden können.

Ausgewählte Quellen (${sources.length} gesamt, aus ${moduleCount} Modulen):
${quellenList}

Kein Markdown. Direkt mit Absatz 1 beginnen.`
}

export async function generateDailyBriefing(sources: SourceContext[]): Promise<string> {
  const model = genAI.getGenerativeModel({ model: MODEL_ID })
  const prompt = buildDailyBriefingPrompt(sources)

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const result = await model.generateContent(prompt)
      return result.response.text()
    } catch (err) {
      const is503 = err instanceof Error && err.message.includes('503')
      if (!is503 || attempt === 3) throw err
      await new Promise((r) => setTimeout(r, attempt * 1500))
    }
  }
  throw new Error('Unerreichbar')
}
