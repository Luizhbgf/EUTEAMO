import Image from 'next/image'
import { Heart, LockKeyhole } from 'lucide-react'
import { AppShell } from '@/components/app-shell'
import { EntranceGate } from '@/components/entrance-gate'
import { LoveLetter } from '@/components/love-letter'
import { MomentFeed } from '@/components/moment-feed'
import { LockAlbumButton } from '@/components/lock-album-button'
import { TimeCounter } from '@/components/time-counter'
import { hasAlbumSession } from '@/lib/album-session'
import { RELATIONSHIP_START } from '@/lib/relationship'
import type { EditorialMoment, MomentNote } from '@/lib/moment-types'
import { createAdminClient } from '@/lib/supabase/admin'

export const dynamic = 'force-dynamic'

async function getMoments(): Promise<EditorialMoment[]> {
  const supabase = createAdminClient()
  const { data: rows, error } = await supabase.from('moments')
    .select('id, title, caption, location, moment_date, image_url, category, is_locked, unlock_at, created_at')
    .order('moment_date', { ascending: false })
    .order('created_at', { ascending: false })

  if (error) throw new Error('Não foi possível carregar as memórias do álbum.')
  if (!rows.length) return []

  const ids = rows.map((moment) => moment.id)
  const { data: notes } = await supabase.from('moment_notes')
    .select('id, moment_id, author_name, content, created_at')
    .in('moment_id', ids)
    .order('created_at', { ascending: true })
  const notesByMoment = new Map<string, MomentNote[]>()
  for (const note of notes ?? []) {
    const list = notesByMoment.get(note.moment_id) ?? []
    list.push(note)
    notesByMoment.set(note.moment_id, list)
  }

  return Promise.all(rows.map(async (moment) => {
    const locked = moment.is_locked && Boolean(moment.unlock_at) && new Date(moment.unlock_at as string).getTime() > Date.now()
    const image = locked ? null : await supabase.storage.from('moments-photos').createSignedUrl(moment.image_url, 60 * 60 * 24 * 30)
    return {
      ...moment,
      title: locked ? 'Uma lembrança guardada' : moment.title,
      caption: locked ? '' : moment.caption,
      location: locked ? '' : moment.location,
      image_url: image?.data?.signedUrl ?? null,
      notes: locked ? [] : notesByMoment.get(moment.id) ?? [],
    }
  }))
}

async function getCoverImage() {
  const supabase = createAdminClient()
  const { data } = await supabase.storage.from('moments-photos').createSignedUrl('profile/couple-cover.jpg', 60 * 60 * 24 * 30)
  return data?.signedUrl ?? null
}

export default async function Page() {
  if (!(await hasAlbumSession())) return <EntranceGate />
  const [moments, coverImage] = await Promise.all([getMoments(), getCoverImage()])
  const letterMoment = moments.find((moment) => moment.category === 'cartas' && Boolean(moment.caption))
  const letter = letterMoment ? { title: letterMoment.title, caption: letterMoment.caption } : null

  return (
    <AppShell>
      <main className="mx-auto min-h-screen max-w-5xl px-5 sm:px-10">
        <header className="flex items-center justify-between border-b border-border/80 py-5" data-reveal>
          <span className="eyebrow">um diário de nós dois</span>
          <Heart className="size-4 fill-primary text-primary" aria-hidden="true" />
          <div className="flex items-center gap-4"><span className="eyebrow">desde {RELATIONSHIP_START.getFullYear()}</span><LockAlbumButton /></div>
        </header>

        <section className="grid gap-8 py-10 sm:grid-cols-[0.82fr_1.18fr] sm:items-center sm:gap-14 sm:py-16" data-reveal>
          <div className="photo-frame relative mx-auto grid aspect-[4/3] w-full max-w-sm place-items-center overflow-hidden bg-secondary sm:max-w-none">
            {coverImage ? <Image src={coverImage} alt="Retrato do casal" fill priority sizes="(max-width: 640px) 90vw, 400px" className="object-cover" unoptimized /> : <Heart className="size-12 fill-primary/20 text-primary" aria-hidden="true" />}
            <span className="absolute bottom-3 left-3 flex items-center gap-2 bg-background/90 px-3 py-1.5 text-[0.6rem] uppercase tracking-[0.16em] text-foreground"><LockKeyhole className="size-3" aria-hidden="true" /> só nosso</span>
          </div>
          <div>
            <p className="eyebrow text-primary">um lugar para voltar</p>
            <h1 className="mt-4 max-w-xl font-serif text-6xl leading-[0.9] tracking-tight text-foreground sm:text-8xl">Nossos <span className="italic">dias.</span></h1>
            <p className="mt-6 max-w-md text-sm leading-7 text-muted-foreground sm:text-base">Um arquivo particular dos lugares, gestos e pequenos instantes que fizeram a nossa história.</p>
            <p className="mt-7 border-l border-primary/60 pl-4 font-serif text-xl italic text-foreground">O comum também merece ser lembrado.</p>
          </div>
        </section>

        <TimeCounter />
        <MomentFeed initialMoments={moments} />
        <LoveLetter letter={letter} />

        <footer className="flex flex-col items-center gap-3 border-t border-border/80 px-4 py-12 text-center" data-reveal>
          <Heart className="size-4 fill-primary text-primary" aria-hidden="true" />
          <p className="font-serif text-3xl text-foreground">Ainda escolheria você.</p>
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">Em todos os dias que já vieram — e em cada um dos que ainda faltam.</p>
        </footer>
      </main>
    </AppShell>
  )
}
