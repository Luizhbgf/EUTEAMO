import 'server-only'

import { createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'

const COOKIE_NAME = 'euteamo_access'
const SESSION_SECONDS = 60 * 60 * 24 * 30

function signature(payload: string) {
  const secret = process.env.ALBUM_COOKIE_SECRET
  if (!secret || Buffer.byteLength(secret) < 32) throw new Error('ALBUM_COOKIE_SECRET must contain at least 32 bytes.')
  return createHmac('sha256', secret).update(payload).digest('base64url')
}

export function verifyAlbumPin(pin: string) {
  const expectedPin = process.env.ALBUM_PIN
  if (!expectedPin || !/^\d{4}$/.test(expectedPin) || !/^\d{4}$/.test(pin)) return false
  const supplied = Buffer.from(pin)
  const expected = Buffer.from(expectedPin)
  return supplied.length === expected.length && timingSafeEqual(supplied, expected)
}

export async function createAlbumSession() {
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_SECONDS
  const payload = String(expiresAt)
  const cookieStore = await cookies()
  cookieStore.set(COOKIE_NAME, `${payload}.${signature(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_SECONDS,
  })
}

export async function hasAlbumSession() {
  const value = (await cookies()).get(COOKIE_NAME)?.value
  if (!value) return false
  const [payload, suppliedSignature] = value.split('.')
  if (!payload || !suppliedSignature || !/^\d+$/.test(payload)) return false
  const expiresAt = Number(payload)
  if (!Number.isSafeInteger(expiresAt) || expiresAt <= Math.floor(Date.now() / 1000)) return false
  const expected = Buffer.from(signature(payload))
  const supplied = Buffer.from(suppliedSignature)
  return expected.length === supplied.length && timingSafeEqual(expected, supplied)
}
