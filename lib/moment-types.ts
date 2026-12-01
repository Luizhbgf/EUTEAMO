export const MOMENT_CATEGORIES = ['encontros', 'viagens', 'cotidiano', 'marcos', 'cultura', 'cartas', 'jogos'] as const
export type MomentCategory = (typeof MOMENT_CATEGORIES)[number]

export type MomentNote = {
  id: string
  moment_id: string
  author_name: string
  content: string
  created_at: string
}

export type EditorialMoment = {
  id: string
  title: string
  caption: string
  location: string
  moment_date: string
  image_url: string | null
  category: MomentCategory
  is_locked: boolean
  unlock_at: string | null
  created_at: string
  notes: MomentNote[]
}

export const CATEGORY_LABELS: Record<MomentCategory, string> = {
  encontros: 'Primeiro encontro',
  viagens: 'Viagens',
  cotidiano: 'Cotidiano',
  marcos: 'Marcos',
  cultura: 'Cultura & rolês',
  cartas: 'Cartas',
  jogos: 'Noites de jogos',
}
