'use client'

import { useState } from 'react'
import { EntranceGate } from '@/components/entrance-gate'

export function AppShell({ children }: { children: React.ReactNode }) {
  const [entered, setEntered] = useState(false)

  if (!entered) {
    return <EntranceGate onEnter={() => setEntered(true)} />
  }

  return <div className="animate-in fade-in duration-500">{children}</div>
}
