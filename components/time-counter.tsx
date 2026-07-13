'use client'

import { useEffect, useState } from 'react'
import { Heart } from 'lucide-react'
import { RELATIONSHIP_START } from '@/lib/moments'

type Elapsed = {
  days: number
  hours: number
  minutes: number
  seconds: number
}

function getElapsed(): Elapsed {
  const diff = Math.max(0, Date.now() - RELATIONSHIP_START.getTime())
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
    <div className="flex min-w-14 flex-col items-center">
      <span className="font-serif text-3xl leading-none text-primary tabular-nums">
        {value}
      </span>
      <span className="mt-1 text-[0.7rem] uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
    </div>
  )
}

export function TimeCounter() {
  const [elapsed, setElapsed] = useState<Elapsed | null>(null)

  useEffect(() => {
    setElapsed(getElapsed())
    const timer = setInterval(() => setElapsed(getElapsed()), 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <section className="mx-4 rounded-3xl border border-border bg-card p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-center gap-2">
        <Heart className="size-4 fill-primary text-primary" aria-hidden="true" />
        <h2 className="font-serif text-xl text-foreground">Conhecemos há</h2>
        <Heart className="size-4 fill-primary text-primary" aria-hidden="true" />
      </div>
      <div className="flex items-start justify-center gap-3 sm:gap-5">
        <Unit value={elapsed?.days ?? 0} label="dias" />
        <span className="font-serif text-2xl text-muted-foreground">:</span>
        <Unit value={elapsed?.hours ?? 0} label="horas" />
        <span className="font-serif text-2xl text-muted-foreground">:</span>
        <Unit value={elapsed?.minutes ?? 0} label="min" />
        <span className="font-serif text-2xl text-muted-foreground">:</span>
        <Unit value={elapsed?.seconds ?? 0} label="seg" />
      </div>
      <p className="mt-4 text-center text-sm text-muted-foreground text-pretty">
        E contando cada segundo ao seu lado
      </p>
    </section>
  )
}
