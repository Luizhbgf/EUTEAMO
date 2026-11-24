'use client'

import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import { Plus, X, Heart } from 'lucide-react'
import { STORIES } from '@/lib/moments'

export function StoriesBar() {
  const [activeId, setActiveId] = useState<number | null>(null)
  const [reacted, setReacted] = useState(false)
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null)

  useEffect(() => {
    setPortalRoot(document.body)
  }, [])

  const active = activeId !== null ? STORIES.find((s) => s.id === activeId) ?? null : null

  function openStory(id: number) {
    setReacted(false)
    setActiveId(id)
  }

  return (
    <section className="border-b border-border/80 py-6" aria-label="Fragmentos em destaque" data-reveal>
      <div className="flex gap-5 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="flex w-16 shrink-0 flex-col items-center gap-1">
          <button
            type="button"
            className="flex size-14 items-center justify-center rounded-full border border-border text-primary transition-colors duration-300 hover:bg-secondary"
            aria-label="Adicionar novo momento"
          >
            <Plus className="size-6" aria-hidden="true" />
          </button>
          <span className="w-full truncate text-center text-xs text-muted-foreground">Novo</span>
        </div>

        {STORIES.map((story) => (
          <div key={story.id} className="flex w-16 shrink-0 flex-col items-center gap-1">
            <button
              type="button"
              onClick={() => openStory(story.id)}
              className="rounded-full border border-border p-1 transition-colors duration-300 hover:border-primary"
              aria-label={`Ver story: ${story.label}`}
            >
              <div className="block overflow-hidden rounded-full bg-secondary">
                <Image
                  src={story.image || '/placeholder.svg'}
                  alt={story.label}
                  width={48}
                  height={48}
                  className="size-12 shrink-0 rounded-full object-cover"
                />
              </div>
            </button>
            <span className="w-full truncate text-center text-xs text-foreground">{story.label}</span>
          </div>
        ))}
      </div>

      {active && portalRoot && createPortal(
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/70 p-4 animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
          aria-label={active.label}
          onClick={() => setActiveId(null)}
        >
          <div
            className="relative max-h-[calc(100svh-2rem)] w-full max-w-sm overflow-hidden rounded-3xl bg-card shadow-xl animate-in zoom-in-95 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[4/5] max-h-[calc(100svh-2rem)] w-full">
              <Image
                src={active.image || '/placeholder.svg'}
                alt={active.label}
                fill
                sizes="(max-width: 480px) 100vw, 384px"
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => setActiveId(null)}
                className="absolute right-3 top-3 rounded-full bg-foreground/40 p-1.5 text-background transition-colors hover:bg-foreground/60"
                aria-label="Fechar story"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-foreground/70 to-transparent px-4 pb-4 pt-10">
                <span className="font-serif text-2xl text-background">{active.label}</span>
                <button
                  type="button"
                  onClick={() => setReacted((r) => !r)}
                  aria-pressed={reacted}
                  aria-label="Reagir com coração"
                >
                  <Heart
                    className={`size-8 transition-transform hover:scale-110 ${
                      reacted ? 'scale-110 fill-primary text-primary' : 'text-background'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>
          </div>
        </div>,
        portalRoot,
      )}
    </section>
  )
}
