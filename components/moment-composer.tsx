'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import imageCompression from 'browser-image-compression'
import { LoaderCircle, Plus, X } from 'lucide-react'
import type { EditorialMoment, MomentCategory } from '@/lib/moment-types'

const categories: { value: MomentCategory; label: string }[] = [
  { value: 'encontros', label: 'Primeiro encontro' },
  { value: 'viagens', label: 'Viagens' },
  { value: 'cotidiano', label: 'Cotidiano' },
  { value: 'marcos', label: 'Marcos' },
  { value: 'cultura', label: 'Cultura & rolês' },
  { value: 'cartas', label: 'Cartas' },
  { value: 'jogos', label: 'Noites de jogos' },
]

export function MomentComposer({ onCreated }: { onCreated: (moment: EditorialMoment) => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [locked, setLocked] = useState(false)
  const [photoName, setPhotoName] = useState('')
  const [momentDate, setMomentDate] = useState('')
  const [minimumUnlock, setMinimumUnlock] = useState('')

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const offset = new Date().getTimezoneOffset() * 60_000
      const localNow = new Date(Date.now() - offset).toISOString()
      const localUnlock = new Date(Date.now() - offset + 60_000).toISOString()
      setMomentDate(localNow.slice(0, 10))
      setMinimumUnlock(localUnlock.slice(0, 16))
    }, 0)
    return () => window.clearTimeout(timer)
  }, [])

  function close() {
    dialogRef.current?.close()
    setError('')
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const form = event.currentTarget
    const data = new FormData(form)
    const photo = data.get('photo')
    if (!(photo instanceof File) || photo.size === 0) {
      setError('Escolha uma fotografia para esta memória.')
      return
    }
    setPending(true)
    setError('')
    try {
      const compressed = await imageCompression(photo, {
        maxSizeMB: 0.4,
        maxWidthOrHeight: 2200,
        useWebWorker: true,
        fileType: 'image/jpeg',
      })
      data.set('photo', new File([compressed], `${photo.name.replace(/\.[^.]+$/, '') || 'memoria'}.jpg`, { type: 'image/jpeg' }))
      if (locked) {
        const localUnlockDate = new Date(String(data.get('unlock_at') ?? ''))
        if (!Number.isNaN(localUnlockDate.getTime())) data.set('unlock_at', localUnlockDate.toISOString())
      }
      data.set('is_locked', String(locked))
      const response = await fetch('/api/moments', { method: 'POST', body: data })
      const result: unknown = await response.json()
      if (!response.ok || typeof result !== 'object' || result === null || !('moment' in result)) {
        const message = typeof result === 'object' && result !== null && 'error' in result && typeof result.error === 'string' ? result.error : 'Não foi possível guardar o momento.'
        setError(message)
        return
      }
      onCreated(result.moment as EditorialMoment)
      form.reset()
      setLocked(false)
      setPhotoName('')
      close()
    } catch {
      setError('A imagem não pôde ser preparada. Tente outra fotografia.')
    } finally {
      setPending(false)
    }
  }

  return (
    <>
      <button type="button" onClick={() => dialogRef.current?.showModal()} className="inline-flex items-center gap-2 border border-foreground px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] text-foreground transition-colors hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
        <Plus className="size-4" aria-hidden="true" /> Novo momento
      </button>
      <dialog ref={dialogRef} aria-labelledby="composer-title" onClick={(event) => { if (event.target === dialogRef.current) close() }} className="m-auto max-h-[min(92dvh,900px)] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto border border-border bg-background p-0 text-foreground shadow-2xl backdrop:bg-foreground/45">
        <div className="flex items-start justify-between border-b border-border px-5 py-5 sm:px-8">
          <div><p className="eyebrow">um novo capítulo</p><h2 id="composer-title" className="mt-2 font-serif text-3xl">Guardar um momento</h2></div>
          <button type="button" onClick={close} aria-label="Fechar formulário" className="p-2 text-muted-foreground hover:text-foreground"><X className="size-5" /></button>
        </div>
        <form onSubmit={submit} className="grid gap-5 px-5 py-6 sm:grid-cols-2 sm:gap-x-6 sm:px-8">
          <div className="sm:col-span-2">
            <label htmlFor="moment-photo" className="eyebrow">fotografia</label>
            <label htmlFor="moment-photo" className="mt-2 flex min-h-24 cursor-pointer flex-col items-center justify-center border border-dashed border-border px-4 py-5 text-center text-sm text-muted-foreground hover:border-primary">
              <span>{photoName || 'Escolher da galeria ou tirar uma foto'}</span><span className="mt-1 text-xs">A foto será otimizada para até 400 KB.</span>
            </label>
            <input id="moment-photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp,image/avif" capture="environment" className="sr-only" required onChange={(event) => setPhotoName(event.target.files?.[0]?.name ?? '')} />
          </div>
          <div><label htmlFor="moment-title" className="eyebrow">título</label><input id="moment-title" name="title" required maxLength={160} className="form-control mt-2" placeholder="O nome desta lembrança" /></div>
          <div><label htmlFor="moment-date" className="eyebrow">data do momento</label><input id="moment-date" name="moment_date" type="date" required value={momentDate} onChange={(event) => setMomentDate(event.target.value)} className="form-control mt-2" /></div>
          <div><label htmlFor="moment-location" className="eyebrow">local</label><input id="moment-location" name="location" maxLength={180} className="form-control mt-2" placeholder="Onde aconteceu?" /></div>
          <div><label htmlFor="moment-category" className="eyebrow">capítulo</label><select id="moment-category" name="category" defaultValue="cotidiano" className="form-control mt-2">{categories.map((category) => <option key={category.value} value={category.value}>{category.label}</option>)}</select></div>
          <div className="sm:col-span-2"><label htmlFor="moment-caption" className="eyebrow">legenda</label><textarea id="moment-caption" name="caption" maxLength={4000} rows={3} className="form-control mt-2 resize-y" placeholder="O que você quer lembrar deste dia?" /></div>
          <div className="sm:col-span-2 border-y border-border py-4">
            <label className="flex cursor-pointer items-start gap-3 text-sm">
              <input type="checkbox" checked={locked} onChange={(event) => setLocked(event.target.checked)} className="mt-0.5 accent-primary" />
              <span><span className="block font-medium">Trancar como cápsula do tempo</span><span className="mt-1 block text-xs leading-5 text-muted-foreground">A foto e a legenda ficam ocultas até a data escolhida.</span></span>
            </label>
            {locked && <div className="mt-4 max-w-sm"><label htmlFor="unlock-at" className="eyebrow">abrir em</label><input id="unlock-at" name="unlock_at" type="datetime-local" min={minimumUnlock} required className="form-control mt-2" /></div>}
          </div>
          {error && <p role="alert" className="sm:col-span-2 text-sm text-destructive">{error}</p>}
          <div className="flex justify-end gap-3 sm:col-span-2">
            <button type="button" onClick={close} className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground">Cancelar</button>
            <button type="submit" disabled={pending} className="inline-flex items-center gap-2 bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-60">
              {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}{pending ? 'Guardando…' : 'Guardar memória'}
            </button>
          </div>
        </form>
      </dialog>
    </>
  )
}
