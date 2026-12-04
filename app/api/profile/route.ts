import { NextResponse } from 'next/server'
import { getCurrentProfile } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase/admin'

export async function PATCH(request: Request) {
  const account = await getCurrentProfile()
  if (!account) return NextResponse.json({ error: 'Entre novamente para continuar.' }, { status: 401 })

  let input: unknown
  try { input = await request.json() } catch { return NextResponse.json({ error: 'Confira o nome informado.' }, { status: 400 }) }
  const name = typeof input === 'object' && input !== null && 'display_name' in input && typeof input.display_name === 'string'
    ? input.display_name.trim()
    : ''
  if (name.length < 2 || name.length > 80) return NextResponse.json({ error: 'O nome deve ter entre 2 e 80 caracteres.' }, { status: 400 })

  const { error } = await createAdminClient().from('profiles').update({ display_name: name, updated_at: new Date().toISOString() }).eq('id', account.user.id)
  if (error) return NextResponse.json({ error: 'Não foi possível atualizar seu nome.' }, { status: 502 })
  return NextResponse.json({ ok: true })
}
