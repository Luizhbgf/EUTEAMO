import { randomUUID } from 'node:crypto'
import { NextResponse } from 'next/server'
import { getAdminProfile } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase/admin'

const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif'])

export async function POST(request: Request) {
  if (!(await getAdminProfile())) return NextResponse.json({ error: 'Apenas administradores podem trocar a foto.' }, { status: 403 })
  const contentLength = Number(request.headers.get('content-length'))
  if (Number.isFinite(contentLength) && contentLength > 700 * 1024) return NextResponse.json({ error: 'A foto precisa ter até 500 KB.' }, { status: 413 })
  const form = await request.formData()
  const file = form.get('photo')
  if (!(file instanceof File) || !allowedTypes.has(file.type)) return NextResponse.json({ error: 'Escolha uma foto JPG, PNG, WebP ou AVIF.' }, { status: 400 })
  if (file.size < 1 || file.size > 500 * 1024) return NextResponse.json({ error: 'A foto precisa ter até 500 KB.' }, { status: 413 })
  const extension = file.type === 'image/jpeg' ? 'jpg' : file.type.split('/')[1]
  const path = `profile/${randomUUID()}.${extension}`
  const supabase = createAdminClient()
  const uploaded = await supabase.storage.from('moments-photos').upload(path, file, { contentType: file.type, cacheControl: '31536000', upsert: false })
  if (uploaded.error) return NextResponse.json({ error: 'Não foi possível guardar a foto.' }, { status: 502 })

  const { data: previous } = await supabase.from('site_settings').select('hero_image_path').eq('id', 1).maybeSingle()
  const { error } = await supabase.from('site_settings').update({ hero_image_path: path, updated_at: new Date().toISOString() }).eq('id', 1)
  if (error) {
    await supabase.storage.from('moments-photos').remove([path])
    return NextResponse.json({ error: 'Não foi possível atualizar a foto de capa.' }, { status: 502 })
  }
  if (previous?.hero_image_path && previous.hero_image_path !== 'profile/couple-cover.jpg') {
    await supabase.storage.from('moments-photos').remove([previous.hero_image_path])
  }
  const { data: signed } = await supabase.storage.from('moments-photos').createSignedUrl(path, 60 * 60 * 24 * 30)
  return NextResponse.json({ ok: true, imageUrl: signed?.signedUrl ?? null })
}
