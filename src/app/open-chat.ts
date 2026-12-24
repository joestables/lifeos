import type { ChatOpen } from '@/data'
import { useParams, useRouterState, useSearch } from '@tanstack/react-router'
import { createContext, useContext } from 'react'

/** Whether Chat is open, and what opens or closes it (CHT-001). */
export const ChatState = createContext<{ open: boolean; toggle: () => void }>({
  open: false,
  toggle: () => {},
})
export const useChatState = () => useContext(ChatState)

const text = (v: unknown) => (typeof v === 'string' ? v : undefined)

/**
 * The Item open on this page (CHT-013): one in a popup over it, else the
 * page's own (a Recipe on the Variation shown, a workout, a shop, a Note on
 * a phone), else the garment or outfit open in Wardrobe.
 */
export function useItemOpen(): ChatOpen | null {
  const search = useSearch({ strict: false }) as Record<string, unknown>
  const params = useParams({ strict: false }) as Record<string, string | undefined>
  const path = useRouterState({ select: (s) => s.location.pathname })
  if (text(search.item) && !search.new) return { item: text(search.item)! }
  if (params.id && /^\/(recipes|item|shopping|gym\/(workouts|templates|exercises))\//.test(path)) {
    const variation = path.startsWith('/recipes/') ? text(search.variation) : undefined
    return { item: params.id, ...(variation ? { variation } : {}) }
  }
  if (path.startsWith('/wardrobe')) {
    const item = text(search.garment) ?? text(search.outfit)
    if (item) return { item }
  }
  return null
}

/** Whether an Item's popup is open over the page. */
export function useItemOver(): boolean {
  const search = useSearch({ strict: false }) as Record<string, unknown>
  return !!text(search.item)
}
