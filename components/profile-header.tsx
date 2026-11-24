import Image from 'next/image'
import { Camera } from 'lucide-react'
import { PROFILE } from '@/lib/moments'
import { FollowButton } from '@/components/follow-button'

function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="font-serif text-2xl leading-none text-foreground">{value}</span>
      <span className="font-sans text-[0.62rem] uppercase tracking-[0.16em] text-muted-foreground">{label}</span>
    </div>
  )
}

export function ProfileHeader() {
  return (
    <header className="grid gap-8 py-10 sm:grid-cols-[1fr_1.15fr] sm:items-center sm:gap-12 sm:py-16" data-reveal>
      <div className="relative mx-auto w-full max-w-xs sm:mx-0 sm:max-w-none">
        <div className="photo-frame relative aspect-[4/3] overflow-hidden bg-secondary">
          <Image
            src={PROFILE.avatar}
            alt="Foto de perfil"
            fill
            sizes="(max-width: 640px) 90vw, 340px"
            className="object-cover"
            priority
          />
        </div>
        <span className="absolute -bottom-3 right-0 bg-background px-3 py-1 font-sans text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground">
          Nosso retrato favorito
        </span>
      </div>

      <div className="flex flex-col items-start">
        <p className="font-sans text-[0.65rem] uppercase tracking-[0.24em] text-primary">@{PROFILE.username}</p>
        <h1 className="mt-3 font-serif text-5xl leading-[0.92] tracking-tight text-foreground sm:text-6xl">
          {PROFILE.displayName}
        </h1>
        <p className="mt-5 max-w-sm whitespace-pre-line text-[0.9rem] leading-7 text-muted-foreground text-pretty">
          {PROFILE.bio}
        </p>

        <div className="mt-7 flex w-full gap-8 border-y border-border/80 py-4">
          <Stat value={PROFILE.posts} label="momentos" />
          <Stat value={PROFILE.followers} label="amor" />
          <Stat value={PROFILE.following} label="nós dois" />
        </div>

        <FollowButton />
        <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
          <Camera className="size-3.5 text-primary" aria-hidden="true" />
          Um lugar para guardar o que importa.
        </p>
      </div>
    </header>
  )
}
