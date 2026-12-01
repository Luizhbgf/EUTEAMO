'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { LockKeyhole } from 'lucide-react'

export function LockAlbumButton() {
  const router = useRouter()
  const [pending, setPending] = useState(false)

  async function lock() {
    if (pending) return
    setPending(true)
    try {
      await fetch('/api/access', { method: 'DELETE' })
      router.refresh()
    } finally {
      setPending(false)
    }
  }

  return <button type="button" onClick={lock} disabled={pending} className="inline-flex items-center gap-2 text-[0.6rem] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50" aria-label="Trancar o álbum agora"><LockKeyhole className="size-3.5" aria-hidden="true" /> Trancar</button>
}
