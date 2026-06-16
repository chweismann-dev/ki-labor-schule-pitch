// Edge-kompatibel (Web Crypto API) — kein Node.js-Crypto

const GATE_EXPIRY_MS = 60 * 60 * 24 * 30 * 1000 // 30 Tage

async function hmacHex(secret: string, data: string): Promise<string> {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data))
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export async function createGateToken(secret: string): Promise<string> {
  const ts = Date.now().toString()
  const payload = `gate.${ts}`
  const sig = await hmacHex(secret, payload)
  return `${payload}.${sig}`
}

export async function verifyGateToken(token: string, secret: string): Promise<boolean> {
  const parts = token.split('.')
  if (parts.length !== 3 || parts[0] !== 'gate') return false

  const [, ts, sig] = parts
  const age = Date.now() - parseInt(ts, 10)
  if (!ts || !sig || Number.isNaN(age) || age > GATE_EXPIRY_MS) return false

  const expected = await hmacHex(secret, `gate.${ts}`)
  return sig === expected
}
