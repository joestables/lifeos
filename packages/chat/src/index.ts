/**
 * Chat's conversation (ADR-0073), as the app and the `ai` Edge Function both
 * read it: a message and the cards under its words.
 */
import type { AiRefusal, ImportedRecipe } from '../../food/src/imported.ts'

/** An Item as a card shows it: when it is, in words, as it was then. */
export interface ChatItem {
  id: string
  type: string
  title: string
  when: string | null
}

/** One thing that puts back what Chat did, done by the app as any write is (CHT-005 4). */
export type ChatUndo =
  | { do: 'archive'; id: string }
  | { do: 'restore'; id: string }
  | { do: 'delete_following'; id: string }
  | { do: 'update'; id: string; patch: Record<string, unknown> }
  | { do: 'alert'; id: string; alert: string; patch: Record<string, unknown> }
  | { do: 'unline'; id: string; list: string }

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
}

export type ChatCard =
  /** `failed`: the titles of any that didn't work. */
  | { kind: 'made'; items: ChatMade[]; failed?: string[] }
  | { kind: 'found'; items: ChatItem[] }
  | { kind: 'which'; items: ChatItem[] }
  | { kind: 'confirm'; choices: ChatChoice[]; state: 'waiting' | 'done' | 'cancelled' }
  | { kind: 'recipe'; recipe: ImportedRecipe; link: string | null }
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

/**
 * Whether a line is only a reminder, so the device saves it without asking
 * the AI (CHT-008 1): it begins "remind me", asks one thing, and doesn't
 * repeat. The device's own reading must find exactly one time in it too.
 */
export function onlyAReminder(text: string): boolean {
  const t = text.trim().toLowerCase()
  return (
    /^remind me\b/.test(t) &&
    !/\b(and|every|each|daily|weekly|monthly|before|after|then|also)\b|[?\n;]/.test(t)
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
