import { NextResponse } from 'next/server'
import { getCurrentProfile } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase/admin'

type RouteContext = { params: Promise<{ id: string }> }

export async function POST(request: Request, { params }: RouteContext) {
  const account = await getCurrentProfile()
  if (!account) return NextResponse.json({ error: 'Entre novamente para continuar.' }, { status: 401 })
  const { id } = await params
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: 'Memória inválida.' }, { status: 400 })

  let input: unknown
  try {
    input = await request.json()
  } catch {
    return NextResponse.json({ error: 'Bilhete inválido.' }, { status: 400 })
  }
  const fields = typeof input === 'object' && input !== null ? input : {}
  const content = 'content' in fields && typeof fields.content === 'string' ? fields.content.trim() : ''
  const authorName = account.profile.display_name || account.profile.email
  if (!content || content.length > 2000) {
    return NextResponse.json({ error: 'Escreva um bilhete de até 2.000 caracteres.' }, { status: 400 })
  }

  const supabase = createAdminClient()
  const { data: moment, error: momentError } = await supabase
    .from('moments')
    .select('id, is_locked, unlock_at')
    .eq('id', id)
    .maybeSingle()
  if (momentError || !moment) return NextResponse.json({ error: 'Memória não encontrada.' }, { status: 404 })
  if (moment.is_locked && moment.unlock_at && new Date(moment.unlock_at).getTime() > Date.now()) {
    return NextResponse.json({ error: 'Esta cápsula ainda está fechada.' }, { status: 423 })
  }

  const { data, error } = await supabase.from('moment_notes')
    .insert({ moment_id: id, author_name: authorName, content })
    .select('id, moment_id, author_name, content, created_at')
    .single()
  if (error) return NextResponse.json({ error: 'Não foi possível guardar o bilhete.' }, { status: 502 })
  return NextResponse.json({ note: data }, { status: 201 })
}
