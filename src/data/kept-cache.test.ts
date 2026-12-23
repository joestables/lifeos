import { QueryClient } from '@tanstack/react-query'
import { persistQueryClientSave } from '@tanstack/react-query-persist-client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { itemsKey } from './items'
import { deviceReady, isDeviceRead, keepCache, readDevice } from './kept-cache'
import { CACHE_SHAPE, persister, queryClient } from './queryClient'

describe('what the device keeps', () => {
  it('OFF-005: is read once, then counted as out of date', async () => {
    const before = new QueryClient()
    before.setQueryData(itemsKey, [{ id: 'a' }])
    await persistQueryClientSave({ queryClient: before, persister, buster: CACHE_SHAPE })
    expect(isDeviceRead()).toBe(false)
    await deviceReady()
    expect(isDeviceRead()).toBe(true)
    expect(queryClient.getQueryData(itemsKey)).toEqual([{ id: 'a' }])
    expect(queryClient.getQueryState(itemsKey)?.isInvalidated).toBe(true)
    expect(readDevice()).toBe(readDevice())
  })

  describe('kept again', () => {
    beforeEach(() => vi.useFakeTimers())
    afterEach(() => {
      vi.restoreAllMocks()
      vi.useRealTimers()
    })

    it('ADR-0042: once for all that changed together, and only for data', async () => {
      const save = vi.spyOn(persister, 'persistClient').mockResolvedValue(undefined)
      const stop = keepCache()
      queryClient.setQueryData(itemsKey, [{ id: 'b' }])
      queryClient.setQueryData(['labels'], [])
      expect(save).not.toHaveBeenCalled()
      await vi.advanceTimersByTimeAsync(3500)
      expect(save).toHaveBeenCalledTimes(1)
      // Counted as out of date is not a change of data.
      await queryClient.invalidateQueries()
      await vi.advanceTimersByTimeAsync(3500)
      expect(save).toHaveBeenCalledTimes(1)
      stop()
    })

    it('ADR-0042: at once when the app is put away', () => {
      const save = vi.spyOn(persister, 'persistClient').mockResolvedValue(undefined)
      const stop = keepCache()
      queryClient.setQueryData(itemsKey, [{ id: 'c' }])
      vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden')
      document.dispatchEvent(new Event('visibilitychange'))
      expect(save).toHaveBeenCalledTimes(1)
      stop()
    })
  })
})
