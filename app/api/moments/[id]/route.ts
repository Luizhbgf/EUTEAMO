import { randomUUID } from 'node:crypto'
import { NextResponse } from 'next/server'
import { getAdminProfile } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase/admin'
import type { MomentCategory } from '@/lib/moment-types'

const categories: MomentCategory[] = ['encontros', 'viagens', 'cotidiano', 'marcos', 'cultura', 'cartas', 'jogos']
type RouteContext = { params: Promise<{ id: string }> }

export async function PATCH(request: Request, { params }: RouteContext) {
  if (!(await getAdminProfile())) return NextResponse.json({ error: 'Apenas administradores podem editar memórias.' }, { status: 403 })
  const { id } = await params
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: 'Memória inválida.' }, { status: 400 })
  const contentLength = Number(request.headers.get('content-length'))
  if (Number.isFinite(contentLength) && contentLength > 700 * 1024) return NextResponse.json({ error: 'O envio precisa ter até 500 KB de foto.' }, { status: 413 })
  const form = await request.formData()
  const title = String(form.get('title') ?? '').trim()
  const caption = String(form.get('caption') ?? '').trim()
  const location = String(form.get('location') ?? '').trim()
  const momentDate = String(form.get('moment_date') ?? '')
  const category = String(form.get('category') ?? '')
  const file = form.get('photo')
  const hasFile = file instanceof File && file.size > 0
  if (hasFile && (!['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(file.type) || file.size > 500 * 1024)) {
    return NextResponse.json({ error: 'Escolha JPG, PNG, WebP ou AVIF com até 500 KB.' }, { status: 413 })
  }
  const parsedDate = new Date(`${momentDate}T12:00:00.000Z`)
  if (!title || title.length > 160 || caption.length > 4000 || location.length > 180 || Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== momentDate || !categories.includes(category as MomentCategory)) {
    return NextResponse.json({ error: 'Revise o título, a legenda, o local, a data e a categoria.' }, { status: 400 })
  }

  const supabase = createAdminClient()
  const { data: current, error: currentError } = await supabase.from('moments').select('image_url').eq('id', id).maybeSingle()
  if (currentError || !current) return NextResponse.json({ error: 'Memória não encontrada.' }, { status: 404 })
  let imagePath = current.image_url
  if (hasFile) {
    const extension = file.type === 'image/jpeg' ? 'jpg' : file.type.split('/')[1]
    imagePath = `${new Date().getUTCFullYear()}/${randomUUID()}.${extension}`
    const uploaded = await supabase.storage.from('moments-photos').upload(imagePath, file, { contentType: file.type, cacheControl: '31536000', upsert: false })
    if (uploaded.error) return NextResponse.json({ error: 'Não foi possível guardar a nova foto.' }, { status: 502 })
  }
  const { data, error } = await supabase.from('moments').update({ title, caption, location, moment_date: momentDate, category: category as MomentCategory, image_url: imagePath })
    .eq('id', id).select('id, title, caption, location, moment_date, image_url, category, is_locked, unlock_at, created_at').single()
  if (error) {
    if (hasFile) await supabase.storage.from('moments-photos').remove([imagePath])
    return NextResponse.json({ error: 'Não foi possível atualizar esta memória.' }, { status: 502 })
  }
  if (hasFile) await supabase.storage.from('moments-photos').remove([current.image_url])
  const unlockTime = data.unlock_at ? new Date(data.unlock_at).getTime() : 0
  const isLocked = data.is_locked && unlockTime > Date.now()
  const { data: signed } = isLocked ? { data: null } : await supabase.storage.from('moments-photos').createSignedUrl(imagePath, 60 * 60 * 24 * 30)
  return NextResponse.json({ moment: { ...data, title: isLocked ? 'Uma lembrança guardada' : data.title, caption: isLocked ? '' : data.caption, location: isLocked ? '' : data.location, image_url: signed?.signedUrl ?? null } })
}
