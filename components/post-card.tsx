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
    setLiked((prev) => {
      setLikes((n) => (prev ? n - 1 : n + 1))
      return !prev
    })
  }

  function doubleTapLike() {
    if (!liked) {
      setLiked(true)
      setLikes((n) => n + 1)
    }
    setBurst(true)
    window.setTimeout(() => setBurst(false), 800)
  }

  function submitComment(e: React.FormEvent) {
    e.preventDefault()
    const text = draft.trim()
    if (!text) return
    setComments((prev) => [...prev, { author: 'voce', text }])
    setDraft('')
  }

  return (
    <article className="border-b border-border pb-4">
      {/* header */}
      <div className="flex items-center gap-3 px-4 py-3">
        <div className="rounded-full bg-gradient-to-tr from-primary via-chart-2 to-accent p-[2px]">
          <div className="flex size-9 items-center justify-center rounded-full bg-card">
            <Heart className="size-4 fill-primary text-primary" aria-hidden="true" />
          </div>
        </div>
        <div className="flex flex-col leading-tight">
          <span className="text-sm font-semibold text-foreground">{PROFILE.username}</span>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="size-3" aria-hidden="true" />
            {moment.location}
          </span>
        </div>
      </div>

      {/* photo */}
      <button
        type="button"
        onDoubleClick={doubleTapLike}
        className="relative flex aspect-square w-full items-center justify-center overflow-hidden bg-secondary"
        aria-label={`Foto: ${moment.caption}`}
      >
        <Image
          src={moment.image || "/placeholder.svg"}
          alt={moment.caption}
          fill
          sizes="(max-width: 480px) 100vw, 480px"
          className="object-cover"
          priority={priority}
        />
        {burst && (
          <Heart className="pointer-events-none absolute size-24 animate-ping fill-primary text-primary drop-shadow-lg" aria-hidden="true" />
        )}
      </button>

      {/* actions */}
      <div className="flex items-center justify-between px-4 pt-3">
        <div className="flex items-center gap-4">
          <button type="button" onClick={toggleLike} aria-label="Curtir" aria-pressed={liked}>
            <Heart
              className={`size-6 transition-transform hover:scale-110 ${
                liked ? 'fill-primary text-primary' : 'text-foreground'
              }`}
              aria-hidden="true"
            />
          </button>
          <MessageCircle className="size-6 text-foreground" aria-hidden="true" />
          <Send className="size-6 text-foreground" aria-hidden="true" />
        </div>
        <button
          type="button"
          onClick={() => setSaved((s) => !s)}
          aria-label="Salvar"
          aria-pressed={saved}
        >
          <Bookmark
            className={`size-6 transition-transform hover:scale-110 ${
              saved ? 'fill-foreground text-foreground' : 'text-foreground'
            }`}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* likes + caption */}
      <div className="px-4 pt-2">
        <p className="text-sm font-semibold text-foreground">{likes} curtidas</p>
        <p className="mt-1 text-sm leading-relaxed text-foreground text-pretty">
          <span className="font-semibold">{PROFILE.username}</span> {moment.caption}
        </p>

        {comments.length > 0 && (
          <ul className="mt-2 space-y-1">
            {comments.map((c, i) => (
              <li key={i} className="text-sm text-foreground">
                <span className="font-semibold">{c.author}</span> {c.text}
              </li>
            ))}
          </ul>
        )}

        <p className="mt-2 text-xs uppercase tracking-wide text-muted-foreground">
          {moment.date}
        </p>
      </div>

      {/* add comment */}
      <form onSubmit={submitComment} className="mt-3 flex items-center gap-2 px-4">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Escreva um comentário fofo..."
          className="flex-1 rounded-full border border-input bg-background px-4 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
        />
        <button
          type="submit"
          disabled={!draft.trim()}
          className="text-sm font-semibold text-primary disabled:opacity-40"
        >
          Publicar
        </button>
      </form>
    </article>
  )
}
