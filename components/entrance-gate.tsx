'use client'

import { useState } from 'react'
import { Heart } from 'lucide-react'

const TAUNTS = [
  'Não',
  'Tem certeza?',
  'Pensa de novo...',
  'Sério mesmo?',
  'Ah, vai...',
  'Não vale!',
  'Me pega então',
  'Tá difícil, né?',
  'Desiste disso',
  'Só clica no Sim',
]

export function EntranceGate({ onEnter }: { onEnter: () => void }) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null)
  const [step, setStep] = useState(0)

  function dodge() {
    if (typeof window === 'undefined') return
    const width = window.innerWidth
    const height = window.innerHeight
    const buttonWidth = 170
    const buttonHeight = 64
    const x = Math.max(16, Math.min(width - buttonWidth - 16, Math.random() * (width - buttonWidth)))
    const y = Math.max(16, Math.min(height - buttonHeight - 16, Math.random() * (height - buttonHeight)))
    setPos({ x, y })
    setStep((current) => Math.min(current + 1, TAUNTS.length - 1))
  }

  const yesScale = 1 + step * 0.1

  return (
    <main className="fixed inset-0 z-50 flex items-center justify-center overflow-x-hidden overflow-y-auto bg-background px-6 py-6">
      <section className="my-auto w-full max-w-lg border-y border-border/80 py-12 text-center sm:py-16">
        <p className="font-sans text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground">Uma lembrança começa aqui</p>
        <Heart className="mx-auto mt-8 size-5 fill-primary text-primary" aria-hidden="true" />
        <h1 className="mt-5 font-serif text-5xl leading-[0.95] tracking-tight text-foreground text-balance sm:text-6xl">
          Quer entrar no nosso cantinho?
        </h1>
        <p className="mx-auto mt-5 max-w-xs text-sm leading-6 text-muted-foreground text-pretty">
          Guardei aqui alguns pedaços dos dias que são só nossos.
        </p>

        {step > 0 && (
          <p className="mt-4 text-sm text-primary">
            O botão do &quot;Não&quot; está um pouco tímido hoje.
          </p>
        )}

        <div className="relative mt-9 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onEnter}
            style={{ transform: `scale(${yesScale})` }}
            className="border border-primary bg-primary px-7 py-3 text-sm font-medium tracking-wide text-primary-foreground transition-all duration-500 hover:bg-primary/90"
          >
            Sim, quero entrar
          </button>
          <button
            type="button"
            onPointerEnter={dodge}
            onPointerDown={(event) => {
              event.preventDefault()
              dodge()
            }}
            onClick={dodge}
            style={pos ? { position: 'fixed', left: pos.x, top: pos.y } : undefined}
            className="border border-border bg-background px-7 py-3 text-sm font-medium text-muted-foreground transition-colors duration-300 hover:text-foreground"
          >
            {TAUNTS[step]}
          </button>
        </div>
      </section>
    </main>
  )
}
