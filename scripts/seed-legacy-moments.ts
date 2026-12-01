import { readFile, stat } from 'node:fs/promises'
import { basename, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { loadEnvConfig } from '@next/env'
import { createClient } from '@supabase/supabase-js'
import sharp from 'sharp'
import type { Database } from '../lib/supabase/database'

loadEnvConfig(process.cwd(), process.env.NODE_ENV !== 'production')

const supabaseUrl = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY
if (!supabaseUrl || !serviceKey) throw new Error('Configure SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY antes de migrar as memórias.')

const supabase = createClient<Database>(supabaseUrl, serviceKey, { auth: { persistSession: false } })

type LegacyNote = { author: string; text: string }
type LegacyMoment = { id: number; caption: string; location: string; image: string; comments: LegacyNote[] }
type LegacyMomentsModule = { MOMENTS: LegacyMoment[] }
type LegacyPoemModule = { POEM: { title: string; stanzas: string[][] } }

const momentTitles: Record<number, string> = {
  1: 'Uma flor para você',
  2: 'Meu lugar preferido',
  3: 'O abraço que muda o dia',
  4: 'A marca de um beijo',
  5: 'Uma noite que ganhou outro nome',
  6: 'Rir de tudo e de nada',
  7: 'Noite de jogos',
  8: 'Nosso mundo em papel',
  9: 'Nossa parceira de descobertas',
  10: 'A primeira foto no CCBB',
}
const momentDate = '2023-05-20'

async function migrateMemory(input: {
  title: string
  caption: string
  location: string
  category: Database['public']['Tables']['moments']['Insert']['category']
  photoPath: string
  notes: { author: string; text: string }[]
}) {
  const objectPath = `legacy/${input.category}-${basename(input.photoPath).replace(/[^a-zA-Z0-9._-]/g, '-')}`
  const existing = await supabase.from('moments').select('id').eq('image_url', objectPath).maybeSingle()
  if (existing.error) throw existing.error
  if (existing.data) {
    process.stdout.write(`Já migrado: ${input.title}\n`)
    return
  }

  const localPath = join(process.cwd(), 'public', input.photoPath.replace(/^\//, ''))
  const original = await readFile(localPath)
  const optimized = await sharp(original).rotate().resize({ width: 2000, height: 2000, fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 82, mozjpeg: true }).toBuffer()
  const upload = await supabase.storage.from('moments-photos').upload(objectPath, new Blob([new Uint8Array(optimized)], { type: 'image/jpeg' }), {
    contentType: 'image/jpeg',
    cacheControl: '31536000',
    upsert: false,
  })
  if (upload.error) throw upload.error

  const inserted = await supabase.from('moments').insert({
    title: input.title,
    caption: input.caption,
    location: input.location,
    moment_date: momentDate,
    image_url: objectPath,
    category: input.category,
  }).select('id').single()
  if (inserted.error) {
    await supabase.storage.from('moments-photos').remove([objectPath])
    throw inserted.error
  }

  if (input.notes.length) {
    const noteRows = input.notes.map((note) => ({
      moment_id: inserted.data.id,
      author_name: note.author.toLowerCase() === 'você' ? 'Meu amor' : 'Você',
      content: note.text,
    }))
    const savedNotes = await supabase.from('moment_notes').insert(noteRows)
    if (savedNotes.error) throw savedNotes.error
  }
  process.stdout.write(`Migrado: ${input.title} (${Math.round(optimized.byteLength / 1024)} KB)\n`)
}

async function migrateCoverImage() {
  const storage = supabase.storage.from('moments-photos')
  const { data: objects, error: listError } = await storage.list('profile', { search: 'couple-cover.jpg' })
  if (listError) throw listError
  if (objects?.some((object) => object.name === 'couple-cover.jpg')) return

  const original = await readFile(join(process.cwd(), 'public', 'photos', 'perfil.jpeg'))
  const optimized = await sharp(original).rotate().resize({ width: 1800, height: 1800, fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 82, mozjpeg: true }).toBuffer()
  const upload = await storage.upload('profile/couple-cover.jpg', new Blob([new Uint8Array(optimized)], { type: 'image/jpeg' }), {
    contentType: 'image/jpeg',
    cacheControl: '31536000',
    upsert: false,
  })
  if (upload.error) throw upload.error
  process.stdout.write(`Retrato de capa migrado (${Math.round(optimized.byteLength / 1024)} KB)\n`)
}

async function loadLegacySource<T extends object>(filePath: string): Promise<T> {
  const sourcePath = join(process.cwd(), filePath)
  try {
    await stat(sourcePath)
  } catch {
    throw new Error(`A fonte legada ${filePath} não está disponível. Para uma nova importação, restaure as fontes e fotos originais em um ambiente privado.`)
  }
  const moduleValue: unknown = await import(pathToFileURL(sourcePath).href)
  if (typeof moduleValue !== 'object' || moduleValue === null) throw new Error(`A fonte ${filePath} não contém dados válidos.`)
  return moduleValue as T
}

async function main() {
  const legacyTitles = [...Object.values(momentTitles), 'O Nosso Abrigo']
  const [existing, coverObjects] = await Promise.all([
    supabase.from('moments').select('title').in('title', legacyTitles),
    supabase.storage.from('moments-photos').list('profile', { search: 'couple-cover.jpg' }),
  ])
  if (existing.error) throw existing.error
  if (coverObjects.error) throw coverObjects.error
  if (existing.data.length === legacyTitles.length && coverObjects.data.some((object) => object.name === 'couple-cover.jpg')) {
    process.stdout.write('As memórias legadas e o retrato de capa já estão migrados.\n')
    return
  }

  const { MOMENTS } = await loadLegacySource<LegacyMomentsModule>('lib/moments.ts')
  const { POEM } = await loadLegacySource<LegacyPoemModule>('lib/poem.ts')
  for (const moment of MOMENTS) {
    await migrateMemory({
      title: momentTitles[moment.id],
      caption: moment.caption,
      location: moment.location,
      category: moment.id === 7 ? 'jogos' : moment.id === 9 ? 'cultura' : moment.id === 5 || moment.id === 6 || moment.id === 10 ? 'encontros' : 'cotidiano',
      photoPath: moment.image,
      notes: moment.comments,
    })
  }

  await migrateMemory({
    title: POEM.title,
    caption: POEM.stanzas.map((stanza) => stanza.join('\n')).join('\n\n'),
    location: 'Uma carta para você',
    category: 'cartas',
    photoPath: '/photos/ilustracao.jpeg',
    notes: [],
  })
  await migrateCoverImage()

  process.stdout.write(`\nAs datas legadas foram registradas como ${momentDate}, pois os dados antigos guardavam apenas rótulos como “Recentemente”.\n`)
}

main().catch((error: unknown) => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`)
  process.exitCode = 1
})
