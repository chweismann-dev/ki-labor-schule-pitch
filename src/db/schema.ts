import {
  pgTable,
  uuid,
  text,
  smallint,
  timestamp,
  pgEnum,
  uniqueIndex,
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
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => [
  uniqueIndex('content_items_url_modul_uniq').on(table.url, table.modul),
])

export const researchSessions = pgTable('research_sessions', {
  id: uuid('id').defaultRandom().primaryKey(),
  thema: text('thema').notNull(),
  module: text('module').array().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const generatedDocuments = pgTable('generated_documents', {
  id: uuid('id').defaultRandom().primaryKey(),
  sessionId: uuid('session_id').references(() => researchSessions.id),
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

export type ContentItem = typeof contentItems.$inferSelect
export type ResearchSession = typeof researchSessions.$inferSelect
export type GeneratedDocument = typeof generatedDocuments.$inferSelect
export type NewContentItem = typeof contentItems.$inferInsert
