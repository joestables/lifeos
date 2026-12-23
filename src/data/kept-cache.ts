import { dehydrate } from '@tanstack/react-query'
import { persistQueryClientRestore } from '@tanstack/react-query-persist-client'
import { whenIdle } from '@/lib/when-idle'
import { queue } from './index'
import { persister, persistOptions, queryClient } from './queryClient'

/**
 * The query cache kept on the device (OFF-005, ADR-0042): read once as the
 * app starts, before its first page is drawn, and written again a moment
 * after what it holds has changed.
 */

let reading: Promise<void> | undefined
let read = false

/** Whether what the device keeps has been read. */
export const isDeviceRead = () => read

/**
 * What the device keeps — the cached queries and the writes not yet sent —
 * read once, asked for as soon as the app's code runs. The queries are then
 * refreshed, however recently they were saved: a write may have reached the
 * server since.
 */
export function readDevice(): Promise<void> {
  return (reading ??= Promise.all([
    persistQueryClientRestore({ queryClient, ...persistOptions })
      .then(() => queryClient.invalidateQueries())
      // Unreadable: the queries are fetched as on a first visit.
      .catch(() => undefined),
    queue.load().catch(() => undefined),
  ]).then(() => {
    read = true
  }))
}

/** The longest a page waits for the device: past it, it is drawn and filled in. */
const LONGEST = 1000

/**
 * Resolves once what the device keeps has been read, so a page's first
 * drawing has it, rather than being drawn empty and then again.
 */
export function deviceReady(): Promise<void> {
  if (read) return Promise.resolve()
  return Promise.race([readDevice(), new Promise<void>((r) => setTimeout(r, LONGEST))])
}

/** How long after a change the cache is kept again: a refresh's queries go together. */
const PAUSE = 1000

/**
 * Keeps the cache as it changes: only when a query's data has, once for
 * all that change together, while nothing else is going on, and at once
 * when the app is put away. Returns a function that stops.
 */
export function keepCache(): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined
  let changed = false
  const save = () => {
    clearTimeout(timer)
    timer = undefined
    if (!changed) return
    changed = false
    void persister.persistClient({
      buster: persistOptions.buster,
      timestamp: Date.now(),
      clientState: dehydrate(queryClient, persistOptions.dehydrateOptions),
    })
  }
  const stop = queryClient.getQueryCache().subscribe((event) => {
    const data =
      event.type === 'removed' || (event.type === 'updated' && event.action.type === 'success')
    if (!data) return
    changed = true
    timer ??= setTimeout(() => whenIdle(save, 2000), PAUSE)
  })
  const onHidden = () => document.visibilityState === 'hidden' && save()
  document.addEventListener('visibilitychange', onHidden)
  return () => {
    stop()
    clearTimeout(timer)
    document.removeEventListener('visibilitychange', onHidden)
  }
}
