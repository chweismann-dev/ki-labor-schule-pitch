import { defineConfig } from 'drizzle-kit'
import { readFileSync } from 'fs'

// drizzle-kit lädt .env.local nicht automatisch — manuell einlesen
try {
  readFileSync('.env.local', 'utf8').split('\n').forEach((line) => {
    const match = line.match(/^([^#=][^=]*)=(.+)$/)
    if (match) process.env[match[1].trim()] = match[2].trim()
  })
} catch {
  // Im Produktionsbetrieb per Systemumgebungsvariable gesetzt
}

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL ?? '',
  },
})
