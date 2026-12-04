import { randomUUID } from 'node:crypto'
import { NextResponse } from 'next/server'
import { getAdminProfile } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase/admin'

const categories = ['encontros', 'viagens', 'cotidiano', 'marcos', 'cultura', 'cartas', 'jogos'] as const

export async function POST(request: Request) {
  if (!(await getAdminProfile())) return NextResponse.json({ error: 'Apenas administradores podem adicionar memórias.' }, { status: 403 })
  const contentLength = Number(request.headers.get('content-length'))
  if (Number.isFinite(contentLength) && contentLength > 700 * 1024) {
    return NextResponse.json({ error: 'O envio precisa ter até 700 KB.' }, { status: 413 })
  }

  const form = await request.formData()
  const file = form.get('photo')
  const title = String(form.get('title') ?? '').trim()
  const caption = String(form.get('caption') ?? '').trim()
  const location = String(form.get('location') ?? '').trim()
  const momentDate = String(form.get('moment_date') ?? '')
  const category = String(form.get('category') ?? '')
  const unlockAtInput = String(form.get('unlock_at') ?? '')
  const isLocked = form.get('is_locked') === 'true'

  if (!(file instanceof File) || !['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(file.type)) {
    return NextResponse.json({ error: 'Escolha uma foto JPG, PNG, WebP ou AVIF.' }, { status: 400 })
  }
  if (file.size > 500 * 1024) return NextResponse.json({ error: 'A foto precisa ter até 500 KB depois da compressão.' }, { status: 413 })
  if (!title || title.length > 160 || caption.length > 4000 || location.length > 180) {
    return NextResponse.json({ error: 'Revise o título, a legenda e o local.' }, { status: 400 })
  }
  const parsedMomentDate = new Date(`${momentDate}T12:00:00.000Z`)
  const validMomentDate = !Number.isNaN(parsedMomentDate.getTime()) && parsedMomentDate.toISOString().slice(0, 10) === momentDate
  if (!validMomentDate || !categories.includes(category as (typeof categories)[number])) {
    return NextResponse.json({ error: 'A data ou a categoria é inválida.' }, { status: 400 })
  }

  let unlockAt: string | null = null
  if (isLocked) {
    const parsed = new Date(unlockAtInput)
    if (!unlockAtInput || Number.isNaN(parsed.getTime()) || parsed.getTime() <= Date.now()) {
      return NextResponse.json({ error: 'Escolha uma data futura para a cápsula.' }, { status: 400 })
    }
    unlockAt = parsed.toISOString()
  }

  const supabase = createAdminClient()
  const extension = file.type === 'image/jpeg' ? 'jpg' : file.type.split('/')[1]
  const objectPath = `${new Date().getUTCFullYear()}/${randomUUID()}.${extension}`
  const upload = await supabase.storage.from('moments-photos').upload(objectPath, file, {
    contentType: file.type,
    cacheControl: '31536000',
    upsert: false,
  })
  if (upload.error) return NextResponse.json({ error: 'Não foi possível guardar a foto.' }, { status: 502 })

  const insert = await supabase.from('moments').insert({
    title,
    caption,
    location,
    moment_date: momentDate,
    image_url: objectPath,
    category: category as (typeof categories)[number],
    is_locked: isLocked,
    unlock_at: unlockAt,
  }).select('id, title, caption, location, moment_date, image_url, category, is_locked, unlock_at, created_at').single()

  if (insert.error) {
    await supabase.storage.from('moments-photos').remove([objectPath])
    return NextResponse.json({ error: 'Não foi possível registrar este momento.' }, { status: 502 })
  }

  const photo = isLocked ? null : await supabase.storage.from('moments-photos').createSignedUrl(objectPath, 60 * 60 * 24 * 30)
  return NextResponse.json({
    moment: {
      ...insert.data,
      title: isLocked ? 'Uma lembrança guardada' : insert.data.title,
      caption: isLocked ? '' : insert.data.caption,
      location: isLocked ? '' : insert.data.location,
      image_url: photo?.data?.signedUrl ?? null,
      notes: [],
    },
  }, { status: 201 })
}
