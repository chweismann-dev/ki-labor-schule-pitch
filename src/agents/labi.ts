import { genAI, MODEL_ID } from '@/lib/gemini'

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
    .map((s, i) => `${i + 1}. ${s.quelle}${s.zusammenfassung ? ` – ${s.zusammenfassung.slice(0, 120)}` : ''}`)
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

export async function generateDailyBriefing(sources: SourceContext[]): Promise<string> {
  const model = genAI.getGenerativeModel({ model: MODEL_ID })
  const result = await model.generateContent(buildDailyBriefingPrompt(sources))
  return result.response.text()
}
