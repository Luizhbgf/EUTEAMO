import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { checkAuthRateLimit } from '@/lib/auth-rate-limit'
import type { Database } from '@/lib/supabase/database'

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
  const email = 'email' in fields && typeof fields.email === 'string' ? fields.email.trim().toLowerCase() : ''
  const password = 'password' in fields && typeof fields.password === 'string' ? fields.password : ''
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 10 || password.length > 128) {
    return NextResponse.json({ error: 'E-mail ou senha inválidos.' }, { status: 400 })
  }

  const cookieStore = await cookies()
  const response = NextResponse.json({ ok: true })
  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookieOptions: { secure: process.env.NODE_ENV === 'production' },
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options)
            response.cookies.set(name, value, options)
          })
        },
      },
    },
  )
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) {
    if (/email not confirmed/i.test(error.message)) {
      return NextResponse.json({ error: 'Confirme seu e-mail pelo link enviado antes de entrar.' }, { status: 401 })
    }
    if (error.status === 429 || /rate limit/i.test(error.message)) {
      return NextResponse.json({ error: 'Muitas tentativas. Aguarde um pouco e tente novamente.' }, { status: 429 })
    }
    if (error.status === 400 || /invalid login credentials/i.test(error.message)) {
      return NextResponse.json({ error: 'E-mail ou senha inválidos.' }, { status: 401 })
    }
    console.error('[auth] sign-in failed')
    return NextResponse.json({ error: 'O serviço de autenticação está indisponível no momento.' }, { status: 503 })
  }
  return response
}
