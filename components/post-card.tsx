'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Heart, MessageCircle, Send, Bookmark, MapPin } from 'lucide-react'
import type { Moment, Comment } from '@/lib/moments'
import { PROFILE } from '@/lib/moments'

export function PostCard({ moment, priority = false }: { moment: Moment; priority?: boolean }) {
  const [liked, setLiked] = useState(moment.liked)
  const [likes, setLikes] = useState(moment.likes)
  const [comments, setComments] = useState<Comment[]>(moment.comments)
  const [draft, setDraft] = useState('')
  const [saved, setSaved] = useState(false)
  const [burst, setBurst] = useState(false)

  function toggleLike() {
    const nextLiked = !liked
    setLiked(nextLiked)
    setLikes((count) => count + (nextLiked ? 1 : -1))
  }

  function doubleTapLike() {
    if (!liked) {
      setLiked(true)
      setLikes((count) => count + 1)
    }
    setBurst(true)
    window.setTimeout(() => setBurst(false), 650)
  }

  function submitComment(event: React.FormEvent) {
    event.preventDefault()
    const text = draft.trim()
    if (!text) return
    setComments((previous) => [...previous, { author: 'você', text }])
    setDraft('')
  }

  const reverseOnDesktop = moment.id % 2 === 0

  return (
    <article className="grid gap-5 py-8 sm:grid-cols-[1.1fr_0.9fr] sm:items-center sm:gap-9 sm:py-11" data-reveal>
      <button
        type="button"
        onDoubleClick={doubleTapLike}
        className={`photo-frame relative block aspect-[4/3] w-full overflow-hidden bg-secondary ${reverseOnDesktop ? 'sm:order-2' : ''}`}
        aria-label={`Foto: ${moment.caption}`}
      >
        <Image
          src={moment.image}
          alt={moment.caption}
          fill
          sizes="(max-width: 640px) 100vw, 520px"
          className="object-cover"
          priority={priority}
        />
        {burst && (
          <Heart className="pointer-events-none absolute left-1/2 top-1/2 size-16 -translate-x-1/2 -translate-y-1/2 animate-in fade-in zoom-in-75 fill-primary text-primary drop-shadow" aria-hidden="true" />
        )}
      </button>

      <div className={`flex min-w-0 flex-col ${reverseOnDesktop ? 'sm:order-1' : ''}`}>
        <div className="flex items-center justify-between gap-3 border-b border-border/70 pb-3">
          <p className="font-sans text-[0.62rem] uppercase tracking-[0.18em] text-primary">{moment.date}</p>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="size-3" aria-hidden="true" />
            {moment.location}
          </span>
        </div>

        <p className="mt-4 font-serif text-2xl leading-[1.15] text-foreground sm:text-3xl">
          {moment.caption}
        </p>
        <p className="mt-3 font-sans text-[0.68rem] uppercase tracking-[0.17em] text-muted-foreground">{PROFILE.username}</p>

        <div className="mt-5 flex items-center justify-between border-y border-border/70 py-3">
          <div className="flex items-center gap-4">
            <button type="button" onClick={toggleLike} aria-label="Curtir" aria-pressed={liked} className="transition-transform duration-300 hover:scale-110">
              <Heart className={`size-5 ${liked ? 'fill-primary text-primary' : 'text-foreground'}`} aria-hidden="true" />
            </button>
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <MessageCircle className="size-4" aria-hidden="true" />
              {comments.length}
            </span>
            <button type="button" aria-label="Compartilhar momento" className="text-muted-foreground transition-colors hover:text-primary">
              <Send className="size-4" aria-hidden="true" />
            </button>
          </div>
          <button type="button" onClick={() => setSaved((previous) => !previous)} aria-label="Salvar" aria-pressed={saved}>
            <Bookmark className={`size-5 ${saved ? 'fill-foreground text-foreground' : 'text-foreground'}`} aria-hidden="true" />
          </button>
        </div>

        <p className="mt-3 text-xs text-muted-foreground">{likes} curtidas</p>
        {comments.length > 0 && (
          <ul className="mt-3 flex flex-col gap-2">
            {comments.map((comment, index) => (
              <li key={`${comment.author}-${index}`} className="text-sm leading-6 text-foreground">
                <span className="mr-2 font-medium">{comment.author}</span>{' '}{comment.text}
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={submitComment} className="mt-4 flex items-center gap-3 border-b border-border/70 pb-2">
          <input
            type="text"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Deixe uma lembrança por aqui"
            aria-label="Escreva um comentário"
            className="min-w-0 flex-1 bg-transparent py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground/80 focus:placeholder:text-muted-foreground"
          />
          <button type="submit" disabled={!draft.trim()} className="text-xs font-medium uppercase tracking-[0.12em] text-primary transition-opacity disabled:opacity-40">
            Enviar
          </button>
        </form>
      </div>
    </article>
  )
}
