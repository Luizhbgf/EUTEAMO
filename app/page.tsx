import { Heart } from 'lucide-react'
import { AppShell } from '@/components/app-shell'
import { ProfileHeader } from '@/components/profile-header'
import { StoriesBar } from '@/components/stories-bar'
import { TimeCounter } from '@/components/time-counter'
import { PostCard } from '@/components/post-card'
import { LoveLetter } from '@/components/love-letter'
import { MOMENTS } from '@/lib/moments'

export default function Page() {
  return (
    <AppShell>
    <main className="mx-auto min-h-screen max-w-md bg-card shadow-xl sm:my-6 sm:rounded-3xl sm:overflow-hidden">
      {/* top bar */}
      <div className="flex items-center justify-center border-b border-border py-3">
        <Heart className="mr-2 size-5 fill-primary text-primary" aria-hidden="true" />
        <span className="font-serif text-2xl text-foreground">Nossos Momentos</span>
      </div>

      <ProfileHeader />
      <div className="mt-5" />
      <TimeCounter />
      <StoriesBar />

      <section aria-label="Feed de momentos">
        {MOMENTS.map((moment, index) => (
          <PostCard key={moment.id} moment={moment} priority={index === 0} />
        ))}
      </section>

      <LoveLetter />

      <footer className="flex flex-col items-center gap-1 px-4 py-8 text-center">
        <Heart className="size-5 fill-primary text-primary" aria-hidden="true" />
        <p className="font-serif text-xl text-foreground">Feito com amor, só para você</p>
        <p className="text-sm text-muted-foreground text-pretty">
          Cada momento aqui é um pedacinho do quanto eu te amo.
        </p>
      </footer>
    </main>
    </AppShell>
  )
}
