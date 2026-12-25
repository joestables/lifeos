import type {
  ChatAnswer,
  ChatCard,
  ChatChoice,
  ChatMessage,
  ChatOpen,
  ChatUndo,
} from '@lifeos/chat'
import type { AiRefusal } from '@lifeos/food'
import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { useQueueEntries } from './hooks'
import { newId } from './ids'
import type { WriteQueue } from './queue/queue'
import type { QueueEntry } from './queue/store'
import { queryClient } from './queryClient'
import { supabase } from './supabase'
import type { Json } from './database.types'

export type { ChatCard, ChatChoice, ChatMessage, ChatOpen, ChatUndo }

/** The conversation (CHT-009): mine, on every device. */
export const chatKey = ['core', 'chat'] as const

/** After this long with nothing said, the next message begins a new one (CHT-009 3). */
const LASTS = 24 * 60 * 60 * 1000

export async function fetchChat(): Promise<ChatMessage[]> {
  const { data, error } = await supabase()
    .from('chat_messages')
    .select('id, role, text, cards, reply_to, created_at')
    .order('seq', { ascending: false })
    .limit(100)
  if (error) throw error
  return (data as unknown as ChatMessage[]).reverse()
}

/** How long an answer is waited for: past the server's own limit, it never came. */
const ANSWER_WITHIN = 160_000

/** One of mine still waiting for its answer, asked from here or anywhere, and lately. */
export const unansweredIn = (messages: readonly ChatMessage[]): ChatMessage[] => {
  const answered = new Set(messages.map((m) => m.reply_to))
  return messages.filter((m) => m.role === 'me' && !answered.has(m.id))
}
export const stillComing = (m: ChatMessage, now: number) =>
  now - Date.parse(m.created_at) < ANSWER_WITHIN

/** The conversation now: what was said since the last gap of a day (CHT-009 3). */
export function sinceTheGap(messages: readonly ChatMessage[], now: number): ChatMessage[] {
  const at = (m: ChatMessage) => Date.parse(m.created_at)
  const last = messages.at(-1)
  if (!last || at(last) < now - LASTS) return []
  let from = 0
  for (let i = 1; i < messages.length; i++)
    if (at(messages[i]!) - at(messages[i - 1]!) > LASTS) from = i
  return messages.slice(from)
}

/** Lays what hasn't been sent over the conversation the server last sent. */
export function applyPendingChat(
  rows: readonly ChatMessage[],
  entries: readonly QueueEntry[],
): ChatMessage[] {
  let out = [...rows]
  for (const e of entries) {
    if (e.fn === 'clear_chat') out = []
    else if (e.fn === 'set_chat_cards') {
      const { p_id, p_cards } = e.args as { p_id: string; p_cards: unknown }
      out = out.map((m) => (m.id === p_id ? { ...m, cards: p_cards as ChatCard[] } : m))
    } else if (e.fn === 'say_in_chat') {
      const { p_messages } = e.args as { p_messages: unknown }
      for (const m of p_messages as ChatMessage[]) if (!out.some((x) => x.id === m.id)) out.push(m)
    }
  }
  return out
}

/** The conversation now, unsent changes laid over it; none once a day has gone by. */
export function useChat(queue: WriteQueue): { messages: ChatMessage[]; isLoading: boolean } {
  const entries = useQueueEntries(queue)
  // Read afresh each time Chat is opened, or come back to (CHT-009 1).
  const query = useQuery({
    queryKey: chatKey,
    queryFn: fetchChat,
    staleTime: 0,
    // Closed while it was thinking, its answer is looked for until it comes.
    refetchInterval: (q) =>
      unansweredIn(q.state.data ?? []).some((m) => stillComing(m, Date.now())) ? 3000 : false,
  })
  const messages = useMemo(() => applyPendingChat(query.data ?? [], entries), [query.data, entries])
  // As it was when Chat opened: a conversation doesn't end while it's on show.
  const [opened] = useState(() => Date.now())
  return { messages: sinceTheGap(messages, opened), isLoading: query.isLoading }
}

/** How often New chat was pressed: an answer on its way then belongs to no conversation. */
let cleared = 0

/** The conversation's own writes, queued as any other. */
export function chatWrites(queue: WriteQueue) {
  return {
    /** What was said and done on the device alone (CHT-008): my line, then its answer. */
    /** `id`: one of mine the server may have already, so it isn't said twice. */
    keepInChat(text: string, answer: string, cards: ChatCard[], id = newId()): void {
      const at = new Date().toISOString()
      const messages: ChatMessage[] = [
        { id, role: 'me', text, cards: [], reply_to: null, created_at: at },
        { id: newId(), role: 'chat', text: answer, cards, reply_to: id, created_at: at },
      ]
      queue.enqueue('say_in_chat', { p_messages: messages as unknown as Json }, [])
    },
    setChatCards(id: string, cards: ChatCard[]): void {
      queue.enqueue('set_chat_cards', { p_id: id, p_cards: cards as unknown as Json }, [])
    },
    /** New chat (CHT-009 2). */
    clearChat(): void {
      cleared++
      queue.enqueue('clear_chat', {}, [])
    },
  }
}

/** Puts a message in the conversation held here, in the place of the one it is. */
function fold(...messages: ChatMessage[]) {
  queryClient.setQueryData<ChatMessage[]>(chatKey, (old = []) => {
    const out = [...old]
    for (const m of messages) {
      const at = out.findIndex((x) => x.id === m.id)
      if (at < 0) out.push(m)
      else out[at] = m
    }
    return out
  })
}

async function ask(body: Record<string, unknown>): Promise<ChatAnswer> {
  if (!navigator.onLine) return { ok: false, reason: 'unreachable' }
  const started = Date.now()
  const { data, error } = await Promise.race([
    supabase().functions.invoke('ai', { body }),
    new Promise<{ data: ChatAnswer; error: null }>((r) =>
      setTimeout(() => r({ data: { ok: false, reason: 'slow' }, error: null }), ANSWER_WITHIN),
    ),
  ])
  if (!error) return data as ChatAnswer
  const status = (error as { context?: { status?: number } }).context?.status
  const reason: AiRefusal = !navigator.onLine
    ? 'unreachable'
    : status === 504 || status === 546 || Date.now() - started > 60_000
      ? 'slow'
      : 'failed'
  return { ok: false, reason }
}

/** What Chat did was done by the server: everything on show is read again. */
const refresh = () =>
  void queryClient.invalidateQueries({ predicate: (q) => q.queryKey[0] !== 'ai' })

/** How long to wait for unsent changes to go before asking about them. */
const SEND_FIRST = 3000

/** A photo to go with a message, as the server takes it (CHT-010). */
async function photoBody(photo: Blob): Promise<{ mime: string; data: string }> {
  const url = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('The photo can’t be read'))
    reader.readAsDataURL(photo)
  })
  return { mime: photo.type, data: url.slice(url.indexOf(',') + 1) }
}

/**
 * One message of mine, answered (ADR-0073): its unsent changes first, so
 * Chat knows of them. `id` stays the same if it is tried again, so nothing
 * is done twice (CHT-005 5).
 */
export async function askChat(
  queue: WriteQueue,
  id: string,
  text: string,
  open: ChatOpen | null,
  photo: Blob | null = null,
): Promise<ChatAnswer> {
  const before = cleared
  await Promise.race([
    queue.flush().catch(() => {}),
    new Promise<void>((r) => setTimeout(r, SEND_FIRST)),
  ])
  const send = async () =>
    ask({ task: 'chat', id, text, open, ...(photo ? { photo: await photoBody(photo) } : {}) })
  const answer = await send().catch((): ChatAnswer => ({ ok: false, reason: 'failed' }))
  if (answer.ok && cleared !== before) refresh()
  else if (answer.ok) {
    fold(
      {
        id,
        role: 'me',
        text,
        cards: photo ? [{ kind: 'photo' }] : [],
        reply_to: null,
        created_at: answer.message.created_at,
      },
      answer.message,
    )
    refresh()
  }
  return answer
}

/** A card confirmed, by its place in its message, only what is left ticked; none is a cancel (CHT-005 2, 3). */
export async function confirmChat(
  message: string,
  ids: string[],
  card: number,
): Promise<ChatAnswer> {
  const answer = await ask({ task: 'chat.confirm', message, ids, card }).catch((): ChatAnswer => ({
    ok: false,
    reason: 'failed',
  }))
  if (answer.ok) {
    fold(answer.message)
    refresh()
  }
  return answer
}

/** One of my Routines, now (ROU-005 2): what came of it is said in Chat. */
export async function runRoutine(id: string): Promise<ChatAnswer> {
  const answer = await ask({ task: 'routine.run', id }).catch((): ChatAnswer => ({
    ok: false,
    reason: 'failed',
  }))
  if (answer.ok) {
    fold(answer.message)
    refresh()
  }
  return answer
}
