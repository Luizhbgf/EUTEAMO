'use client'

import imageCompression from 'browser-image-compression'
import { useState, type FormEvent } from 'react'
import { Check, ImagePlus, Pencil } from 'lucide-react'
import { CATEGORY_LABELS, MOMENT_CATEGORIES, type EditorialMoment } from '@/lib/moment-types'

type EditableMoment = Omit<EditorialMoment, 'notes'>

export function MomentEditor({ moment, onUpdated }: { moment: EditorialMoment; onUpdated: (moment: EditableMoment) => void }) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    const form = new FormData(event.currentTarget)
    const selected = form.get('photo')
    if (selected instanceof File && selected.size > 0) {
      try {
        const compressed = await imageCompression(selected, { maxSizeMB: 0.48, maxWidthOrHeight: 1800, useWebWorker: true, fileType: 'image/webp' })
        form.set('photo', compressed, 'memoria.webp')
      } catch {
        setError('Não foi possível preparar esta imagem.')
        setBusy(false)
        return
      }
    }
    try {
      const response = await fetch(`/api/moments/${moment.id}`, { method: 'PATCH', body: form })
      const result: unknown = await response.json()
      const details = typeof result === 'object' && result !== null ? result : {}
      if (!response.ok || !('moment' in details)) {
        setError('error' in details && typeof details.error === 'string' ? details.error : 'Não foi possível atualizar a memória.')
        return
      }
      onUpdated(details.moment as EditableMoment)
      setOpen(false)
    } catch { setError('A conexão falhou. Tente novamente.') } finally { setBusy(false) }
  }

  return <div className="mt-4 border-b border-border/70 pb-3">
    <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} className="inline-flex min-h-9 items-center gap-2 text-xs text-muted-foreground hover:text-foreground"><Pencil className="size-3.5" aria-hidden="true" />{open ? 'Fechar editor' : 'Editar memória'}</button>
    {open && <form onSubmit={save} className="mt-3 flex flex-col gap-3">
      <label className="text-xs text-muted-foreground">Título<input name="title" defaultValue={moment.title} className="form-control mt-1" maxLength={160} required /></label>
      <label className="text-xs text-muted-foreground">Legenda<textarea name="caption" defaultValue={moment.caption} className="form-control mt-1" rows={3} maxLength={4000} /></label>
      <label className="text-xs text-muted-foreground">Local<input name="location" defaultValue={moment.location} className="form-control mt-1" maxLength={180} /></label>
      <div className="grid grid-cols-2 gap-3"><label className="text-xs text-muted-foreground">Data<input name="moment_date" type="date" defaultValue={moment.moment_date} className="form-control mt-1" required /></label><label className="text-xs text-muted-foreground">Capítulo<select name="category" defaultValue={moment.category} className="form-control mt-1">{MOMENT_CATEGORIES.map((category) => <option key={category} value={category}>{CATEGORY_LABELS[category]}</option>)}</select></label></div>
      <label className="flex min-h-10 cursor-pointer items-center gap-2 border border-border px-3 py-2 text-xs text-foreground hover:border-primary"><ImagePlus className="size-4" aria-hidden="true" />Trocar fotografia<input name="photo" type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" /></label>
      {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
      <button type="submit" disabled={busy} className="inline-flex min-h-10 items-center justify-center gap-2 bg-secondary px-4 py-2 text-xs text-secondary-foreground disabled:opacity-50"><Check className="size-4" aria-hidden="true" />{busy ? 'Salvando…' : 'Salvar alterações'}</button>
    </form>}
  </div>
}
