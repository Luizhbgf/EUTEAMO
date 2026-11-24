import { Heart } from 'lucide-react'
import { AppShell } from '@/components/app-shell'
import { ProfileHeader } from '@/components/profile-header'
import { StoriesBar } from '@/components/stories-bar'
import { TimeCounter } from '@/components/time-counter'
import { PostCard } from '@/components/post-card'
import { LoveLetter } from '@/components/love-letter'
import { MOMENTS, RELATIONSHIP_START } from '@/lib/moments'

export default function Page() {
  return (
    <AppShell>
      <main className="mx-auto min-h-screen max-w-3xl bg-background px-5 sm:px-10">
        <div className="flex items-center justify-between border-b border-border/80 py-5" data-reveal>
          <span className="font-sans text-[0.65rem] uppercase tracking-[0.24em] text-muted-foreground">
            Um arquivo de nós dois
          </span>
          <Heart className="size-4 fill-primary text-primary" aria-hidden="true" />
          <span className="font-sans text-[0.65rem] uppercase tracking-[0.24em] text-muted-foreground">
            Desde {RELATIONSHIP_START.getFullYear()}
          </span>
        </div>

        <ProfileHeader />
        <TimeCounter />
        <StoriesBar />

        <section aria-label="Álbum de momentos" className="pt-10 sm:pt-16">
          <div className="mb-8 flex items-end justify-between border-b border-border/80 pb-4" data-reveal>
            <div>
              <p className="font-sans text-[0.65rem] uppercase tracking-[0.24em] text-primary">Capítulos da nossa história</p>
              <h2 className="mt-2 font-serif text-4xl leading-none text-foreground sm:text-5xl">Pequenas eternidades</h2>
            </div>
            <span className="pb-1 font-sans text-xs tabular-nums text-muted-foreground">01 — 10</span>
          </div>
          <div className="divide-y divide-border/80">
            {MOMENTS.map((moment, index) => (
              <PostCard key={moment.id} moment={moment} priority={index === 0} />
            ))}
          </div>
        </section>

        <LoveLetter />

        <footer className="flex flex-col items-center gap-3 border-t border-border/80 px-4 py-12 text-center" data-reveal>
          <Heart className="size-4 fill-primary text-primary" aria-hidden="true" />
          <p className="font-serif text-2xl text-foreground">Ainda escolheria você.</p>
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            Em todos os dias que já vieram — e em cada um dos que ainda faltam.
          </p>
        </footer>
      </main>
    </AppShell>
  )
}
