'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { LogOut, UserRound } from 'lucide-react'
import type { SiteProfile } from '@/lib/auth'

export function AccountControls({ profile }: { profile: SiteProfile }) {
  const router = useRouter()
  const [name, setName] = useState(profile.display_name)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function saveName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      const response = await fetch('/api/profile', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ display_name: name }) })
      const result: unknown = await response.json()
      const error = typeof result === 'object' && result !== null && 'error' in result && typeof result.error === 'string' ? result.error : 'Não foi possível salvar.'
      if (!response.ok) { setMessage(error); return }
      setMessage('Nome atualizado.')
      router.refresh()
    } catch { setMessage('A conexão falhou. Tente novamente.') } finally { setBusy(false) }
  }

  async function signOut() {
    setBusy(true)
    try {
      await fetch('/api/auth/sign-out', { method: 'POST' })
      router.refresh()
    } finally { setBusy(false) }
  }

  return <details className="relative">
    <summary className="flex min-h-9 cursor-pointer list-none items-center gap-2 border border-border px-3 py-2 text-xs text-foreground marker:hidden hover:border-primary"><UserRound className="size-3.5" aria-hidden="true" /><span className="max-w-24 truncate">{profile.display_name || profile.email}</span></summary>
    <div className="absolute right-0 top-full z-20 mt-2 w-[min(19rem,calc(100vw-2.5rem))] border border-border bg-background p-4 shadow-xl">
      <p className="truncate text-xs text-muted-foreground">{profile.email}</p>
      <form onSubmit={saveName} className="mt-4 flex flex-col gap-2"><label htmlFor="profile-name" className="eyebrow">seu nome</label><input id="profile-name" value={name} onChange={(event) => setName(event.target.value)} className="form-control" minLength={2} maxLength={80} required /><button disabled={busy} className="min-h-9 bg-secondary px-3 py-2 text-xs text-secondary-foreground disabled:opacity-50">Salvar nome</button></form>
      {message && <p className="mt-3 text-xs text-muted-foreground" role="status">{message}</p>}
      <button type="button" onClick={signOut} disabled={busy} className="mt-4 flex min-h-9 w-full items-center gap-2 border-t border-border pt-3 text-xs text-muted-foreground hover:text-foreground disabled:opacity-50"><LogOut className="size-3.5" aria-hidden="true" />Sair da conta</button>
    </div>
  </details>
}
