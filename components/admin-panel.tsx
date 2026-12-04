'use client'

import imageCompression from 'browser-image-compression'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { ImagePlus, Settings2, Users, X } from 'lucide-react'
import type { SiteProfile } from '@/lib/auth'
import type { Database } from '@/lib/supabase/database'

type Settings = Database['public']['Tables']['site_settings']['Row']
type Letter = Database['public']['Tables']['love_letters']['Row']
type Tab = 'settings' | 'letters' | 'people'

async function responseError(response: Response) {
  try {
    const result: unknown = await response.json()
    return typeof result === 'object' && result !== null && 'error' in result && typeof result.error === 'string' ? result.error : 'Não foi possível salvar as alterações.'
  } catch { return 'Não foi possível salvar as alterações.' }
}

export function AdminPanel({ settings, initialLetters, profiles, currentUserId }: { settings: Settings; initialLetters: Letter[]; profiles: SiteProfile[]; currentUserId: string }) {
  const router = useRouter()
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState<Tab>('settings')
  const [letters, setLetters] = useState(initialLetters)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (open && !element.open) element.showModal()
    if (!open && element.open) element.close()
  }, [open])

  function message(text: string) { setNotice(text); setError('') }
  function failure(text: string) { setError(text); setNotice('') }

  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    const values = Object.fromEntries(new FormData(event.currentTarget).entries())
    try {
      const response = await fetch('/api/admin/settings', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) })
      if (!response.ok) { failure(await responseError(response)); return }
      message('As mudanças foram salvas.')
      router.refresh()
    } catch { failure('A conexão falhou. Tente novamente.') } finally { setBusy(false) }
  }

  async function uploadCover(event: React.ChangeEvent<HTMLInputElement>) {
    const original = event.currentTarget.files?.[0]
    if (!original) return
    setBusy(true)
    setError('')
    try {
      const photo = await imageCompression(original, { maxSizeMB: 0.48, maxWidthOrHeight: 1800, useWebWorker: true, fileType: 'image/webp' })
      const form = new FormData()
      form.set('photo', photo, 'capa.webp')
      const response = await fetch('/api/admin/hero-image', { method: 'POST', body: form })
      if (!response.ok) { failure(await responseError(response)); return }
      message('A foto de capa foi atualizada.')
      router.refresh()
    } catch { failure('Não foi possível preparar ou enviar a foto.') } finally { setBusy(false); event.currentTarget.value = '' }
  }

  async function addLetter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form).entries())
    try {
      const response = await fetch('/api/admin/letters', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) })
      if (!response.ok) { failure(await responseError(response)); return }
      const result = await response.json() as { letter: Letter }
      setLetters((items) => [...items, result.letter])
      form.reset()
      message('A carta foi adicionada.')
    } catch { failure('A conexão falhou. Tente novamente.') } finally { setBusy(false) }
  }

  async function saveLetter(event: FormEvent<HTMLFormElement>, id: string) {
    event.preventDefault()
    setBusy(true)
    const values = Object.fromEntries(new FormData(event.currentTarget).entries())
    try {
      const response = await fetch(`/api/admin/letters/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) })
      if (!response.ok) { failure(await responseError(response)); return }
      const result = await response.json() as { letter: Letter }
      setLetters((items) => items.map((letter) => letter.id === id ? result.letter : letter))
      message('A carta foi atualizada.')
    } catch { failure('A conexão falhou. Tente novamente.') } finally { setBusy(false) }
  }

  async function removeLetter(id: string) {
    if (!window.confirm('Excluir esta carta? Essa ação não pode ser desfeita.')) return
    setBusy(true)
    try {
      const response = await fetch(`/api/admin/letters/${id}`, { method: 'DELETE' })
      if (!response.ok) { failure(await responseError(response)); return }
      setLetters((items) => items.filter((letter) => letter.id !== id))
      message('A carta foi excluída.')
    } catch { failure('A conexão falhou. Tente novamente.') } finally { setBusy(false) }
  }

  async function changeRole(profile: SiteProfile) {
    const role = profile.role === 'admin' ? 'viewer' : 'admin'
    const label = role === 'admin' ? 'administrador' : 'visualizador'
    if (!window.confirm(`Alterar o acesso de ${profile.display_name || profile.email} para ${label}?`)) return
    setBusy(true)
    try {
      const response = await fetch(`/api/admin/profiles/${profile.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role }) })
      if (!response.ok) { failure(await responseError(response)); return }
      message('O nível de acesso foi atualizado.')
      router.refresh()
    } catch { failure('A conexão falhou. Tente novamente.') } finally { setBusy(false) }
  }

  return <>
    <button type="button" onClick={() => { setOpen(true); setError(''); setNotice('') }} className="inline-flex min-h-9 items-center gap-2 border border-border px-3 py-2 text-xs text-foreground hover:border-primary"><Settings2 className="size-3.5" aria-hidden="true" />Editar o site</button>
    <dialog ref={dialog} aria-labelledby="admin-title" onClose={() => setOpen(false)} className="m-auto max-h-[88dvh] w-[calc(100%-2rem)] max-w-4xl border border-border bg-background p-0 text-foreground backdrop:bg-foreground/60">
      <div className="flex max-h-[88dvh] flex-col">
        <header className="flex items-start justify-between gap-4 border-b border-border px-5 py-4 sm:px-8">
          <div><p className="eyebrow text-primary">área administrativa</p><h2 id="admin-title" className="mt-1 font-serif text-3xl">Personalizar nosso cantinho</h2></div>
          <button type="button" onClick={() => setOpen(false)} aria-label="Fechar painel" className="p-2 text-muted-foreground hover:text-foreground"><X className="size-5" aria-hidden="true" /></button>
        </header>
        <nav className="flex gap-2 overflow-x-auto border-b border-border px-5 sm:px-8" aria-label="Seções administrativas">
          {([['settings', 'Textos e fotos', Settings2], ['letters', 'Cartas', ImagePlus], ['people', 'Acessos', Users]] as const).map(([value, label, Icon]) => <button key={value} type="button" onClick={() => { setTab(value); setError(''); setNotice('') }} aria-pressed={tab === value} className={`inline-flex min-h-12 shrink-0 items-center gap-2 border-b-2 px-3 text-xs ${tab === value ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground'}`}><Icon className="size-4" aria-hidden="true" />{label}</button>)}
        </nav>
        <div className="overflow-y-auto px-5 py-5 sm:px-8 sm:py-7">
          {notice && <p className="mb-4 text-sm text-foreground" role="status">{notice}</p>}{error && <p className="mb-4 text-sm text-destructive" role="alert">{error}</p>}
          {tab === 'settings' && <div className="grid gap-8 lg:grid-cols-[1fr_0.7fr]">
            <form onSubmit={saveSettings} className="flex flex-col gap-4">
              <label className="text-xs text-muted-foreground">Título da pergunta<input name="proposal_title" defaultValue={settings.proposal_title} className="form-control mt-2" maxLength={160} required /></label>
              <label className="text-xs text-muted-foreground">Introdução<textarea name="proposal_intro" defaultValue={settings.proposal_intro} className="form-control mt-2" rows={3} maxLength={1200} required /></label>
              <label className="text-xs text-muted-foreground">Texto complementar<textarea name="proposal_detail" defaultValue={settings.proposal_detail} className="form-control mt-2" rows={3} maxLength={2400} required /></label>
              <div className="grid gap-4 sm:grid-cols-2"><label className="text-xs text-muted-foreground">Botão afirmativo<input name="yes_label" defaultValue={settings.yes_label} className="form-control mt-2" maxLength={80} required /></label><label className="text-xs text-muted-foreground">Botão de pausa<input name="no_label" defaultValue={settings.no_label} className="form-control mt-2" maxLength={80} required /></label></div>
              <label className="text-xs text-muted-foreground">Resposta ao aceitar<textarea name="yes_message" defaultValue={settings.yes_message} className="form-control mt-2" rows={2} maxLength={1200} required /></label>
              <label className="text-xs text-muted-foreground">Resposta para pensar<textarea name="later_message" defaultValue={settings.later_message} className="form-control mt-2" rows={2} maxLength={1200} required /></label>
              <div className="grid gap-4 sm:grid-cols-2"><label className="text-xs text-muted-foreground">Mês da história (AAAA-MM)<input name="since_month" defaultValue={settings.since_month} className="form-control mt-2" pattern="\d{4}-(0[1-9]|1[0-2])" required /></label><label className="text-xs text-muted-foreground">Assinatura<input name="signature" defaultValue={settings.signature} className="form-control mt-2" maxLength={120} required /></label></div>
              <label className="text-xs text-muted-foreground">Playlist do Spotify<input name="spotify_playlist_url" type="url" defaultValue={settings.spotify_playlist_url} className="form-control mt-2" maxLength={500} required /></label>
              <button type="submit" disabled={busy} className="mt-1 min-h-11 bg-primary px-5 py-3 text-sm font-medium text-primary-foreground disabled:opacity-50">Salvar textos</button>
            </form>
            <div className="border-t border-border pt-6 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">
              <p className="eyebrow">foto de capa</p><p className="mt-2 text-sm leading-6 text-muted-foreground">A foto atual fica preservada até a nova imagem ser salva.</p>
              <label className="mt-4 flex min-h-12 cursor-pointer items-center justify-center gap-2 border border-border px-4 py-3 text-sm text-foreground hover:border-primary"><ImagePlus className="size-4" aria-hidden="true" />Escolher outra foto<input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={uploadCover} disabled={busy} /></label>
              <p className="mt-3 text-xs leading-5 text-muted-foreground">JPG, PNG, WebP ou AVIF. A imagem é reduzida antes do envio.</p>
            </div>
          </div>}
          {tab === 'letters' && <div className="flex flex-col gap-6">
            <form onSubmit={addLetter} className="grid gap-3 border-b border-border pb-6">
              <h3 className="font-serif text-2xl">Escrever uma carta</h3>
              <label className="text-xs text-muted-foreground">Título<input name="title" className="form-control mt-2" maxLength={160} required /></label>
              <label className="text-xs text-muted-foreground">Texto<textarea name="body" className="form-control mt-2" rows={5} maxLength={12000} required /></label>
              <button type="submit" disabled={busy} className="min-h-10 w-fit bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-50">Adicionar carta</button>
            </form>
            {letters.length ? letters.map((letter) => <form key={letter.id} onSubmit={(event) => saveLetter(event, letter.id)} className="grid gap-3 border-b border-border pb-6">
              <label className="text-xs text-muted-foreground">Título<input name="title" defaultValue={letter.title} className="form-control mt-2" maxLength={160} required /></label>
              <label className="text-xs text-muted-foreground">Texto<textarea name="body" defaultValue={letter.body} className="form-control mt-2" rows={5} maxLength={12000} required /></label>
              <div className="flex flex-wrap gap-3"><button type="submit" disabled={busy} className="min-h-10 bg-secondary px-4 py-2 text-sm text-secondary-foreground disabled:opacity-50">Salvar carta</button><button type="button" disabled={busy} onClick={() => removeLetter(letter.id)} className="min-h-10 border border-border px-4 py-2 text-sm text-muted-foreground hover:text-destructive disabled:opacity-50">Excluir</button></div>
            </form>) : <p className="text-sm text-muted-foreground">Ainda não há cartas. Escreva a primeira acima.</p>}
          </div>}
          {tab === 'people' && <div><p className="max-w-xl text-sm leading-6 text-muted-foreground">Contas novas começam como visualizadoras. Somente administradores podem alterar textos, fotos e acessos.</p><ul className="mt-5 divide-y divide-border">{profiles.map((profile) => <li key={profile.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><p className="truncate text-sm text-foreground">{profile.display_name || 'Sem nome'}</p><p className="truncate text-xs text-muted-foreground">{profile.email}</p></div><div className="flex items-center gap-3"><span className="eyebrow">{profile.role === 'admin' ? 'administrador' : 'visualizador'}</span>{profile.id !== currentUserId && <button type="button" disabled={busy} onClick={() => changeRole(profile)} className="min-h-9 border border-border px-3 py-2 text-xs text-foreground hover:border-primary disabled:opacity-50">{profile.role === 'admin' ? 'Tornar visualizador' : 'Promover a admin'}</button>}</div></li>)}</ul></div>}
        </div>
      </div>
    </dialog>
  </>
}
