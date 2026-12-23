import { whenIdle } from './when-idle'

let loading = 0
/** Whether code is being loaded before it is asked for: if it is gone, that is no one's concern yet. */
export const loadingAhead = () => loading > 0

/**
 * Loads code once the page is idle, before it is needed. One that can't be
 * (offline, or replaced by a deploy) is loaded when it is.
 */
export function loadAhead(load: () => unknown): Promise<void> {
  return new Promise((resolve) =>
    whenIdle(() => {
      loading++
      void Promise.resolve()
        .then(load)
        .catch(() => undefined)
        .then(() => {
          loading--
          resolve()
        })
    }),
  )
}
