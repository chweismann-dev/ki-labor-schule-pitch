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
  it('gibt Fehler zurück wenn Thema leer', async () => {
    const result = await createResearchSession({ thema: '', module: ['M1'] })
    expect(result.error).toBeTruthy()
    expect(result.data).toBeNull()
  })

  it('gibt Fehler zurück wenn keine Module gewählt', async () => {
    const result = await createResearchSession({ thema: 'Test', module: [] })
    expect(result.error).toBeTruthy()
  })
})
