'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { Download } from 'lucide-react'

type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }

function subscribePwaStatus(onChange: () => void) {
  const displayMode = window.matchMedia('(display-mode: standalone)')
  displayMode.addEventListener('change', onChange)
  window.addEventListener('appinstalled', onChange)
  return () => { displayMode.removeEventListener('change', onChange); window.removeEventListener('appinstalled', onChange) }
}

function isInstalled() {
  return window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true
}

function isIosDevice() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent) && !(navigator as Navigator & { standalone?: boolean }).standalone
}

function subscribeNever() { return () => undefined }

export function PwaInstall() {
  const [installEvent, setInstallEvent] = useState<InstallPromptEvent | null>(null)
  const [showIosHelp, setShowIosHelp] = useState(false)
  const installed = useSyncExternalStore(subscribePwaStatus, isInstalled, () => false)
  const ios = useSyncExternalStore(subscribeNever, isIosDevice, () => false)
  useEffect(() => {
    if ('serviceWorker' in navigator) void navigator.serviceWorker.register('/sw.js').catch(() => undefined)
    const handlePrompt = (event: Event) => { event.preventDefault(); setInstallEvent(event as InstallPromptEvent) }
    const handleInstalled = () => setInstallEvent(null)
    window.addEventListener('beforeinstallprompt', handlePrompt)
    window.addEventListener('appinstalled', handleInstalled)
    return () => { window.removeEventListener('beforeinstallprompt', handlePrompt); window.removeEventListener('appinstalled', handleInstalled) }
  }, [])

  async function install() {
    if (!installEvent) { setShowIosHelp((open) => !open); return }
    await installEvent.prompt()
    await installEvent.userChoice
    setInstallEvent(null)
  }
  if (installed || (!installEvent && !ios)) return null
  return <div className="relative">
    <button type="button" onClick={install} aria-expanded={ios && showIosHelp} className="inline-flex min-h-9 items-center gap-2 border border-border px-3 py-2 text-xs text-foreground hover:border-primary"><Download className="size-3.5" aria-hidden="true" />Instalar app</button>
    {ios && showIosHelp && <p role="status" className="absolute right-0 top-full z-20 mt-2 w-64 border border-border bg-background p-3 text-xs leading-5 text-foreground shadow-xl">No Safari, toque em Compartilhar e depois em “Adicionar à Tela de Início”.</p>}
  </div>
}
