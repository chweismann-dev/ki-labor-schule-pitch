import { describe, it, expect, vi, beforeEach } from 'vitest'

const { mockDb, mockGetCurrentAdminId, mockVerifyPassword, mockHashPassword } = vi.hoisted(() => {
  const mockDb = {
    select: vi.fn(),
    update: vi.fn(),
  }
  const mockGetCurrentAdminId = vi.fn<() => Promise<string | null>>()
  const mockVerifyPassword = vi.fn<(plain: string, hash: string) => Promise<boolean>>()
  const mockHashPassword = vi.fn<(plain: string) => Promise<string>>()
  return { mockDb, mockGetCurrentAdminId, mockVerifyPassword, mockHashPassword }
})

vi.mock('@/db/index', () => ({ db: mockDb }))
vi.mock('@/actions/auth', () => ({ getCurrentAdminId: mockGetCurrentAdminId }))
vi.mock('@/lib/adminPassword', () => ({ verifyPassword: mockVerifyPassword, hashPassword: mockHashPassword }))
vi.mock('@/db/schema', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/db/schema')>()
  return { ...actual }
})
vi.mock('@/lib/logger', () => ({ logger: { error: vi.fn() } }))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))

import { updateAdminSelf } from './adminUsers'

// Hilfsfunktionen für DB-Mock-Konfiguration

function mockSelectReturning(rows: unknown[]) {
  const limitFn = vi.fn().mockResolvedValue(rows)
  const whereFn = vi.fn().mockReturnValue({ limit: limitFn })
  const fromFn = vi.fn().mockReturnValue({ where: whereFn })
  mockDb.select.mockReturnValue({ from: fromFn })
}

function mockSelectReturningSequential(rowsPerCall: unknown[][]) {
  let callCount = 0
  mockDb.select.mockImplementation(() => {
    const rows = rowsPerCall[callCount] ?? []
    callCount++
    const limitFn = vi.fn().mockResolvedValue(rows)
    const whereFn = vi.fn().mockReturnValue({ limit: limitFn })
    const fromFn = vi.fn().mockReturnValue({ where: whereFn })
    return { from: fromFn }
  })
}

function mockUpdateSuccess() {
  const whereFn = vi.fn().mockResolvedValue(undefined)
  const setFn = vi.fn().mockReturnValue({ where: whereFn })
  mockDb.update.mockReturnValue({ set: setFn })
}

describe('updateAdminSelf', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetCurrentAdminId.mockResolvedValue('admin-id-1')
    mockSelectReturning([{ id: 'admin-id-1', passwordHash: 'hashed:old' }])
    mockUpdateSuccess()
  })

  it('gibt UNAUTHORIZED zurück wenn nicht eingeloggt', async () => {
    mockGetCurrentAdminId.mockResolvedValue(null)
    const result = await updateAdminSelf({ name: 'Neu' })
    expect(result.error?.code).toBe('UNAUTHORIZED')
    expect(result.data).toBeNull()
  })

  it('aktualisiert Namen erfolgreich', async () => {
    const result = await updateAdminSelf({ name: 'Neuer Name' })
    expect(result.error).toBeNull()
  })

  it('gibt VALIDATION_ERROR zurück wenn Name leer ist', async () => {
    const result = await updateAdminSelf({ name: '' })
    expect(result.error?.code).toBe('VALIDATION_ERROR')
  })

  it('aktualisiert E-Mail erfolgreich wenn eindeutig', async () => {
    mockSelectReturningSequential([
      [{ id: 'admin-id-1', passwordHash: 'hashed:old' }],
      [],
    ])
    const result = await updateAdminSelf({ email: 'neu@example.com' })
    expect(result.error).toBeNull()
  })

  it('gibt VALIDATION_ERROR zurück wenn E-Mail bereits vergeben', async () => {
    mockSelectReturningSequential([
      [{ id: 'admin-id-1', passwordHash: 'hashed:old' }],
      [{ id: 'other-id' }],
    ])
    const result = await updateAdminSelf({ email: 'vergeben@example.com' })
    expect(result.error?.code).toBe('VALIDATION_ERROR')
  })

  it('ändert Passwort erfolgreich bei korrektem alten Passwort', async () => {
    mockVerifyPassword.mockResolvedValue(true)
    mockHashPassword.mockResolvedValue('hashed:new')
    const result = await updateAdminSelf({ currentPassword: 'old-pass', newPassword: 'newpassword123' })
    expect(result.error).toBeNull()
  })

  it('gibt VALIDATION_ERROR zurück wenn altes Passwort falsch', async () => {
    mockVerifyPassword.mockResolvedValue(false)
    const result = await updateAdminSelf({ currentPassword: 'wrongpassword', newPassword: 'newpassword123' })
    expect(result.error?.code).toBe('VALIDATION_ERROR')
    expect(result.error?.message).toMatch(/Passwort/i)
  })

  it('gibt VALIDATION_ERROR zurück wenn neues Passwort unter 8 Zeichen', async () => {
    const result = await updateAdminSelf({ currentPassword: 'old-pass', newPassword: '1234567' })
    expect(result.error?.code).toBe('VALIDATION_ERROR')
  })

  it('gibt VALIDATION_ERROR zurück wenn neues Passwort ohne altes Passwort', async () => {
    const result = await updateAdminSelf({ newPassword: 'newpassword123' })
    expect(result.error?.code).toBe('VALIDATION_ERROR')
  })
})
