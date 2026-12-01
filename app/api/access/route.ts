import { createHmac } from 'node:crypto'
import { NextResponse } from 'next/server'
import { createAlbumSession, verifyAlbumPin } from '@/lib/album-session'
import { createAdminClient } from '@/lib/supabase/admin'

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Não foi possível validar o código.' }, { status: 400 })
  }

  const pin = typeof body === 'object' && body !== null && 'pin' in body && typeof body.pin === 'string' ? body.pin : ''
  const secret = process.env.ALBUM_COOKIE_SECRET
  if (!secret || Buffer.byteLength(secret) < 32) return NextResponse.json({ error: 'O acesso ao álbum ainda não foi configurado.' }, { status: 503 })

  const forwarded = request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  if (!forwarded) return NextResponse.json({ error: 'Não foi possível validar a origem do pedido.' }, { status: 503 })

  const ipDigest = createHmac('sha256', secret).update(forwarded).digest('hex')
  const supabase = createAdminClient()
  const { data: allowed, error: rateLimitError } = await supabase.rpc('allow_album_pin_attempt', { p_ip_digest: ipDigest })
  if (rateLimitError) return NextResponse.json({ error: 'O acesso está temporariamente indisponível.' }, { status: 503 })
  if (!allowed) return NextResponse.json({ error: 'Muitas tentativas. Aguarde 15 minutos antes de tentar novamente.' }, { status: 429 })
  if (!verifyAlbumPin(pin)) return NextResponse.json({ error: 'Esse código não abriu o nosso arquivo.' }, { status: 401 })

  await createAlbumSession()
  return NextResponse.json({ ok: true })
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true })
  response.cookies.set('euteamo_access', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  })
  return response
}
