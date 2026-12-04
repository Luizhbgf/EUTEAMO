import { NextResponse } from 'next/server'
import { getAdminProfile } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase/admin'

type RouteContext = { params: Promise<{ id: string }> }

export async function PATCH(request: Request, { params }: RouteContext) {
  if (!(await getAdminProfile())) return NextResponse.json({ error: 'Apenas administradores podem editar as cartas.' }, { status: 403 })
  const contentLength = Number(request.headers.get('content-length'))
  if (Number.isFinite(contentLength) && contentLength > 100 * 1024) return NextResponse.json({ error: 'Solicitação muito grande.' }, { status: 413 })
  const { id } = await params
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: 'Carta inválida.' }, { status: 400 })
  let input: unknown
  try { input = await request.json() } catch { return NextResponse.json({ error: 'Dados inválidos.' }, { status: 400 }) }
  const fields = typeof input === 'object' && input !== null ? input : {}
  const title = 'title' in fields && typeof fields.title === 'string' ? fields.title.trim() : ''
  const body = 'body' in fields && typeof fields.body === 'string' ? fields.body.trim() : ''
  if (!title || title.length > 160 || !body || body.length > 12000) return NextResponse.json({ error: 'O título e o texto da carta são obrigatórios.' }, { status: 400 })
  const { data, error } = await createAdminClient().from('love_letters').update({ title, body, updated_at: new Date().toISOString() }).eq('id', id)
    .select('id, title, body, image_path, display_order, created_at, updated_at').maybeSingle()
  if (error) return NextResponse.json({ error: 'Não foi possível atualizar a carta.' }, { status: 502 })
  if (!data) return NextResponse.json({ error: 'Carta não encontrada.' }, { status: 404 })
  return NextResponse.json({ letter: data })
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  if (!(await getAdminProfile())) return NextResponse.json({ error: 'Apenas administradores podem excluir cartas.' }, { status: 403 })
  const { id } = await params
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: 'Carta inválida.' }, { status: 400 })
  const { error, count } = await createAdminClient().from('love_letters').delete({ count: 'exact' }).eq('id', id)
  if (error) return NextResponse.json({ error: 'Não foi possível excluir a carta.' }, { status: 502 })
  if (!count) return NextResponse.json({ error: 'Carta não encontrada.' }, { status: 404 })
  return NextResponse.json({ ok: true })
}
