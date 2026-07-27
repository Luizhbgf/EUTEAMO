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

// posições decorativas dos coraçõezinhos flutuantes
const FLOATERS = [
  { left: '8%', top: '14%', size: 'size-6', delay: '0s' },
  { left: '82%', top: '10%', size: 'size-8', delay: '0.6s' },
  { left: '18%', top: '72%', size: 'size-7', delay: '1.2s' },
  { left: '70%', top: '78%', size: 'size-5', delay: '0.3s' },
  { left: '46%', top: '8%', size: 'size-5', delay: '0.9s' },
  { left: '90%', top: '52%', size: 'size-6', delay: '1.5s' },
  { left: '4%', top: '46%', size: 'size-5', delay: '0.4s' },
]

export function EntranceGate({ onEnter }: { onEnter: () => void }) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null)
  const [step, setStep] = useState(0)

  function dodge() {
    if (typeof window === 'undefined') return
    const w = window.innerWidth
    const h = window.innerHeight
    const bw = 170
    const bh = 64
    const x = Math.max(16, Math.min(w - bw - 16, Math.random() * (w - bw)))
    const y = Math.max(16, Math.min(h - bh - 16, Math.random() * (h - bh)))
    setPos({ x, y })
    setStep((s) => Math.min(s + 1, TAUNTS.length - 1))
  }

  const yesScale = 1 + step * 0.14

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-background px-6 text-center">
      {/* coraçõezinhos flutuantes decorativos */}
      {FLOATERS.map((f, i) => (
        <Heart
          key={i}
          aria-hidden="true"
          className={`pointer-events-none absolute ${f.size} animate-float fill-primary/30 text-primary/30`}
          style={{ left: f.left, top: f.top, animationDelay: f.delay }}
        />
      ))}

      <Heart className="size-16 animate-bounce fill-primary text-primary drop-shadow" aria-hidden="true" />

      <h1 className="mt-6 font-serif text-4xl text-foreground text-balance sm:text-5xl">
        Quer entrar no nosso cantinho?
      </h1>
      <p className="mt-3 max-w-xs text-muted-foreground text-pretty">
        Só tem um jeitinho de continuar... clica no Sim
      </p>

      {step > 0 && (
        <p className="mt-3 text-sm font-medium text-primary">
          O botão do &quot;Não&quot; some mesmo, viu? Não adianta correr atrás
        </p>
      )}

      <div className="relative mt-10 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={onEnter}
          style={{ transform: `scale(${yesScale})` }}
          className="rounded-full bg-primary px-8 py-3 text-lg font-semibold text-primary-foreground shadow-lg transition-transform duration-200 hover:brightness-105"
        >
          Sim!
        </button>

        <button
          type="button"
          onPointerEnter={dodge}
          onPointerDown={(e) => {
            e.preventDefault()
            dodge()
          }}
          onClick={dodge}
          style={pos ? { position: 'fixed', left: pos.x, top: pos.y } : undefined}
          className="z-50 rounded-full border border-border bg-card px-8 py-3 text-lg font-semibold text-foreground shadow-sm transition-all duration-200"
        >
          {TAUNTS[step]}
        </button>
      </div>
    </div>
  )
}
