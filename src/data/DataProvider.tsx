import { IsRestoringProvider, QueryClientProvider } from '@tanstack/react-query'
import { useEffect, useState, type ReactNode } from 'react'
import { queue } from './index'
import { isDeviceRead, keepCache, readDevice } from './kept-cache'
import { startHeldPhotos } from './photos'
import { queryClient } from './queryClient'

/** Wraps the app: the query cache kept on the device, and the write queue running. */
export function DataProvider({ children }: { children: ReactNode }) {
  // Nothing is fetched until what the device keeps has been read: it shows at
  // once, and then is refreshed.
  const [reading, setReading] = useState(() => !isDeviceRead())
  useEffect(() => {
    let stop: (() => void) | undefined
    let gone = false
    void readDevice().then(() => {
      if (gone) return
      setReading(false)
      stop = keepCache()
    })
    return () => {
      gone = true
      stop?.()
    }
  }, [])
  useEffect(() => {
    // Back online or opened again: what is waiting goes now, not when its backoff ends.
    const flush = () => void queue.retryNow()
    const onVisible = () => document.visibilityState === 'visible' && flush()
    // Photos held for signal start once the queue knows what is still to send.
    void queue.load().then(() => {
      flush()
      void startHeldPhotos(queue)
    })
    window.addEventListener('online', flush)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.removeEventListener('online', flush)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])
  return (
    <QueryClientProvider client={queryClient}>
      <IsRestoringProvider value={reading}>{children}</IsRestoringProvider>
    </QueryClientProvider>
  )
}
