// Web Crypto API — Edge-kompatibel (wird auch im Middleware verwendet)

const SESSION_EXPIRY_MS = 86_400_000 // 24h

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

export async function createSessionToken(userId: string, secret: string): Promise<string> {
  const ts = Date.now().toString()
  const payload = `${userId}.${ts}`
  const sig = await hmacHex(secret, payload)
  return `${payload}.${sig}`
}

export async function verifySessionToken(
  token: string,
  secret: string,
): Promise<{ userId: string } | null> {
  // Format: UUID.TIMESTAMP.HEXSIG (UUID enthält Bindestriche, keine Punkte)
  const dot1 = token.indexOf('.')
  const dot2 = token.indexOf('.', dot1 + 1)
  if (dot1 === -1 || dot2 === -1) return null

  const userId = token.slice(0, dot1)
  const ts = token.slice(dot1 + 1, dot2)
  const sig = token.slice(dot2 + 1)

  const age = Date.now() - parseInt(ts, 10)
  if (!userId || !ts || !sig || Number.isNaN(age) || age > SESSION_EXPIRY_MS) return null

  const expected = await hmacHex(secret, `${userId}.${ts}`)
  if (sig !== expected) return null

  return { userId }
}
