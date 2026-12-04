'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Heart, LockKeyhole, Mail } from 'lucide-react'
import { MemoryMatchGame } from '@/components/memory-match-game'

type AuthMode = 'sign-in' | 'sign-up'

export function EntranceGate() {
  const router = useRouter()
  const [mode, setMode] = useState<AuthMode>('sign-in')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    setPending(true)
    setError('')
    setMessage('')
    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      })
      const result: unknown = await response.json()
      const details = typeof result === 'object' && result !== null ? result : {}
      if (!response.ok) {
        setError('error' in details && typeof details.error === 'string' ? details.error : 'Não foi possível continuar.')
        return
      }
      if (mode === 'sign-up' && 'confirmationRequired' in details && details.confirmationRequired) {
        setMessage('Confira sua caixa de entrada e confirme o e-mail para entrar. O link também pode chegar na pasta de spam.')
      } else {
        router.refresh()
      }
    } catch {
      setError('A conexão falhou. Tente novamente.')
    } finally {
      setPending(false)
    }
  }

  function changeMode(nextMode: AuthMode) {
    setMode(nextMode)
    setError('')
    setMessage('')
  }

  return (
    <main className="grid min-h-dvh place-items-center overflow-y-auto bg-background px-5 py-8 sm:py-12">
      <section className="w-full max-w-md border-y border-border px-2 py-8 text-center sm:py-12" aria-labelledby="gate-title">
        <p className="eyebrow">um arquivo particular</p>
        <Heart className="mx-auto mt-4 size-5 fill-primary text-primary" aria-hidden="true" />
        <h1 id="gate-title" className="mt-4 font-serif text-4xl leading-tight tracking-tight text-foreground sm:text-5xl">Só nós sabemos o caminho.</h1>
        <p className="mx-auto mt-4 max-w-xs text-sm leading-6 text-muted-foreground">Entre para abrir estas lembranças ou crie seu acesso pessoal.</p>
        <div className="mx-auto mt-7 flex max-w-xs border-b border-border" role="group" aria-label="Acesso à conta">
          <button type="button" aria-pressed={mode === 'sign-in'} onClick={() => changeMode('sign-in')} className={`flex-1 px-3 py-3 text-sm ${mode === 'sign-in' ? 'border-b border-primary text-foreground' : 'text-muted-foreground'}`}>Entrar</button>
          <button type="button" aria-pressed={mode === 'sign-up'} onClick={() => changeMode('sign-up')} className={`flex-1 px-3 py-3 text-sm ${mode === 'sign-up' ? 'border-b border-primary text-foreground' : 'text-muted-foreground'}`}>Criar conta</button>
        </div>
        <form onSubmit={submit} className="mx-auto mt-5 flex max-w-xs flex-col gap-4 text-left">
          {mode === 'sign-up' && <div><label htmlFor="auth-name" className="eyebrow">seu nome</label><input id="auth-name" className="form-control mt-2" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={80} required /></div>}
          <div><label htmlFor="auth-email" className="eyebrow">e-mail</label><div className="relative mt-2"><Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" /><input id="auth-email" type="email" className="form-control pl-10" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={254} required /></div></div>
          <div><label htmlFor="auth-password" className="eyebrow">senha</label><div className="relative mt-2"><LockKeyhole className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" /><input id="auth-password" type="password" className="form-control pl-10" autoComplete={mode === 'sign-up' ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} minLength={10} maxLength={128} required /></div><p className="mt-2 text-xs leading-5 text-muted-foreground">Use pelo menos 10 caracteres.</p></div>
          {error && <p role="alert" className="text-sm leading-6 text-destructive">{error}</p>}
          {message && <p role="status" className="text-sm leading-6 text-muted-foreground">{message}</p>}
          <button type="submit" disabled={pending} className="mt-1 flex min-h-11 items-center justify-center gap-2 bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-60">{pending ? 'Aguarde…' : mode === 'sign-in' ? 'Entrar no nosso cantinho' : 'Criar meu acesso'}</button>
        </form>
        <div className="mt-8 border-t border-border pt-2 text-left"><MemoryMatchGame /></div>
      </section>
    </main>
  )
}
