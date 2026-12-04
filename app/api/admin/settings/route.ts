import { NextResponse } from 'next/server'
import { getAdminProfile } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase/admin'
import type { Database } from '@/lib/supabase/database'

type SettingsUpdate = Database['public']['Tables']['site_settings']['Update']
const limits: Record<string, number> = {
  proposal_title: 160,
  proposal_intro: 1200,
  proposal_detail: 2400,
  yes_label: 80,
  no_label: 80,
  yes_message: 1200,
  later_message: 1200,
  spotify_playlist_url: 500,
  signature: 120,
}

export async function PATCH(request: Request) {
  if (!(await getAdminProfile())) return NextResponse.json({ error: 'Apenas administradores podem editar o site.' }, { status: 403 })
  const contentLength = Number(request.headers.get('content-length'))
  if (Number.isFinite(contentLength) && contentLength > 64 * 1024) return NextResponse.json({ error: 'Solicitação muito grande.' }, { status: 413 })
  let input: unknown
  try { input = await request.json() } catch { return NextResponse.json({ error: 'Dados inválidos.' }, { status: 400 }) }
  if (typeof input !== 'object' || input === null) return NextResponse.json({ error: 'Dados inválidos.' }, { status: 400 })

  const update: SettingsUpdate = {}
  for (const [field, limit] of Object.entries(limits)) {
    const value = (input as Record<string, unknown>)[field]
    if (value !== undefined) {
      if (typeof value !== 'string' || value.trim().length < 1 || value.trim().length > limit) {
        return NextResponse.json({ error: `Revise o campo ${field.replaceAll('_', ' ')}.` }, { status: 400 })
      }
      ;(update as Record<string, unknown>)[field] = value.trim()
    }
  }
  const month = (input as Record<string, unknown>).since_month
  if (month !== undefined) {
    if (typeof month !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return NextResponse.json({ error: 'Informe o mês no formato AAAA-MM.' }, { status: 400 })
    update.since_month = month
  }
  if (!Object.keys(update).length) return NextResponse.json({ error: 'Nenhuma alteração foi enviada.' }, { status: 400 })
  if (update.spotify_playlist_url) {
    try {
      const url = new URL(update.spotify_playlist_url)
      if (url.protocol !== 'https:' || !['open.spotify.com', 'spotify.link'].includes(url.hostname)) throw new Error('invalid')
    } catch { return NextResponse.json({ error: 'Informe um link válido do Spotify.' }, { status: 400 }) }
  }

  update.updated_at = new Date().toISOString()
  const { error } = await createAdminClient().from('site_settings').update(update).eq('id', 1)
  if (error) return NextResponse.json({ error: 'Não foi possível salvar as alterações.' }, { status: 502 })
  return NextResponse.json({ ok: true })
}
