import { NextResponse } from 'next/server'
import { getAdminProfile } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase/admin'

type RouteContext = { params: Promise<{ id: string }> }

export async function PATCH(request: Request, { params }: RouteContext) {
  const actor = await getAdminProfile()
  if (!actor) return NextResponse.json({ error: 'Apenas administradores podem alterar acessos.' }, { status: 403 })
  const { id } = await params
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: 'Conta inválida.' }, { status: 400 })
  let input: unknown
  try { input = await request.json() } catch { return NextResponse.json({ error: 'Papel inválido.' }, { status: 400 }) }
  const role = typeof input === 'object' && input !== null && 'role' in input ? input.role : null
  if (role !== 'admin' && role !== 'viewer') return NextResponse.json({ error: 'Papel inválido.' }, { status: 400 })
  const { data, error } = await createAdminClient().rpc('set_profile_role', {
    p_actor_id: actor.user.id,
    p_target_id: id,
    p_role: role,
  })
  if (error) {
    const message = error.code === '42501' ? error.message : 'Não foi possível alterar o acesso.'
    const status = error.code === '42501' ? 403 : 502
    return NextResponse.json({ error: message }, { status })
  }
  if (!data) return NextResponse.json({ error: 'A conta não foi encontrada.' }, { status: 404 })
  return NextResponse.json({ ok: true })
}
