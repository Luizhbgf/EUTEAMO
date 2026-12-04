import { NextResponse } from 'next/server'
import { getAdminProfile } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase/admin'

export async function POST(request: Request) {
  if (!(await getAdminProfile())) return NextResponse.json({ error: 'Apenas administradores podem editar as cartas.' }, { status: 403 })
  const contentLength = Number(request.headers.get('content-length'))
  if (Number.isFinite(contentLength) && contentLength > 100 * 1024) return NextResponse.json({ error: 'Solicitação muito grande.' }, { status: 413 })
  let input: unknown
  try { input = await request.json() } catch { return NextResponse.json({ error: 'Dados inválidos.' }, { status: 400 }) }
  const fields = typeof input === 'object' && input !== null ? input : {}
  const title = 'title' in fields && typeof fields.title === 'string' ? fields.title.trim() : ''
  const body = 'body' in fields && typeof fields.body === 'string' ? fields.body.trim() : ''
  if (!title || title.length > 160 || !body || body.length > 12000) return NextResponse.json({ error: 'O título e o texto da carta são obrigatórios.' }, { status: 400 })
  const { data, error } = await createAdminClient().from('love_letters').insert({ title, body })
    .select('id, title, body, image_path, display_order, created_at, updated_at').single()
  if (error) return NextResponse.json({ error: 'Não foi possível salvar a carta.' }, { status: 502 })
  return NextResponse.json({ letter: data }, { status: 201 })
}
