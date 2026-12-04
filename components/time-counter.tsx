'use client'

import { useEffect, useState } from 'react'
import { Heart } from 'lucide-react'

type Elapsed = {
  days: number
  hours: number
  minutes: number
  seconds: number
}

function getElapsed(sinceMonth: string): Elapsed {
  const [year, month] = sinceMonth.split('-').map(Number)
  const start = new Date(year, month - 1, 1)
  const diff = Math.max(0, Date.now() - start.getTime())
  const seconds = Math.floor(diff / 1000)
  return {
    days: Math.floor(seconds / 86400),
    hours: Math.floor((seconds % 86400) / 3600),
    minutes: Math.floor((seconds % 3600) / 60),
    seconds: seconds % 60,
  }
}

function Unit({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex min-w-12 flex-col items-center sm:min-w-16">
      <span className="font-serif text-3xl leading-none tabular-nums text-foreground sm:text-4xl">
        {value}
      </span>
      <span className="mt-2 font-sans text-[0.6rem] uppercase tracking-[0.18em] text-muted-foreground">
        {label}
      </span>
    </div>
  )
}

export function TimeCounter({ sinceMonth }: { sinceMonth: string }) {
  const [elapsed, setElapsed] = useState<Elapsed | null>(null)

  useEffect(() => {
    const initial = window.setTimeout(() => setElapsed(getElapsed(sinceMonth)), 0)
    const timer = setInterval(() => setElapsed(getElapsed(sinceMonth)), 1000)
    return () => {
      window.clearTimeout(initial)
      clearInterval(timer)
    }
  }, [sinceMonth])

  return (
    <section className="border-y border-border/80 py-7 sm:py-9" aria-label="Tempo juntos" data-reveal>
      <div className="mb-5 flex items-center justify-center gap-2">
        <Heart className="size-3.5 fill-primary text-primary" aria-hidden="true" />
        <h2 className="font-sans text-[0.65rem] uppercase tracking-[0.22em] text-muted-foreground">Juntos há</h2>
        <Heart className="size-3.5 fill-primary text-primary" aria-hidden="true" />
      </div>
      <div className="flex items-start justify-center gap-2 sm:gap-5" aria-live="off">
        <Unit value={elapsed?.days ?? 0} label="dias" />
        <span className="pt-1 font-serif text-2xl text-accent">:</span>
        <Unit value={elapsed?.hours ?? 0} label="horas" />
        <span className="pt-1 font-serif text-2xl text-accent">:</span>
        <Unit value={elapsed?.minutes ?? 0} label="minutos" />
        <span className="pt-1 font-serif text-2xl text-accent">:</span>
        <Unit value={elapsed?.seconds ?? 0} label="segundos" />
      </div>
      <p className="mt-5 text-center font-serif text-lg italic text-muted-foreground">
        E ainda parece o começo.
      </p>
    </section>
  )
}
