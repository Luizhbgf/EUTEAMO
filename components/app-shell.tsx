'use client'

import { useEffect, useState } from 'react'
import { EntranceGate } from '@/components/entrance-gate'

export function AppShell({ children }: { children: React.ReactNode }) {
  const [entered, setEntered] = useState(false)

  useEffect(() => {
    document.documentElement.classList.add('reveal-ready')
    const targets = document.querySelectorAll<HTMLElement>('[data-reveal]')
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12 },
    )

    targets.forEach((target) => observer.observe(target))
    return () => {
      observer.disconnect()
      document.documentElement.classList.remove('reveal-ready')
    }
  }, [entered])

  if (!entered) {
    return <EntranceGate onEnter={() => setEntered(true)} />
  }

  return <div className="animate-in fade-in duration-700">{children}</div>
}
