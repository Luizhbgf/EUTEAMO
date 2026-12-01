'use client'

import { useEffect, useState, type FormEvent } from 'react'
import Image from 'next/image'
import { Bookmark, LockKeyhole, MapPin, MessageCircle, Send } from 'lucide-react'
import { CATEGORY_LABELS, type EditorialMoment, type MomentNote } from '@/lib/moment-types'
import { UnlockCountdown } from '@/components/unlock-countdown'

type MomentCardProps = {
  moment: EditorialMoment
  onNoteAdded: (momentId: string, note: MomentNote) => void
  reverseLayout?: boolean
}

export function MomentCard({ moment, onNoteAdded, reverseLayout = false }: MomentCardProps) {
  const [notesOpen, setNotesOpen] = useState(false)
  const [saved, setSaved] = useState(false)
  const [draft, setDraft] = useState('')
  const [author, setAuthor] = useState('Você')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const [now, setNow] = useState(0)
  const locked = moment.is_locked && Boolean(moment.unlock_at) && (now === 0 || new Date(moment.unlock_at as string).getTime() > now)

  useEffect(() => {
    const initial = window.setTimeout(() => setNow(Date.now()), 0)
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => {
      window.clearTimeout(initial)
      window.clearInterval(timer)
    }
  }, [])
  const date = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${moment.moment_date}T12:00:00Z`))

  async function submitNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const content = draft.trim()
    if (!content || pending || locked) return
    setPending(true)
    setError('')
    try {
      const response = await fetch(`/api/moments/${moment.id}/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, author_name: author }),
      })
      const result: unknown = await response.json()
      if (!response.ok || typeof result !== 'object' || result === null || !('note' in result)) {
        const message = typeof result === 'object' && result !== null && 'error' in result && typeof result.error === 'string' ? result.error : 'Não foi possível guardar o bilhete.'
        setError(message)
        return
      }
      const note = result.note as MomentNote
      onNoteAdded(moment.id, note)
      setDraft('')
    } catch {
      setError('A conexão falhou. Tente novamente.')
    } finally {
      setPending(false)
    }
  }

  return (
    <article className="moment-row grid gap-0 border-b border-border/80 py-8 sm:grid-cols-[1.1fr_0.9fr] sm:items-center sm:gap-10 sm:py-12" data-reveal>
      <div className={`photo-frame relative aspect-[4/3] overflow-hidden bg-secondary ${reverseLayout ? 'sm:order-2' : ''}`}>
        {locked ? (
          <div className="absolute inset-0 grid place-items-center bg-foreground/85 px-5 text-center text-background">
            <div className="flex flex-col items-center">
              <LockKeyhole className="size-6" aria-hidden="true" />
              <p className="mt-4 font-serif text-3xl">Uma lembrança guardada</p>
              <p className="mt-2 text-xs uppercase tracking-[0.2em] text-background/70">abre em</p>
              <p className="mt-2 font-mono text-sm tabular-nums"><UnlockCountdown unlockAt={moment.unlock_at as string} /></p>
            </div>
          </div>
        ) : moment.image_url ? (
          <Image src={moment.image_url} alt={moment.title} fill sizes="(max-width: 640px) 100vw, 540px" className="object-cover" unoptimized />
        ) : (
          <div className="absolute inset-0 grid place-items-center bg-secondary font-serif text-3xl text-muted-foreground">Uma carta</div>
        )}
        <span className="absolute left-4 top-4 bg-background/90 px-3 py-1 text-[0.6rem] uppercase tracking-[0.17em] text-foreground">{CATEGORY_LABELS[moment.category]}</span>
      </div>

      <div className={`flex min-w-0 flex-col py-5 sm:py-0 ${reverseLayout ? 'sm:order-1' : ''}`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-3">
          <time dateTime={moment.moment_date} className="eyebrow">{date}</time>
          {moment.location && <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><MapPin className="size-3.5" aria-hidden="true" />{moment.location}</span>}
        </div>
        <h3 className="mt-5 font-serif text-3xl leading-tight text-foreground sm:text-4xl">{locked ? 'Ainda não é hora' : moment.title}</h3>
        {!locked && moment.caption && <p className="mt-3 whitespace-pre-line text-sm leading-7 text-muted-foreground">{moment.caption}</p>}
        <div className="mt-6 flex items-center justify-between border-y border-border/70 py-3">
          <button type="button" onClick={() => setNotesOpen((open) => !open)} aria-expanded={notesOpen} className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.12em] text-muted-foreground hover:text-foreground">
            <MessageCircle className="size-4" aria-hidden="true" /> Bilhetes <span className="tabular-nums">({locked ? '—' : moment.notes.length})</span>
          </button>
          <button type="button" onClick={() => setSaved((previous) => !previous)} aria-label={saved ? 'Remover dos favoritos' : 'Guardar nos favoritos'} aria-pressed={saved} className="p-1 text-muted-foreground hover:text-primary">
            <Bookmark className={`size-4 ${saved ? 'fill-primary text-primary' : ''}`} aria-hidden="true" />
          </button>
        </div>
        {notesOpen && !locked && (
          <section className="mt-4" aria-label={`Bilhetes para ${moment.title}`}>
            {moment.notes.length > 0 ? <ul className="flex flex-col gap-3">{moment.notes.map((note) => <li key={note.id} className="border-l border-primary/50 pl-3 text-sm leading-6"><span className="font-medium text-foreground">{note.author_name}</span><p className="text-muted-foreground">{note.content}</p></li>)}</ul> : <p className="text-sm text-muted-foreground">Ainda não deixamos nenhum bilhete.</p>}
            <form onSubmit={submitNote} className="mt-4 flex flex-col gap-3 border-t border-border/70 pt-4">
              <label htmlFor={`author-${moment.id}`} className="sr-only">Quem está escrevendo</label>
              <select id={`author-${moment.id}`} value={author} onChange={(event) => setAuthor(event.target.value)} className="w-fit bg-transparent text-xs text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <option>Você</option><option>Meu amor</option>
              </select>
              <div className="flex items-end gap-3 border-b border-border/70 pb-2">
                <label htmlFor={`note-${moment.id}`} className="sr-only">Escrever um bilhete</label>
                <textarea id={`note-${moment.id}`} value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={2000} rows={2} placeholder="Deixe uma resposta para esta memória…" className="min-w-0 flex-1 resize-y bg-transparent text-sm leading-6 text-foreground outline-none placeholder:text-muted-foreground" />
                <button type="submit" disabled={!draft.trim() || pending} aria-label="Enviar bilhete" className="pb-1 text-primary disabled:opacity-40"><Send className="size-4" aria-hidden="true" /></button>
              </div>
              {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
            </form>
          </section>
        )}
        {locked && <p className="mt-4 text-xs leading-5 text-muted-foreground">Este capítulo ainda está fechado. Os bilhetes aparecem quando chegar o momento.</p>}
      </div>
    </article>
  )
}
