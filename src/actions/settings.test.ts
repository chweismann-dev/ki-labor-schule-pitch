import { describe, it, expect, vi, beforeEach } from 'vitest'

const { mockDb, mockGetCurrentAdminId, mockHashPassword } = vi.hoisted(() => {
  const mockDb = { select: vi.fn(), insert: vi.fn() }
  const mockGetCurrentAdminId = vi.fn<() => Promise<string | null>>()
  const mockHashPassword = vi.fn<(p: string) => Promise<string>>()
  return { mockDb, mockGetCurrentAdminId, mockHashPassword }
})

vi.mock('@/db/index', () => ({ db: mockDb }))
vi.mock('@/actions/auth', () => ({ getCurrentAdminId: mockGetCurrentAdminId }))
vi.mock('@/lib/adminPassword', () => ({ hashPassword: mockHashPassword }))
vi.mock('@/db/schema', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/db/schema')>()
  return { ...actual }
})
vi.mock('@/lib/logger', () => ({ logger: { error: vi.fn() } }))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))

import { updateGatePassword } from './settings'

function mockInsertSuccess() {
  const onConflictFn = vi.fn().mockResolvedValue(undefined)
  const valuesFn = vi.fn().mockReturnValue({ onConflictDoUpdate: onConflictFn })
  mockDb.insert.mockReturnValue({ values: valuesFn })
}

describe('updateGatePassword', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetCurrentAdminId.mockResolvedValue('admin-id-1')
    mockHashPassword.mockResolvedValue('hashed:newpass')
    mockInsertSuccess()
  })

  it('gibt UNAUTHORIZED zurück wenn nicht eingeloggt', async () => {
    mockGetCurrentAdminId.mockResolvedValue(null)
    const result = await updateGatePassword('neuesPasswort')
    expect(result.error?.code).toBe('UNAUTHORIZED')
    expect(result.data).toBeNull()
  })

  it('speichert neues Gate-Passwort erfolgreich', async () => {
    const result = await updateGatePassword('neuesPasswort')
    expect(result.error).toBeNull()
    expect(mockHashPassword).toHaveBeenCalledWith('neuesPasswort')
  })

  it('gibt VALIDATION_ERROR zurück wenn Passwort leer ist', async () => {
    const result = await updateGatePassword('')
    expect(result.error?.code).toBe('VALIDATION_ERROR')
  })

  it('gibt VALIDATION_ERROR zurück wenn Passwort unter 4 Zeichen', async () => {
    const result = await updateGatePassword('abc')
    expect(result.error?.code).toBe('VALIDATION_ERROR')
  })

  it('gibt VALIDATION_ERROR zurück wenn Passwort über 200 Zeichen', async () => {
    const result = await updateGatePassword('x'.repeat(201))
    expect(result.error?.code).toBe('VALIDATION_ERROR')
  })
})
