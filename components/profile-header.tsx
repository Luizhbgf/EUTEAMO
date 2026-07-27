import Image from 'next/image'
import { Camera } from 'lucide-react'
import { PROFILE } from '@/lib/moments'
import { FollowButton } from '@/components/follow-button'

function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <span className="font-semibold text-foreground">{value}</span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  )
}

export function ProfileHeader() {
  return (
    <header className="px-4 pt-6">
      <div className="flex items-center gap-5">
        <div className="relative shrink-0">
          <div className="rounded-full bg-gradient-to-tr from-primary via-chart-2 to-accent p-[3px]">
            <div className="overflow-hidden rounded-full bg-card p-[2px]">
              <Image
                src={PROFILE.avatar || "/placeholder.svg"}
                alt="Foto de perfil"
                width={96}
                height={96}
                className="size-20 rounded-full object-cover sm:size-24"
                priority
              />
            </div>
          </div>
        </div>

        <div className="flex flex-1 justify-around">
          <Stat value={PROFILE.posts} label="momentos" />
          <Stat value={PROFILE.followers} label="amor" />
          <Stat value={PROFILE.following} label="nós dois" />
        </div>
      </div>

      <div className="mt-4">
        <h1 className="font-serif text-2xl text-foreground">{PROFILE.displayName}</h1>
        <p className="text-sm text-muted-foreground">@{PROFILE.username}</p>
        <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-foreground text-pretty">
          {PROFILE.bio}
        </p>
      </div>

      <FollowButton />

      <div className="mt-3 flex items-center justify-center gap-2 rounded-2xl bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground">
        <Camera className="size-4" aria-hidden="true" />
        Nosso feed favorito do mundo inteiro
      </div>
    </header>
  )
}
