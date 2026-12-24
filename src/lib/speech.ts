import { isAndroidApp } from '@/native/platform'

/**
 * Speaking to Chat (CHT-012): what I say as words, by the device's own
 * recogniser — Android's in the app, the browser's elsewhere — so LifeOS
 * never has the sound.
 */

/** Why nothing was heard; `stopped` and `nothing` need no telling. */
export type SpeechEnd = 'nothing' | 'offline' | 'denied' | 'failed' | 'stopped'

export interface Listening {
  /** I've finished: what was heard still comes. */
  stop: () => void
  /** Nothing more is wanted. */
  cancel: () => void
}

export interface Hearing {
  /** All that was heard so far, each time there is more. */
  onWords: (words: string) => void
  /** Once, when it has ended; null when it went well. */
  onEnd: (why: SpeechEnd | null) => void
}

const LANGUAGE = 'en-GB'

/** What is used of the browser's own recogniser, which TypeScript doesn't know. */
interface WebRecogniser {
  lang: string
  interimResults: boolean
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
  start(): void
  stop(): void
  abort(): void
}
type Recogniser = new () => WebRecogniser
const webRecogniser = () => {
  const w = window as { SpeechRecognition?: Recogniser; webkitSpeechRecognition?: Recogniser }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition
}

/** Whether this device can: an older Android app can't, nor some browsers. */
export async function canListen(): Promise<boolean> {
  if (!isAndroidApp()) return !!webRecogniser()
  const { LifeosNative } = await import('@/native/lifeos')
  return LifeosNative.speechState().then(
    (s) => s.available,
    () => false,
  )
}

export const listen = (hearing: Hearing): Listening =>
  isAndroidApp() ? listenOnAndroid(hearing) : listenInBrowser(hearing)

function listenInBrowser({ onWords, onEnd }: Hearing): Listening {
  const r = new (webRecogniser()!)()
  let why: SpeechEnd | null = null
  r.lang = LANGUAGE
  r.interimResults = true
  r.onresult = (e) =>
    onWords(
      Array.from(e.results, (x) => x[0]?.transcript ?? '')
        .join('')
        .trim(),
    )
  r.onerror = ({ error }) => {
    why =
      (
        {
          'no-speech': 'nothing',
          aborted: 'stopped',
          network: 'offline',
          'not-allowed': 'denied',
          'service-not-allowed': 'denied',
        } as const
      )[error] ?? 'failed'
  }
  r.onend = () => onEnd(why)
  r.start()
  return { stop: () => r.stop(), cancel: () => r.abort() }
}

const ENDS: readonly string[] = ['nothing', 'offline', 'denied', 'stopped']

function listenOnAndroid({ onWords, onEnd }: Hearing): Listening {
  const native = import('@/native/lifeos').then((m) => m.LifeosNative)
  void (async () => {
    const plugin = await native
    const heard = await plugin.addListener('speech', ({ words }) => onWords(words))
    let why: SpeechEnd | null = null
    try {
      onWords((await plugin.listen({ language: LANGUAGE })).words)
    } catch (e) {
      const said = String((e as Error).message)
      why = ENDS.includes(said) ? (said as SpeechEnd) : 'failed'
    }
    await heard.remove()
    onEnd(why)
  })().catch(() => onEnd('failed'))
  const tell = (how: 'stopListening' | 'cancelListening') => () =>
    void native.then((p) => p[how]()).catch(() => {})
  return { stop: tell('stopListening'), cancel: tell('cancelListening') }
}

/** What is spoken goes after what was typed. */
export const withSpoken = (typed: string, words: string) =>
  [typed.trimEnd(), words].filter(Boolean).join(' ')
