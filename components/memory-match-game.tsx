'use client'

import { useEffect, useRef, useState } from 'react'
import { RotateCcw, Sparkles } from 'lucide-react'

type MemoryCard = { id: string; pair: string; label: string }
const memories: MemoryCard[] = [
  { id: 'meme-a', pair: 'meme', label: 'Meme' },
  { id: 'meme-b', pair: 'meme', label: 'Exposição de memes' },
  { id: 'place-a', pair: 'place', label: 'CCBB' },
  { id: 'place-b', pair: 'place', label: 'Centro Cultural Banco do Brasil' },
  { id: 'date-a', pair: 'date', label: '10/06' },
  { id: 'date-b', pair: 'date', label: 'Nosso primeiro encontro' },
]

function shuffledCards() {
  const result = [...memories]
  for (let index = result.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1))
    ;[result[index], result[other]] = [result[other], result[index]]
  }
  return result
}

export function MemoryMatchGame() {
  const [cards, setCards] = useState(memories)
  const [opened, setOpened] = useState<string[]>([])
  const [matched, setMatched] = useState<string[]>([])
  const [moves, setMoves] = useState(0)
  const [started, setStarted] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])

  function restart() {
    if (timer.current) clearTimeout(timer.current)
    setCards(shuffledCards())
    setOpened([])
    setMatched([])
    setMoves(0)
    setStarted(true)
  }

  function reveal(card: MemoryCard) {
    if (matched.includes(card.pair) || opened.includes(card.id) || opened.length === 2) return
    if (!started) {
      setCards(shuffledCards())
      setOpened([card.id])
      setStarted(true)
      return
    }
    const nextOpened = [...opened, card.id]
    setOpened(nextOpened)
    if (nextOpened.length < 2) return
    setMoves((count) => count + 1)
    const firstCard = cards.find((item) => item.id === nextOpened[0])
    if (firstCard?.pair === card.pair) {
      setMatched((pairs) => [...pairs, card.pair])
      setOpened([])
      return
    }
    timer.current = setTimeout(() => setOpened([]), 850)
  }

  const complete = matched.length === 3
  return (
    <section className="border-b border-border/80 py-12 sm:py-16" aria-labelledby="memory-game-title" data-reveal>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div><p className="eyebrow text-primary">um jogo só nosso</p><h2 id="memory-game-title" className="mt-3 font-serif text-4xl text-foreground sm:text-5xl">Duas pistas, uma lembrança</h2><p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground">Encontre os pares que contam como a nossa história começou: o lugar, o dia e aquele passeio.</p></div>
        <button type="button" onClick={restart} className="inline-flex min-h-10 items-center gap-2 border border-border px-4 py-2 text-xs text-foreground hover:border-primary"><RotateCcw className="size-3.5" aria-hidden="true" />Recomeçar</button>
      </div>
      <div className="mt-7 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3" role="group" aria-label="Cartas de memória">
        {cards.map((card, index) => {
          const faceUp = opened.includes(card.id) || matched.includes(card.pair)
          return <button key={card.id} type="button" onClick={() => reveal(card)} disabled={matched.includes(card.pair)} aria-pressed={faceUp} aria-label={`Carta ${index + 1}: ${faceUp ? card.label : 'memória virada'}`} className={`flex min-h-24 items-center justify-center border px-3 py-4 text-center text-sm transition-colors sm:min-h-28 sm:text-base ${faceUp ? 'border-primary bg-secondary text-foreground' : 'border-border bg-background text-muted-foreground hover:border-primary hover:text-foreground'}`}>
            {faceUp ? <span>{card.label}</span> : <span className="font-serif text-3xl" aria-hidden="true">?</span>}
          </button>
        })}
      </div>
      <div className="mt-4 flex min-h-8 items-center justify-between text-xs text-muted-foreground" aria-live="polite">
        <p>{complete ? <span className="inline-flex items-center gap-2 text-foreground"><Sparkles className="size-4 text-primary" aria-hidden="true" />Cada pista nos trouxe até aqui.</span> : `${matched.length} de 3 pares encontrados`}</p>
        <p>Tentativas: <span className="tabular-nums">{moves}</span></p>
      </div>
    </section>
  )
}
