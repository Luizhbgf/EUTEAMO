import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl
  const code = searchParams.get('code')
  const requestedNext = searchParams.get('next') ?? '/'
  const requestedUrl = new URL(requestedNext, origin)
  const nextUrl = requestedUrl.origin === origin ? requestedUrl : new URL('/', origin)

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      return NextResponse.redirect(nextUrl)
    }
  }

  return NextResponse.redirect(`${origin}/auth/error`)
}
