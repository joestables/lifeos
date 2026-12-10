import { useState } from 'react'
import type { CardSize } from '@/components/lifeos'
import { DEFAULT_VIEW, SORTS, type LibraryView } from '@/lib/recipes'

const KEY = 'lifeos.recipes.library'

type Kept = Omit<LibraryView, 'search'> & { size: CardSize }

const DEFAULT: Kept = { ...DEFAULT_VIEW, size: 'M' }

/** Kept before the State pills: one state of All · Draft · Complete. */
const WAS_STATE: Record<string, string> = { draft: 'Draft', complete: 'Complete' }

function read(): Kept {
  try {
    const kept = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Kept> & {
      state?: string
    }
    const out: Kept = {
      chosen: { ...kept.chosen },
      sort: kept.sort ?? DEFAULT.sort,
      sortDir: DEFAULT.sortDir,
      group: kept.group ?? DEFAULT.group,
      size: kept.size ?? DEFAULT.size,
    }
    const was = kept.state && WAS_STATE[kept.state]
    if (was && !out.chosen.State) out.chosen.State = [was]
    // Kept before sorts had a way round: each its own.
    out.sortDir = kept.sortDir ?? SORTS.find((o) => o.value === out.sort)?.initial ?? 'desc'
    return out
  } catch {
    return DEFAULT
  }
}

/**
 * The library's filters (its State pills among them), sort, group and card
 * size, kept for next time on this device (RCP-001 2, 4, 6, 7); the search
 * is for this visit.
 */
export function useLibraryView() {
  const [kept, setKept] = useState(read)
  const [search, setSearch] = useState('')
  const change = (patch: Partial<Kept>) =>
    setKept((k) => {
      const next = { ...k, ...patch }
      try {
        localStorage.setItem(KEY, JSON.stringify(next))
      } catch {
        // Kept for this visit only.
      }
      return next
    })
  const view: LibraryView = { ...kept, search }
  return {
    view,
    size: kept.size,
    change,
    setSearch,
  }
}
