'use client'

import { useEffect, type ReactNode } from 'react'

export function AppShell({ children }: { children: ReactNode }) {
  useEffect(() => {
    document.documentElement.classList.add('reveal-ready')
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.12 })
    const observeTargets = (root: ParentNode) => root.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-visible)').forEach((target) => observer.observe(target))
    observeTargets(document)
    const mutations = new MutationObserver((records) => records.forEach((record) => record.addedNodes.forEach((node) => {
      if (node instanceof HTMLElement) {
        if (node.matches('[data-reveal]')) observer.observe(node)
        observeTargets(node)
      }
    })))
    mutations.observe(document.body, { childList: true, subtree: true })
    return () => {
      mutations.disconnect()
      observer.disconnect()
      document.documentElement.classList.remove('reveal-ready')
    }
  }, [])

  return <div className="animate-in fade-in duration-700">{children}</div>
}
