/** Runs `work` once the page has nothing else to do; at the latest after `latest` ms, if given. */
export function whenIdle(work: () => void, latest?: number): void {
  if (typeof requestIdleCallback === 'function')
    requestIdleCallback(work, latest === undefined ? undefined : { timeout: latest })
  // Safari has no idle callback.
  else setTimeout(work, 200)
}
