'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Heart, KeyRound } from 'lucide-react'
import { PinMemoryClues } from '@/components/pin-memory-clues'

export function EntranceGate() {
  const router = useRouter()
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const [noAttempts, setNoAttempts] = useState(0)

  function postponeEntry() {
    setNoAttempts((attempts) => attempts + 1)
  }

  async function enter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pin.length !== 4 || pending) return
    setPending(true)
    setError('')
    try {
      const response = await fetch('/api/access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      })
      if (!response.ok) {
        const result: unknown = await response.json()
        const message = typeof result === 'object' && result !== null && 'error' in result && typeof result.error === 'string'
          ? result.error
          : 'Não foi possível abrir o álbum.'
        setError(message)
        setPin('')
        return
      }
      router.refresh()
    } catch {
      setError('A conexão falhou. Tente novamente.')
    } finally {
      setPending(false)
    }
  }

  return (
    <main className="fixed inset-0 z-50 grid min-h-dvh place-items-center overflow-y-auto bg-background px-5 py-3 sm:py-10">
      <section className="my-auto w-full max-w-md border-y border-border px-2 py-4 text-center sm:py-16" aria-labelledby="gate-title">
        <p className="eyebrow">um arquivo particular</p>
        <Heart className="mx-auto mt-4 size-5 fill-primary text-primary" aria-hidden="true" />
        <h1 id="gate-title" className="mt-4 font-serif text-4xl leading-[0.98] tracking-tight text-foreground sm:mt-6 sm:text-6xl">
          Só nós sabemos o caminho.
        </h1>
        <p className="mx-auto mt-3 max-w-xs text-sm leading-6 text-muted-foreground sm:mt-5">
          Digite o nosso código para abrir estas lembranças.
        </p>
        <form onSubmit={enter} className="mx-auto mt-4 flex max-w-xs flex-col gap-3 sm:mt-9 sm:gap-4">
          <label htmlFor="album-pin" className="eyebrow">código de acesso</label>
          <div className="flex items-center justify-center gap-3">
            <KeyRound className="size-4 text-muted-foreground" aria-hidden="true" />
            <input
              id="album-pin"
              type="password"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{4}"
              maxLength={4}
              value={pin}
              onChange={(event) => setPin(event.target.value.replace(/\D/g, '').slice(0, 4))}
              aria-describedby={error ? 'pin-error' : undefined}
              aria-invalid={Boolean(error)}
              className="w-36 border-b border-border bg-transparent py-1 text-center font-mono text-2xl tracking-[0.5em] text-foreground outline-none focus:border-primary"
              autoFocus
              required
            />
          </div>
          {error && <p id="pin-error" role="alert" className="text-sm text-destructive">{error}</p>}
          <button type="submit" disabled={pin.length !== 4 || pending} className="mt-1 bg-primary px-6 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50">
            {pending ? 'Abrindo…' : 'Entrar no nosso cantinho'}
          </button>
        </form>
        <button type="button" onPointerEnter={postponeEntry} onFocus={postponeEntry} onClick={postponeEntry} aria-label="Não, voltar depois" className="mt-1 rounded-full px-3 py-2 text-xs text-muted-foreground transition-transform duration-300 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" style={{ transform: `translateX(${noAttempts % 2 ? 8 : -4}px)` }}>
          {noAttempts === 0 ? 'Não' : noAttempts < 3 ? 'Tem certeza?' : 'Eu espero você.'}
        </button>
        <PinMemoryClues />
      </section>
    </main>
  )
}
