import {
  pgTable,
  uuid,
  text,
  smallint,
  timestamp,
  pgEnum,
  uniqueIndex,
  index,
  boolean,
} from 'drizzle-orm/pg-core'

export const modulEnum = pgEnum('modul', ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8'])
export const kategorieEnum = pgEnum('kategorie', [
  'Handlungsrahmen',
  'Evidenzbasiert',
  'Qualitaetsgesichert',
  'Perspektivgebend',
  'Praxiserprobt',
])
export const materialformEnum = pgEnum('materialform', ['PDF', 'Link', 'Video', 'Podcast'])
export const dokumentTypEnum = pgEnum('dokument_typ', ['Literaturuebersicht', 'OnePager', 'Fortbildungsplan'])

export const contentItems = pgTable('content_items', {
  id: uuid('id').defaultRandom().primaryKey(),
  quelle: text('quelle').notNull(),
  url: text('url').notNull(),
  modul: modulEnum('modul').notNull(),
  kategorie: kategorieEnum('kategorie').notNull(),
  materialform: materialformEnum('materialform').notNull(),
  sterne: smallint('sterne').notNull(),
  zusammenfassung: text('zusammenfassung'),
  isRetracted: boolean('is_retracted').notNull().default(false),
  retractedReason: text('retracted_reason'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => [
  uniqueIndex('content_items_url_modul_uniq').on(table.url, table.modul),
  index('content_items_modul_idx').on(table.modul),
  index('content_items_kategorie_idx').on(table.kategorie),
])

export const researchSessions = pgTable('research_sessions', {
  id: uuid('id').defaultRandom().primaryKey(),
  thema: text('thema').notNull(),
  module: text('module').array().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const generatedDocuments = pgTable('generated_documents', {
  id: uuid('id').defaultRandom().primaryKey(),
  sessionId: uuid('session_id')
    .notNull()
    .references(() => researchSessions.id, { onDelete: 'cascade' }),
  typ: dokumentTypEnum('typ').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const adminUsers = pgTable('admin_users', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  passwordHash: text('password_hash').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => [
  uniqueIndex('admin_users_email_uniq').on(table.email),
])

export const promptOverrides = pgTable('prompt_overrides', {
  id: uuid('id').defaultRandom().primaryKey(),
  promptKey: text('prompt_key').notNull().unique(),
  content: text('content').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export const ragDocuments = pgTable('rag_documents', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  content: text('content').notNull(),
  scopes: text('scopes').array().notNull(),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const siteSettings = pgTable('site_settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export type ContentItem = typeof contentItems.$inferSelect
export type ResearchSession = typeof researchSessions.$inferSelect
export type GeneratedDocument = typeof generatedDocuments.$inferSelect
export type NewContentItem = typeof contentItems.$inferInsert
export type PromptOverride = typeof promptOverrides.$inferSelect
export type RagDocument = typeof ragDocuments.$inferSelect
