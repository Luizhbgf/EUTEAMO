'use client'

import { useMemo, useState } from 'react'
import { MomentCard } from '@/components/moment-card'
import { MomentComposer } from '@/components/moment-composer'
import { CATEGORY_LABELS, MOMENT_CATEGORIES, type EditorialMoment, type MomentCategory, type MomentNote } from '@/lib/moment-types'

const filters: { value: 'todos' | MomentCategory; label: string }[] = [
  { value: 'todos', label: 'Todos' },
  ...MOMENT_CATEGORIES.map((value) => ({ value, label: CATEGORY_LABELS[value] })),
]

export function MomentFeed({ initialMoments, canManage }: { initialMoments: EditorialMoment[]; canManage: boolean }) {
  const [moments, setMoments] = useState(initialMoments)
  const [active, setActive] = useState<'todos' | MomentCategory>('todos')
  const visibleMoments = useMemo(() => active === 'todos' ? moments : moments.filter((moment) => moment.category === active), [active, moments])

  function addMoment(moment: EditorialMoment) {
    setMoments((current) => [moment, ...current])
  }

  function addNote(momentId: string, note: MomentNote) {
    setMoments((current) => current.map((moment) => moment.id === momentId ? { ...moment, notes: [...moment.notes, note] } : moment))
  }

  function updateMoment(updated: EditorialMoment) {
    setMoments((current) => current.map((moment) => moment.id === updated.id ? updated : moment))
  }

  return (
    <section aria-labelledby="moments-title" className="pt-12 sm:pt-16">
      <div className="mb-7 flex flex-col gap-5 border-b border-border/80 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="eyebrow text-primary">capítulos da nossa história</p><h2 id="moments-title" className="mt-2 font-serif text-4xl leading-none text-foreground sm:text-5xl">Pequenas eternidades</h2><p className="mt-3 text-sm text-muted-foreground">{moments.length} lembranças guardadas com carinho</p></div>
        {canManage && <MomentComposer onCreated={addMoment} />}
      </div>
      <nav aria-label="Filtrar memórias por capítulo" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-3 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        {filters.map((filter) => <button key={filter.value} type="button" onClick={() => setActive(filter.value)} aria-pressed={active === filter.value} className={`shrink-0 border px-3 py-2 text-xs transition-colors ${active === filter.value ? 'border-foreground bg-foreground text-background' : 'border-border text-muted-foreground hover:border-foreground hover:text-foreground'}`}>{filter.label}</button>)}
      </nav>
      <div className="mt-2">
        {visibleMoments.length ? visibleMoments.map((moment, index) => <MomentCard key={moment.id} moment={moment} onNoteAdded={addNote} onMomentUpdated={updateMoment} canManage={canManage} reverseLayout={index % 2 === 1} />) : <div className="border-b border-border py-16 text-center"><p className="font-serif text-3xl">Este capítulo ainda está por escrever.</p><p className="mt-2 text-sm text-muted-foreground">{canManage ? 'Guarde aqui a próxima lembrança.' : 'Em breve, uma nova lembrança encontrará seu lugar.'}</p></div>}
      </div>
    </section>
  )
}
