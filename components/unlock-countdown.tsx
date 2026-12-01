'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

function remaining(target: number, now: number) {
  const seconds = Math.max(0, Math.floor((target - now) / 1000))
  return {
    days: Math.floor(seconds / 86400),
    hours: Math.floor((seconds % 86400) / 3600),
    minutes: Math.floor((seconds % 3600) / 60),
    seconds: seconds % 60,
  }
}

export function UnlockCountdown({ unlockAt }: { unlockAt: string }) {
  const router = useRouter()
  const target = new Date(unlockAt).getTime()
  const [now, setNow] = useState(0)

  useEffect(() => {
    const initial = window.setTimeout(() => setNow(Date.now()), 0)
    const interval = window.setInterval(() => setNow(Date.now()), 1000)
    return () => {
      window.clearTimeout(initial)
      window.clearInterval(interval)
    }
  }, [])

  useEffect(() => {
    const delay = target - Date.now()
    if (delay <= 0) return
    const timer = window.setTimeout(() => router.refresh(), delay + 250)
    return () => window.clearTimeout(timer)
  }, [router, target])

  if (now === 0) return <span className="tabular-nums">—</span>
  const time = remaining(target, now)
  if (target <= now) return <span>Abrindo a memória…</span>
  return <span className="tabular-nums">{time.days}d&nbsp; {String(time.hours).padStart(2, '0')}:{String(time.minutes).padStart(2, '0')}:{String(time.seconds).padStart(2, '0')}</span>
}
