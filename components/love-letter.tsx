'use client'

import { useState } from 'react'
import { Heart, Mail, X } from 'lucide-react'
import { POEM } from '@/lib/poem'

export function LoveLetter() {
  const [open, setOpen] = useState(false)

  return (
    <section aria-label="Cartinha" className="px-4 py-6">
      <div className="flex flex-col items-center gap-3 rounded-3xl border border-border bg-secondary px-6 py-8 text-center">
        <Heart className="size-5 fill-primary text-primary" aria-hidden="true" />
        <h2 className="font-serif text-2xl text-foreground text-balance">
          Tenho uma cartinha pra você
        </h2>
        <p className="text-sm text-muted-foreground text-pretty">
          Clique no envelope para abrir e ler com carinho
        </p>

        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group mt-2 flex size-24 items-center justify-center rounded-2xl bg-card shadow-sm transition-transform duration-200 hover:-translate-y-1 hover:scale-105"
          aria-label="Abrir cartinha"
        >
          <Mail className="size-12 text-primary transition-transform group-hover:scale-110" aria-hidden="true" />
        </button>

        <span className="mt-1 text-xs uppercase tracking-wide text-muted-foreground">
          Toque para abrir
        </span>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4 animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
          aria-label={POEM.title}
          onClick={() => setOpen(false)}
        >
          <div
            className="relative max-h-[85vh] w-full max-w-md overflow-y-auto rounded-3xl bg-card p-8 shadow-xl animate-in zoom-in-95 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute right-4 top-4 text-muted-foreground transition-colors hover:text-foreground"
              aria-label="Fechar cartinha"
            >
              <X className="size-5" aria-hidden="true" />
            </button>

            <div className="mb-6 flex flex-col items-center gap-2 text-center">
              <Heart className="size-6 fill-primary text-primary" aria-hidden="true" />
              <h3 className="font-serif text-3xl text-foreground text-balance">{POEM.title}</h3>
            </div>

            <div className="space-y-5">
              {POEM.stanzas.map((stanza, i) => (
                <div key={i} className="space-y-1">
                  {stanza.map((line, j) => (
                    <p key={j} className="font-serif text-lg leading-relaxed text-foreground text-pretty">
                      {line}
                    </p>
                  ))}
                </div>
              ))}
            </div>

            <div className="mt-8 flex items-center justify-center gap-2 text-primary">
              <Heart className="size-4 fill-primary text-primary" aria-hidden="true" />
              <span className="font-serif text-xl">Com todo o meu amor</span>
              <Heart className="size-4 fill-primary text-primary" aria-hidden="true" />
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
