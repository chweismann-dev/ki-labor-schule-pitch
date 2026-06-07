import { describe, it, expect, vi } from 'vitest'

const IP_A = 'test-ip-a'
const IP_B = 'test-ip-b'
const IP_C = 'test-ip-c'
const IP_D = 'test-ip-d'

describe('checkRateLimit', () => {
  it('erlaubt Requests unterhalb des Limits', async () => {
    vi.resetModules()
    const { checkRateLimit } = await import('./rateLimit')
    for (let i = 0; i < 29; i++) {
      expect(checkRateLimit(IP_A).allowed).toBe(true)
    }
  })

  it('blockiert nach Überschreitung des Limits', async () => {
    vi.resetModules()
    const { checkRateLimit } = await import('./rateLimit')
    for (let i = 0; i < 30; i++) checkRateLimit(IP_B)
    const result = checkRateLimit(IP_B)
    expect(result.allowed).toBe(false)
    expect(result.retryAfter).toBeGreaterThan(0)
  })

  it('isoliert verschiedene IPs voneinander', async () => {
    vi.resetModules()
    const { checkRateLimit } = await import('./rateLimit')
    for (let i = 0; i < 30; i++) checkRateLimit(IP_C)
    expect(checkRateLimit(IP_D).allowed).toBe(true)
  })

  it('akzeptiert custom max-Parameter', async () => {
    vi.resetModules()
    const { checkRateLimit } = await import('./rateLimit')
    const strictIp = 'test-ip-strict'
    for (let i = 0; i < 10; i++) checkRateLimit(strictIp, 10)
    expect(checkRateLimit(strictIp, 10).allowed).toBe(false)
    expect(checkRateLimit('test-ip-other', 30).allowed).toBe(true)
  })
})
