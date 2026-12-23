import type { AnyRoute, AnyRouter } from '@tanstack/react-router'
import { loadAhead } from '@/lib/load-ahead'

/** The pages one tap from the drawer, then those one tap from them. */
const PAGES = [
  '/_app/today',
  '/_app/calendar',
  '/_app/notes',
  '/_app/gym/',
  '/_app/recipes/',
  '/_app/wardrobe',
  '/_app/item/$id',
  '/_app/recipes/$id',
  '/_app/gym/workouts/$id',
  '/_app/shopping/$id',
]

/**
 * Loads the other pages' code once the first page is drawn and the device
 * is idle, a page at a time, so the first tap on each opens it as quickly
 * as the next. Only the code: nothing is fetched from the database.
 */
export async function preloadPages(router: AnyRouter): Promise<void> {
  for (const id of PAGES) {
    const route = (router.routesById as Record<string, AnyRoute | undefined>)[id]
    if (route) await loadAhead(() => router.loadRouteChunk(route))
  }
}
