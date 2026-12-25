/**
 * Chat's conversation (ADR-0073), as the app and the `ai` Edge Function both
 * read it: a message and the cards under its words.
 */
import type { AiRefusal, ImportedRecipe } from '../../food/src/imported.ts'
import { addDays, describeRule, nextOccurrence } from '../../recurrence/src/index.ts'

/** An Item as a card shows it: when it is, in words, as it was then. */
export interface ChatItem {
  id: string
  type: string
  title: string
  when: string | null
}

/** An Alert as core.add_alert takes it, on one of its Item's dates. */
export type AlertWhen = {
  anchor: 'do_on' | 'due_on' | 'starts_at' | null
  offset_days: number
  at_time: string | null
  offset_minutes: number
  fixed_at: string | null
  alarm: boolean
}

/** Alerts in words, as the app says them: "1 hour before and at the start". */
export function alertSays(alerts: readonly AlertWhen[]): string {
  const many = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`
  const says = (a: AlertWhen) => {
    if (!a.anchor) return 'at a set time'
    const at = a.at_time ? ` at ${a.at_time.slice(0, 5)}` : ''
    if (a.anchor === 'starts_at' && !at && !a.offset_days) {
      const n = -a.offset_minutes
      if (!n) return 'at the start'
      return `${n % 1440 === 0 ? many(n / 1440, 'day') : n % 60 === 0 ? many(n / 60, 'hour') : many(n, 'minute')} before`
    }
    const day = a.offset_days
      ? `${many(Math.abs(a.offset_days), 'day')} ${a.offset_days < 0 ? 'before' : 'after'}`
      : 'on the day'
    return `${day}${a.anchor === 'due_on' ? ' it’s due' : ''}${at}`
  }
  const all = alerts.map((a) => `${says(a)}${a.alarm ? ' (alarm)' : ''}`)
  const words = all.length > 1 ? `${all.slice(0, -1).join(', ')} and ${all.at(-1)}` : (all[0] ?? '')
  return words.charAt(0).toUpperCase() + words.slice(1)
}

/** One thing that puts back what Chat did, done by the app as any write is (CHT-005 4). */
export type ChatUndo =
  | { do: 'archive'; id: string }
  | { do: 'restore'; id: string }
  | { do: 'delete_following'; id: string }
  | { do: 'update'; id: string; patch: Record<string, unknown> }
  | { do: 'alert'; id: string; alert: string; patch: Record<string, unknown> }
  /** My Alerts on it: those made go, those it had come back. */
  | { do: 'alerts'; id: string; remove: string[]; add: Record<string, unknown>[] }
  | { do: 'unline'; id: string; list: string }
  | { do: 'routine'; id: string; patch: Record<string, unknown> }

export type ChatDid = 'made' | 'changed' | 'done' | 'deleted' | 'added'

export interface ChatMade extends ChatItem {
  did: ChatDid
  undo: ChatUndo[]
  undone?: boolean
}

/** Something Chat would do, checked, waiting for my OK (CHT-005 2). */
export interface ChatChoice extends ChatItem {
  did: ChatDid
  /** What to do, for the server alone to read. */
  act: unknown
  /** Already an Item of mine on that day: unticked to start (CHT-007 4). */
  already?: boolean
  /** Another source gives it another date, in words: unticked to start (CHT-014). */
  doubt?: string
  /** Why Chat suggests it, in words (CHT-011). */
  why?: string
  /** A suggested outfit's garments. */
  garments?: { id: string; title: string }[]
}

export type ChatCard =
  /** `failed`: the titles of any that didn't work. */
  | { kind: 'made'; items: ChatMade[]; failed?: string[] }
  | { kind: 'found'; items: ChatItem[] }
  | { kind: 'which'; items: ChatItem[] }
  | { kind: 'confirm'; choices: ChatChoice[]; state: 'waiting' | 'done' | 'cancelled' }
  | { kind: 'recipe'; recipe: ImportedRecipe; link: string | null }
  /** A Routine to start, waiting for my OK (ROU-001 1). */
  | { kind: 'routine'; routine: RoutineDraft; state: 'waiting' | 'done' | 'cancelled' }
  /** My Routines, as they are now: read by the app, not kept here (ROU-005 1). */
  | { kind: 'routines' }
  /** On a message of mine: it came with a photo, kept only until read (CHT-010 3). */
  | { kind: 'photo' }
  | { kind: 'web'; searched: string | null; pages: { title: string; url: string }[] }

export interface ChatMessage {
  id: string
  role: 'me' | 'chat'
  text: string
  cards: ChatCard[]
  reply_to: string | null
  created_at: string
}

/** The Item open beside Chat (CHT-013): a Recipe with the Variation it is open on. */
export interface ChatOpen {
  item: string
  variation?: string
}

/** What `chat` and `chat.confirm` answer: the reply, or the message with its cards as they are now. */
export type ChatAnswer = { ok: true; message: ChatMessage } | { ok: false; reason: AiRefusal }

/** The longest a message of mine may be. */
export const LONGEST_MESSAGE = 8000

/**
 * Whether a line is only a reminder, so the device saves it without asking
 * the AI (CHT-008 1): it begins "remind me", asks one thing, and doesn't
 * repeat, ask ("remind me what I have on") or mean something said before
 * ("remind me about that at 9"). The device's own reading must find exactly
 * one time in it too.
 */
export function onlyAReminder(text: string): boolean {
  const t = text.trim().toLowerCase()
  return (
    /^remind me\b/.test(t) &&
    !/\b(and|every|each|daily|weekly|monthly|yearly|weekdays?|weekends?|before|after|then|also|instead)\b|[?\n;]/.test(
      t,
    ) &&
    !/^remind me[\s,]+(what|when|which|who|where|how|why|if|whether|it|this|that)\b/.test(t) &&
    !/\b(about|of|for|do|with) (it|this|that|them|these|those)\b/.test(t)
  )
}

/** "remind me 9am tomorrow to text John" without its beginning, for `readLine`. */
export const withoutRemindMe = (text: string) =>
  text.trim().replace(/^remind me\b[\s,:]*(?:to\s+)?/i, '')

/** Whether my words just say yes to what waits (CHT-005 2), so the AI needn't be asked. */
export const saysYes = (text: string) =>
  /^(yes|yep|yeah|ok|okay|sure|go ahead|do it|confirm|add (them|it|all)( all)?|yes,? (please|add (them|it)|do it))[.!\s]*$/i.test(
    text.trim(),
  )

export const saysNo = (text: string) =>
  /^(no|nope|cancel|don'?t|never ?mind|no,? (thanks|thank you))[.!\s]*$/i.test(text.trim())

// ---------------------------------------------------------------------------
// Routines (ADR-0074)

/** What a Routine may do by itself (ROU-002 1). */
export type RoutineAllow = 'make' | 'change' | 'done' | 'shop'

export interface RoutineConfig {
  team?: string
  sport?: string
  women?: boolean
  /** New matches are added by themselves, only when I asked for that. */
  add?: boolean
  /** The Alerts I asked for on those. */
  alerts?: AlertWhen[]
}

export interface RoutineDraft {
  id: string
  name: string
  words: string
  kind: 'fixtures' | 'chat'
  config: RoutineConfig
  allow: RoutineAllow[]
  rule: string
  /** "07:00", where I am. */
  at_time: string
}

/** "Every day, 07:00". */
export const routineWhen = (rule: string, time: string, today: string) =>
  `${describeRule(rule, today)}, ${time.slice(0, 5)}`

/** What it does by itself, in the card's words: worked out here, never written by the AI. */
export function routineDoes(r: Pick<RoutineDraft, 'kind' | 'allow' | 'config'>): string[] {
  if (r.kind === 'fixtures')
    return [
      'Moves matches on your Calendar when their day or time changes',
      r.config.add ? 'Adds new matches' : 'Tells you of new matches, to add',
      ...(r.config.alerts?.length
        ? [`Alerts on those: ${alertSays(r.config.alerts).replace(/^./, (c) => c.toLowerCase())}`]
        : []),
    ]
  const does = {
    make: 'Adds reminders, tasks, events and notes',
    change: 'Changes or moves what it is about',
    done: 'Ticks things off',
    shop: 'Adds to your food shop',
  }
  return r.allow.length
    ? r.allow.map((a) => does[a])
    : ['Only tells you: it changes nothing by itself']
}

/** The next time a Routine runs after a moment. `instant` is a wall-clock time's moment where I am. */
export function nextRun(
  r: Pick<RoutineDraft, 'rule' | 'at_time'>,
  after: Date,
  today: string,
  instant: (day: string, time: string) => string,
): string | null {
  let day = nextOccurrence(r.rule, today, today, true)
  for (let n = 0; day && n < 3; n++) {
    const at = instant(day, r.at_time.slice(0, 5))
    if (Date.parse(at) > after.getTime()) return at
    day = nextOccurrence(r.rule, today, addDays(day, 1), true)
  }
  return null
}

/** Whether I only ask to see my Routines, so the AI needn't be asked (ROU-005 1). */
export const asksForRoutines = (text: string) =>
  /^((what|which) routines? (do i have|have i got|are (there|running|on))|(show|list|see)( me)?( all)?( my)? routines|(my )?routines)[?.!\s]*$/i.test(
    text.trim(),
  )
