import { describe, it, expect, vi } from 'vitest'

vi.mock('@/db/index', () => ({
  db: {
    insert: vi.fn(() => ({
      values: vi.fn(() => ({
        returning: vi.fn(() =>
          Promise.resolve([{ id: 'test-uuid', thema: 'Test', module: ['M1'], createdAt: new Date() }]),
        ),
      })),
    })),
  },
}))

vi.mock('@/db/schema', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/db/schema')>()
  return { ...actual }
})

import { createResearchSession } from './research'

describe('createResearchSession', () => {
  it('akzeptiert leeres Thema (optional)', async () => {
    const result = await createResearchSession({ thema: '', module: ['M1'] })
    expect(result.error).toBeNull()
    expect(result.data?.id).toBe('test-uuid')
  })

  it('gibt Fehler zurück wenn Thema länger als 1000 Zeichen', async () => {
    const result = await createResearchSession({ thema: 'x'.repeat(1001), module: ['M1'] })
    expect(result.error?.code).toBe('VALIDATION_ERROR')
    expect(result.error?.message).toContain('1000')
    expect(result.data).toBeNull()
  })

  it('gibt Fehler zurück wenn keine Module gewählt', async () => {
    const result = await createResearchSession({ thema: 'Test', module: [] })
    expect(result.error?.code).toBe('VALIDATION_ERROR')
  })

  it('gibt Session zurück bei gültigen Eingaben', async () => {
    const result = await createResearchSession({ thema: 'KI im Unterricht', module: ['M1', 'M3'] })
    expect(result.error).toBeNull()
    expect(result.data?.id).toBeDefined()
  })
})
