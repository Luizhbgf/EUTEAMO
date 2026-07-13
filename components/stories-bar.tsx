import Image from 'next/image'
import { Plus } from 'lucide-react'
import { STORIES } from '@/lib/moments'

export function StoriesBar() {
  return (
    <section className="mt-5 border-y border-border py-4">
      <div className="flex gap-4 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="flex w-16 shrink-0 flex-col items-center gap-1">
          <button
            type="button"
            className="flex size-16 items-center justify-center rounded-full border-2 border-dashed border-primary/60 bg-secondary text-primary transition-transform hover:scale-105"
            aria-label="Adicionar novo momento"
          >
            <Plus className="size-6" aria-hidden="true" />
          </button>
          <span className="w-full truncate text-center text-xs text-muted-foreground">
            Novo
          </span>
        </div>

        {STORIES.map((story) => (
          <div key={story.id} className="flex w-16 shrink-0 flex-col items-center gap-1">
            <div className="rounded-full bg-gradient-to-tr from-primary via-chart-2 to-accent p-[2px]">
              <div className="rounded-full bg-card p-[2px]">
                <Image
                  src={story.image || "/placeholder.svg"}
                  alt={story.label}
                  width={56}
                  height={56}
                  className="size-14 rounded-full object-cover"
                />
              </div>
            </div>
            <span className="w-full truncate text-center text-xs text-foreground">
              {story.label}
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}
