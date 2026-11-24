'use client'

import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Heart, Mail, X } from 'lucide-react'
import { POEM } from '@/lib/poem'

export function LoveLetter() {
  const [open, setOpen] = useState(false)
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null)

  useEffect(() => {
    setPortalRoot(document.body)
  }, [])

  return (
    <section aria-label="Cartinha" className="py-10 sm:py-14" data-reveal>
      <div className="grid gap-6 border-y border-border/80 py-8 sm:grid-cols-[1fr_auto] sm:items-center sm:py-10">
        <div>
          <p className="font-sans text-[0.62rem] uppercase tracking-[0.22em] text-primary">Para ler devagar</p>
          <h2 className="mt-3 font-serif text-4xl leading-tight text-foreground sm:text-5xl">
            Guardei algumas palavras para você.
          </h2>
          <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
            Uma carta pequena, com tudo aquilo que nem sempre cabe nas fotografias.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group flex min-h-14 items-center justify-center gap-3 border border-primary px-6 py-4 text-sm font-medium text-primary transition-colors duration-300 hover:bg-primary hover:text-primary-foreground"
          aria-label="Abrir cartinha"
        >
          <Mail className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5" aria-hidden="true" />
          Abrir a carta
        </button>
      </div>

      {open && portalRoot && createPortal(
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/45 p-4 animate-in fade-in duration-300"
          role="dialog"
          aria-modal="true"
          aria-label={POEM.title}
          onClick={() => setOpen(false)}
        >
          <div
            className="relative max-h-[85vh] w-full max-w-lg overflow-y-auto border border-border bg-background px-7 py-12 shadow-xl animate-in fade-in zoom-in-95 duration-500 sm:px-12"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute right-5 top-5 text-muted-foreground transition-colors hover:text-foreground"
              aria-label="Fechar cartinha"
            >
              <X className="size-5" aria-hidden="true" />
            </button>

            <div className="mb-8 flex flex-col items-center gap-3 text-center">
              <Heart className="size-4 fill-primary text-primary" aria-hidden="true" />
              <h3 className="font-serif text-4xl leading-tight text-foreground text-balance">{POEM.title}</h3>
              <span className="font-sans text-[0.6rem] uppercase tracking-[0.2em] text-muted-foreground">Com carinho, para você</span>
            </div>

            <div className="flex flex-col gap-6">
              {POEM.stanzas.map((stanza, stanzaIndex) => (
                <div key={stanzaIndex} className="flex flex-col gap-1">
                  {stanza.map((line, lineIndex) => (
                    <p key={lineIndex} className="font-serif text-xl leading-relaxed text-foreground text-pretty">
                      {line}
                    </p>
                  ))}
                </div>
              ))}
            </div>

            <p className="mt-9 border-t border-border pt-5 text-center font-serif text-xl italic text-primary">Com todo o meu amor</p>
          </div>
        </div>,
        portalRoot,
      )}
    </section>
  )
}
