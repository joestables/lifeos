import { afterEach, describe, expect, it, vi } from 'vitest'
import { canListen, listen, withSpoken } from './speech'

const native = vi.hoisted(() => ({
  speechState: vi.fn(),
  listen: vi.fn(),
  stopListening: vi.fn(() => Promise.resolve()),
  cancelListening: vi.fn(() => Promise.resolve()),
  addListener: vi.fn(),
}))
vi.mock('@/native/lifeos', () => ({ LifeosNative: native }))
const inApp = () => {
  ;(globalThis as { Capacitor?: unknown }).Capacitor = {
    isNativePlatform: () => true,
    getPlatform: () => 'android',
  }
}
afterEach(() => {
  delete (globalThis as { Capacitor?: unknown }).Capacitor
  delete (window as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition
  vi.clearAllMocks()
})

describe('CHT-012: speaking', () => {
  it('is offered only where the device can: not in a browser without it, nor an older app', async () => {
    expect(await canListen()).toBe(false)
    inApp()
    native.speechState.mockRejectedValueOnce(new Error('not implemented'))
    expect(await canListen()).toBe(false)
    native.speechState.mockResolvedValueOnce({ available: true })
    expect(await canListen()).toBe(true)
  })

  it('in the app, the words come as they are heard, then as they end', async () => {
    inApp()
    const remove = vi.fn(() => Promise.resolve())
    native.addListener.mockImplementationOnce((_: string, on: (e: { words: string }) => void) => {
      on({ words: 'remind me' })
      return Promise.resolve({ remove })
    })
    native.listen.mockResolvedValueOnce({ words: 'remind me at nine' })
    const heard: string[] = []
    const why = await new Promise((onEnd) => listen({ onWords: (w) => heard.push(w), onEnd }))
    expect(heard).toEqual(['remind me', 'remind me at nine'])
    expect(why).toBeNull()
    expect(remove).toHaveBeenCalled()
  })

  it('says why there is nothing, in one of its own words', async () => {
    inApp()
    native.addListener.mockResolvedValue({ remove: () => Promise.resolve() })
    for (const [said, why] of [
      ['denied', 'denied'],
      ['Something odd', 'failed'],
    ]) {
      native.listen.mockRejectedValueOnce(new Error(said))
      expect(await new Promise((onEnd) => listen({ onWords: () => {}, onEnd }))).toBe(why)
    }
  })

  it('goes after what was typed', () => {
    expect(withSpoken('Dinner ', 'on Friday')).toBe('Dinner on Friday')
    expect(withSpoken('', 'on Friday')).toBe('on Friday')
  })
})
