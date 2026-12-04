import { NextResponse } from 'next/server'
import { checkAuthRateLimit } from '@/lib/auth-rate-limit'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    return NextResponse.json({ error: 'Formato de solicitação inválido.' }, { status: 415 })
  }
  const contentLength = Number(request.headers.get('content-length'))
  if (Number.isFinite(contentLength) && contentLength > 16 * 1024) return NextResponse.json({ error: 'Solicitação muito grande.' }, { status: 413 })
  const limited = await checkAuthRateLimit(request)
  if (limited) return limited

  let input: unknown
  try {
    input = await request.json()
  } catch {
    return NextResponse.json({ error: 'Confira os dados informados.' }, { status: 400 })
  }
  const fields = typeof input === 'object' && input !== null ? input : {}
  const name = 'name' in fields && typeof fields.name === 'string' ? fields.name.trim() : ''
  const email = 'email' in fields && typeof fields.email === 'string' ? fields.email.trim().toLowerCase() : ''
  const password = 'password' in fields && typeof fields.password === 'string' ? fields.password : ''
  if (name.length < 2 || name.length > 80 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 10 || password.length > 128) {
    return NextResponse.json({ error: 'Informe nome, e-mail válido e uma senha com pelo menos 10 caracteres.' }, { status: 400 })
  }

  const supabase = await createClient()
  const origin = new URL(request.url).origin
  const emailRedirectTo = process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || `${origin}/auth/callback`
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { display_name: name }, emailRedirectTo },
  })
  if (error) {
    if (error.status === 429 || /rate limit/i.test(error.message)) {
      return NextResponse.json({ error: 'Muitas tentativas de cadastro. Aguarde alguns minutos.' }, { status: 429 })
    }
    if (/password/i.test(error.message)) {
      return NextResponse.json({ error: 'Escolha uma senha mais forte, com pelo menos 10 caracteres.' }, { status: 400 })
    }
    if (error.status === 400 || error.status === 422) {
      return NextResponse.json({ error: 'Não foi possível concluir o cadastro. Confira os dados e tente novamente.' }, { status: 400 })
    }
    console.error('[auth] sign-up failed')
    return NextResponse.json({ error: 'O serviço de cadastro está indisponível no momento.' }, { status: 503 })
  }

  return NextResponse.json({ ok: true, confirmationRequired: !data.session })
}
