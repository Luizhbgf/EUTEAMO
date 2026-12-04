'use client'

import { useState } from 'react'
import { Heart, Mail, X } from 'lucide-react'

type Letter = { id: string; title: string; body: string }

export function LoveLetter({ letters, signature }: { letters: Letter[]; signature: string }) {
  const [active, setActive] = useState<Letter | null>(null)
  if (!letters.length) return null
  return <>
    <section aria-label="Cartas" className="py-10 sm:py-14" data-reveal>
      <div className="border-y border-border/80 py-8 sm:py-10">
        <div className="max-w-2xl"><p className="eyebrow text-primary">para ler devagar</p><h2 className="mt-3 font-serif text-4xl leading-tight text-foreground sm:text-5xl">Guardei algumas palavras para você.</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">Cartas pequenas, com tudo aquilo que nem sempre cabe nas fotografias.</p></div>
        <ul className="mt-7 grid gap-3 sm:grid-cols-2">{letters.map((letter) => <li key={letter.id}><button type="button" onClick={() => setActive(letter)} className="group flex min-h-16 w-full items-center justify-between gap-4 border border-border px-4 py-4 text-left transition-colors hover:border-primary"><span className="font-serif text-xl text-foreground">{letter.title}</span><Mail className="size-4 shrink-0 text-primary transition-transform group-hover:-translate-y-0.5" aria-hidden="true" /></button></li>)}</ul>
      </div>
    </section>
    {active && <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4" role="dialog" aria-modal="true" aria-labelledby="letter-title" onClick={() => setActive(null)}>
      <div className="relative max-h-[85dvh] w-full max-w-lg overflow-y-auto border border-border bg-background px-7 py-12 shadow-xl sm:px-12" onClick={(event) => event.stopPropagation()}>
        <button type="button" onClick={() => setActive(null)} className="absolute right-5 top-5 p-1 text-muted-foreground hover:text-foreground" aria-label="Fechar carta"><X className="size-5" aria-hidden="true" /></button>
        <div className="mb-8 flex flex-col items-center gap-3 text-center"><Heart className="size-4 fill-primary text-primary" aria-hidden="true" /><h3 id="letter-title" className="font-serif text-4xl leading-tight text-foreground text-balance">{active.title}</h3><span className="eyebrow">com carinho, para você</span></div>
        <p className="whitespace-pre-line font-serif text-xl leading-relaxed text-foreground text-pretty">{active.body}</p>
        <p className="mt-9 border-t border-border pt-5 text-center font-serif text-xl italic text-primary">{signature}</p>
      </div>
    </div>}
  </>
}
