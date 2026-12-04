'use client'

import { useState } from 'react'
import { Heart, Music2 } from 'lucide-react'
import type { Database } from '@/lib/supabase/database'

type Settings = Database['public']['Tables']['site_settings']['Row']

export function ProposalSection({ settings }: { settings: Settings }) {
  const [answer, setAnswer] = useState<'yes' | 'later' | null>(null)
  return (
    <section className="grid gap-8 border-b border-border/80 py-10 sm:grid-cols-[1fr_auto] sm:items-center sm:py-14" aria-labelledby="proposal-title" data-reveal>
      <div className="max-w-2xl">
        <p className="eyebrow text-primary">uma pergunta que guardo com carinho</p>
        <h2 id="proposal-title" className="mt-4 font-serif text-4xl leading-tight text-foreground text-balance sm:text-6xl">{settings.proposal_title}</h2>
        <p className="mt-5 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base">{settings.proposal_intro}</p>
        <p className="mt-4 max-w-xl font-serif text-xl italic leading-relaxed text-foreground">{settings.proposal_detail}</p>
        {answer && <p className="mt-5 border-l border-primary pl-4 text-sm leading-6 text-foreground" role="status">{answer === 'yes' ? settings.yes_message : settings.later_message}</p>}
      </div>
      <div className="flex flex-col gap-3 sm:min-w-56">
        <button type="button" onClick={() => setAnswer('yes')} className="flex min-h-12 items-center justify-center gap-2 bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"><Heart className="size-4" aria-hidden="true" />{settings.yes_label}</button>
        <button type="button" onClick={() => setAnswer('later')} className="min-h-12 border border-border px-5 py-3 text-sm text-foreground transition-colors hover:border-primary">{settings.no_label}</button>
        <a href={settings.spotify_playlist_url} target="_blank" rel="noreferrer" className="mt-2 inline-flex min-h-10 items-center justify-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground"><Music2 className="size-4" aria-hidden="true" />Nossa trilha no Spotify</a>
      </div>
    </section>
  )
}
