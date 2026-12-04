import 'server-only'

import { createHmac } from 'node:crypto'
import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function checkAuthRateLimit(request: Request) {
  const secret = process.env.ALBUM_COOKIE_SECRET ?? process.env.SUPABASE_JWT_SECRET
  if (!secret || Buffer.byteLength(secret) < 32) {
    return NextResponse.json({ error: 'O acesso não está configurado corretamente.' }, { status: 503 })
  }

  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  const address = request.headers.get('x-real-ip')?.trim() || forwarded || (process.env.NODE_ENV === 'development' ? 'local-development' : '')
  if (!address || address.length > 128) {
    return NextResponse.json({ error: 'Não foi possível validar a solicitação.' }, { status: 503 })
  }

  const digest = createHmac('sha256', secret).update(address).digest('hex')
  const { data, error } = await createAdminClient().rpc('allow_site_auth_attempt', { p_ip_digest: digest })
  if (error) {
    console.error('[auth] rate-limit check failed')
    return NextResponse.json({ error: 'Não foi possível validar a solicitação.' }, { status: 503 })
  }
  if (!data) return NextResponse.json({ error: 'Muitas tentativas. Aguarde 15 minutos e tente novamente.' }, { status: 429 })
  return null
}
