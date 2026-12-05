'use client'

import { useState } from 'react'
import { Heart, LockKeyhole, MailOpen, Music2, Sparkles } from 'lucide-react'
import type { Database } from '@/lib/supabase/database'

type Settings = Database['public']['Tables']['site_settings']['Row']
type Answer = 'yes' | 'later' | null

const noButtonOffsets = [
  { x: 0, y: 0 },
  { x: 72, y: 0 },
  { x: 18, y: 24 },
  { x: 96, y: 18 },
  { x: 0, y: 28 },
]

export function ProposalSection({ settings }: { settings: Settings }) {
  const [revealed, setRevealed] = useState(false)
  const [answer, setAnswer] = useState<Answer>(null)
  const [noOffsetIndex, setNoOffsetIndex] = useState(0)
  const noOffset = noButtonOffsets[noOffsetIndex]

  function dodgeNoButton() {
    setNoOffsetIndex((index) => (index + 1) % noButtonOffsets.length)
  }

  return (
    <section className="border-b border-border/80 py-8 sm:py-10" data-reveal>
      <button
        type="button"
        aria-expanded={revealed}
        aria-controls={revealed ? 'proposal-content' : undefined}
        onClick={() => setRevealed((current) => !current)}
        className="group flex min-h-16 w-full items-center gap-4 text-left transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      >
        <span className="grid size-12 shrink-0 place-items-center border border-primary/50 text-primary transition-transform group-hover:rotate-[-8deg]">
          {revealed ? <MailOpen className="size-5" aria-hidden="true" /> : <LockKeyhole className="size-5" aria-hidden="true" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="eyebrow block text-primary">{revealed ? 'segredo revelado' : 'uma surpresa guardada'}</span>
          <span className="mt-1 block font-serif text-2xl text-foreground sm:text-3xl">
            {revealed ? 'Fechar o meu segredo' : 'Tem uma coisa especial para você'}
          </span>
        </span>
        <Sparkles className="size-5 shrink-0 text-primary transition-transform group-hover:rotate-12" aria-hidden="true" />
      </button>

      {revealed && (
        <div id="proposal-content" className="grid gap-8 pt-8 sm:grid-cols-[1fr_auto] sm:items-center sm:pt-10">
          <div className="max-w-2xl">
            <p className="eyebrow text-primary">uma pergunta que guardo com carinho</p>
            <h2 id="proposal-title" className="mt-4 font-serif text-4xl leading-tight text-foreground text-balance sm:text-6xl">{settings.proposal_title}</h2>
            <p className="mt-5 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base">{settings.proposal_intro}</p>
            <p className="mt-4 max-w-xl font-serif text-xl italic leading-relaxed text-foreground">{settings.proposal_detail}</p>
            {answer && <p className="mt-5 border-l border-primary pl-4 text-sm leading-6 text-foreground" role="status">{answer === 'yes' ? settings.yes_message : settings.later_message}</p>}
          </div>
          <div className="flex flex-col items-start gap-3 sm:min-w-56">
            <button type="button" onClick={() => setAnswer('yes')} className="flex min-h-12 w-full items-center justify-center gap-2 bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"><Heart className="size-4" aria-hidden="true" />{settings.yes_label}</button>
            <div className="relative min-h-20 w-full" aria-describedby="no-button-hint">
              <button
                type="button"
                onPointerEnter={dodgeNoButton}
                onPointerDown={(event) => {
                  event.preventDefault()
                  dodgeNoButton()
                }}
                onClick={() => setAnswer('later')}
                style={{ transform: `translate(${noOffset.x}px, ${noOffset.y}px)` }}
                className="absolute left-0 top-1 w-fit max-w-full border border-border px-4 py-3 text-sm text-foreground transition-transform duration-200 hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                {settings.no_label}
              </button>
              <span id="no-button-hint" className="sr-only">O botão não escapa do ponteiro. Com o teclado, você pode selecioná-lo normalmente.</span>
            </div>
            <a href={settings.spotify_playlist_url} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center justify-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground"><Music2 className="size-4" aria-hidden="true" />Nossa trilha no Spotify</a>
          </div>
        </div>
      )}
    </section>
  )
}
