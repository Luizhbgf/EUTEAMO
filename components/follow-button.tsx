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
        className={`flex flex-1 items-center justify-center gap-2 border px-4 py-2.5 text-sm font-medium transition-colors duration-300 ${
          following
            ? 'border-border text-foreground hover:bg-secondary'
            : 'border-primary bg-primary text-primary-foreground hover:bg-primary/90'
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
        className="flex flex-1 items-center justify-center border border-border px-4 py-2.5 text-sm font-medium text-foreground transition-colors duration-300 hover:bg-secondary"
      >
        Mandar beijo
      </button>
    </div>
  )
}
