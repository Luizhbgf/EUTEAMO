'use client'

import { useState } from 'react'
import { Check, Heart } from 'lucide-react'

export function FollowButton() {
  const [following, setFollowing] = useState(true)

  return (
    <div className="mt-4 flex gap-2">
      <button
        type="button"
        onClick={() => setFollowing((f) => !f)}
        aria-pressed={following}
        className={`flex flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-2 text-sm font-semibold transition-colors ${
          following
            ? 'bg-secondary text-secondary-foreground'
            : 'bg-primary text-primary-foreground'
        }`}
      >
        {following ? (
          <>
            <Check className="size-4" aria-hidden="true" />
            Amando
          </>
        ) : (
          <>
            <Heart className="size-4" aria-hidden="true" />
            Seguir de volta
          </>
        )}
      </button>
      <button
        type="button"
        className="flex flex-1 items-center justify-center rounded-2xl bg-secondary px-4 py-2 text-sm font-semibold text-secondary-foreground transition-colors hover:brightness-95"
      >
        Mandar beijo
      </button>
    </div>
  )
}
