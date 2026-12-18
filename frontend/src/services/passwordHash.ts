/** Browser-side password hashing via Web Crypto (PBKDF2). Demo/local persistence only. */

const ITERATIONS = 100_000
const SALT_BYTES = 16
const KEY_BITS = 256

function toBase64(bytes: ArrayBuffer | Uint8Array): string {
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)
  let binary = ''
  view.forEach((b) => {
    binary += String.fromCharCode(b)
  })
  return btoa(binary)
}

function fromBase64(value: string): Uint8Array {
  const binary = atob(value)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i)
  return bytes
}

export async function hashPassword(password: string, saltBase64?: string): Promise<string> {
  const saltBytes = saltBase64
    ? fromBase64(saltBase64)
    : crypto.getRandomValues(new Uint8Array(SALT_BYTES))
  const salt = saltBytes.buffer.slice(
    saltBytes.byteOffset,
    saltBytes.byteOffset + saltBytes.byteLength,
  ) as ArrayBuffer
  const material = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  )
  const derived = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' },
    material,
    KEY_BITS,
  )
  return `pbkdf2$${ITERATIONS}$${toBase64(new Uint8Array(salt))}$${toBase64(derived)}`
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  if (!stored.startsWith('pbkdf2$')) {
    // Legacy plaintext demo accounts / older registrations
    return stored === password
  }
  const [, , salt] = stored.split('$')
  const next = await hashPassword(password, salt)
  return next === stored
}
