import { readLine } from '@lifeos/capture'
import {
  LONGEST_MESSAGE,
  onlyAReminder,
  routineDoes,
  routineWhen,
  withoutRemindMe,
} from '@lifeos/chat'
import type { AiRefusal } from '@lifeos/food'
import { useNavigate, useRouterState } from '@tanstack/react-router'
import { SparklesIcon } from 'lucide-react'
import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  ChatAbout,
  ChatComposer,
  ChatConfirm,
  ChatDoing,
  ChatMine,
  ChatOffline,
  ChatPanel,
  ChatReply,
  ChatStarts,
  ItemList,
  ItemRow,
  OutfitPicture,
  RoutineList,
  RoutineStart,
  RoutineTile,
  TYPE_ICONS,
  TypeTile,
} from '@/components/lifeos'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { toast } from '@/components/ui/sonner'
import {
  addAlert,
  archiveItem,
  askChat,
  clearChat,
  confirmChat,
  createItem,
  deleteFollowing,
  deleteShopLine,
  keepInChat,
  newId,
  pauseRoutine,
  queue,
  restoreItem,
  runRoutine,
  setChatCards,
  stillComing,
  unansweredIn,
  removeAlert,
  updateAlert,
  updateItem,
  updateRoutine,
  useAllItems,
  useChat,
  usePhotoUrls,
  useRoutines,
  useSettings,
  useWardrobe,
  type ChatCard,
  type ChatChoice,
  type ChatMessage,
  type ChatOpen,
  type ChatUndo,
  type ItemFields,
  type Routine,
} from '@/data'
import { useIsMobile } from '@/hooks/use-mobile'
import { reminderAlertFields } from '@/lib/alerts'
import { fromIsoDay, isoDayOf, shortDate } from '@/lib/dates'
import { itemTitle, typeLook } from '@/lib/item-types'
import { resizePhoto } from '@/lib/photo-resize'
import { canListen, listen, withSpoken, type Listening } from '@/lib/speech'
import { AI_REFUSALS } from './ai-words'
import { setPendingImport } from './import-store'
import { useOpenItem } from './item-navigation'
import { ChatState, useItemOpen, useItemOver } from './open-chat'

/** Mine, being answered, or that couldn't be: on this device only until it is. */
interface Unanswered {
  id: string
  text: string
  open: ChatOpen | null
  /** When it was sent, to keep its place. */
  at: string
  photo?: Photo | null
  /** It had one, which isn't kept: it can't be sent again. */
  hadPhoto?: boolean
  refused?: AiRefusal
}

/** A photo to send, made small on the device, and where it shows from. */
interface Photo {
  blob: Blob
  url: string
}

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/**
 * Saves a line without the AI (CHT-008): a Reminder at its times, else a
 * Note, in the conversation with its Undo. Offline as online.
 */
function saveLine(text: string, defaultTime: string, messageId?: string) {
  const line = withoutRemindMe(text)
  const { title: read, alerts } = readLine(line, new Date(), defaultTime, [])
  const sorted = [...alerts].sort(
    (a, b) => a.day.localeCompare(b.day) || a.time.localeCompare(b.time),
  )
  const first = sorted[0]
  const title = capital((first ? read : line).replace(/^to\s+/i, '').trim()) || text
  let id: string
  if (first) {
    id = createItem('reminder', { title, do_on: first.day })
    for (const a of sorted)
      addAlert(
        id,
        reminderAlertFields({ kind: 'fixed', day: a.day, time: a.time, alarm: false }, first.day),
      )
  } else id = createItem('note', { title })
  keepInChat(
    text,
    'Done.',
    [
      {
        kind: 'made',
        items: [
          {
            id,
            type: first ? 'reminder' : 'note',
            title,
            when: first ? `${shortDate(fromIsoDay(first.day))}, ${first.time}` : null,
            did: 'made',
            undo: [{ do: 'archive', id }],
          },
        ],
      },
    ],
    messageId,
  )
}

/** Whether the device can save this line by itself: a plain reminder with one time (CHT-008 1). */
const plainReminder = (text: string, defaultTime: string) =>
  onlyAReminder(text) &&
  readLine(withoutRemindMe(text), new Date(), defaultTime, []).alerts.length === 1

/** Puts back what Chat did, as my own writes (CHT-005 4). */
function undoAll(undo: readonly ChatUndo[]) {
  for (const u of undo)
    switch (u.do) {
      case 'archive':
        archiveItem(u.id)
        break
      case 'restore':
        restoreItem(u.id)
        break
      case 'delete_following':
        deleteFollowing(u.id)
        break
      case 'update':
        updateItem(u.id, u.patch as ItemFields)
        break
      case 'alert':
        updateAlert(u.id, u.alert, u.patch)
        break
      case 'alerts':
        for (const a of u.remove) removeAlert(u.id, a)
        for (const a of u.add) addAlert(u.id, a)
        break
      case 'unline':
        deleteShopLine(u.list, u.id)
        break
      case 'routine':
        updateRoutine(u.id, u.patch)
        break
    }
}

/**
 * Chat over any page (CHT-001): Chat at the top right, or N on a computer,
 * opens and closes it. What I was typing, and what is being answered, are
 * kept while it is closed.
 */
export function ChatProvider({ children }: { children: ReactNode }) {
  const settings = useSettings(queue)
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [photo, setPhoto] = useState<Photo | null>(null)
  const [unanswered, setUnanswered] = useState<readonly Unanswered[]>([])
  // What had the cursor before Chat opened has it again after.
  const before = useRef<Element | null>(null)
  const toggle = useCallback(() => {
    setOpen((was) => {
      if (!was) before.current = document.activeElement
      return !was
    })
  }, [])
  const close = useCallback(() => {
    setOpen(false)
    if (before.current instanceof HTMLElement) before.current.focus({ preventScroll: true })
  }, [])

  // A Routine's notification opens Chat (ROU-004 1).
  const navigate = useNavigate()
  const asked = useRouterState({
    select: (s) => (s.location.search as Record<string, unknown>).chat === 'open',
  })
  useEffect(() => {
    if (!asked) return
    void navigate({ to: '/today', search: {}, replace: true }).then(() => setOpen(true))
  }, [asked, navigate])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'n' || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
      const el = e.target as HTMLElement | null
      if (el?.closest('input, textarea, select, [contenteditable="true"]')) return
      // Not while a menu or list is open, where N picks an option.
      if (e.isComposing || document.querySelector('[role="menu"], [role="listbox"]')) return
      e.preventDefault()
      toggle()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [toggle])

  const send = useCallback(
    async (
      said: string,
      about: ChatOpen | null,
      photo: Photo | null = null,
      id: string = newId(),
      at: string = new Date().toISOString(),
    ) => {
      const line = said.trim()
      if (!line && !photo) return
      if (!photo && plainReminder(line, settings.defaultAlertTime)) {
        saveLine(line, settings.defaultAlertTime)
        return
      }
      const mine: Unanswered = { id, text: line, open: about, photo, at }
      const instead = (next: Unanswered | null) => (all: readonly Unanswered[]) =>
        all.flatMap((u) => (u.id !== id ? [u] : next ? [next] : []))
      setUnanswered((all) => (all.some((u) => u.id === id) ? instead(mine)(all) : [...all, mine]))
      const answer = await askChat(id, line, about, photo?.blob)
      // Read, so let go (CHT-010 3); kept only while it may be tried again.
      if (answer.ok && photo) URL.revokeObjectURL(photo.url)
      setUnanswered(instead(answer.ok ? null : { ...mine, refused: answer.reason }))
    },
    [settings.defaultAlertTime],
  )

  const state = useMemo(() => ({ open, toggle }), [open, toggle])
  return (
    <ChatState.Provider value={state}>
      {children}
      {open && (
        <Conversation
          text={text}
          onText={setText}
          photo={photo}
          onPhoto={setPhoto}
          unanswered={unanswered}
          onUnanswered={setUnanswered}
          onSend={send}
          onClose={close}
        />
      )}
    </ChatState.Provider>
  )
}

function Conversation({
  text,
  onText,
  photo,
  onPhoto,
  unanswered,
  onUnanswered,
  onSend,
  onClose,
}: {
  text: string
  onText: (text: string) => void
  photo: Photo | null
  onPhoto: (photo: Photo | null) => void
  unanswered: readonly Unanswered[]
  onUnanswered: (next: readonly Unanswered[]) => void
  onSend: (
    text: string,
    about: ChatOpen | null,
    photo?: Photo | null,
    id?: string,
    at?: string,
  ) => Promise<void>
  onClose: () => void
}) {
  const settings = useSettings(queue)
  const { messages, isLoading } = useChat(queue)
  const input = useRef<HTMLTextAreaElement>(null)
  // Ready to type as it opens (CHT-001 3), after what was half typed.
  useEffect(() => {
    const el = input.current
    el?.focus({ preventScroll: true })
    el?.setSelectionRange(el.value.length, el.value.length)
  }, [])

  // The Item open on the page, unless I left it out.
  const here = useItemOpen()
  const over = useItemOver()
  const [leftOut, setLeftOut] = useState<string | null>(null)
  const { all } = useAllItems(queue)
  const item = here && here.item !== leftOut ? all.find((i) => i.id === here.item) : undefined
  const about = item && !item.archived_at ? here : null

  // The microphone (CHT-012): what I say goes after what I typed.
  const [hears, setHears] = useState(false)
  const [listening, setListening] = useState<Listening | null>(null)
  const hearing = useRef<Listening | null>(null)
  useEffect(() => {
    let here = true
    void canListen().then((can) => here && setHears(can))
    return () => {
      here = false
      hearing.current?.cancel()
    }
  }, [])
  const speak = () => {
    if (listening) return listening.stop()
    const typed = text
    const now: Listening = listen({
      onWords: (words) => hearing.current === now && onText(withSpoken(typed, words)),
      onEnd: (why) => {
        if (hearing.current !== now) return
        hearing.current = null
        setListening(null)
        if (why === 'denied') toast('The microphone is off for LifeOS in this device’s settings')
        else if (why === 'offline') toast('No connection')
        else if (why === 'failed') toast('That didn’t work. Try again')
      },
    })
    hearing.current = now
    setListening(now)
  }

  /** What I correct while it listens stands: it stops. */
  const typed = (value: string) => {
    const heard = hearing.current
    hearing.current = null
    setListening(null)
    heard?.cancel()
    onText(value)
  }

  // Mine with no answer that this page isn't asking about: Chat closed
  // meanwhile, or another device. Lately, it may still come; else it failed.
  const [now, setNow] = useState(() => Date.now())
  const asking = new Set(unanswered.map((u) => u.id))
  const lost = unansweredIn(messages).filter((m) => !asking.has(m.id))
  const coming = lost.some((m) => stillComing(m, now))
  useEffect(() => {
    if (!coming) return
    const tick = setInterval(() => setNow(Date.now()), 3000)
    return () => clearInterval(tick)
  }, [coming])
  const open: readonly Unanswered[] = [
    ...unanswered,
    ...lost.map((m): Unanswered => ({
      id: m.id,
      text: m.text,
      open: null,
      at: m.created_at,
      hadPhoto: m.cards.some((c) => c.kind === 'photo'),
      refused: stillComing(m, now) ? undefined : 'failed',
    })),
  ]
  const busy = open.some((u) => !u.refused)
  const [readying, setReadying] = useState(false)
  const latest = useRef<object | null>(null)
  const send = (said: string) => {
    if (busy || readying) return
    if (said.length > LONGEST_MESSAGE) {
      toast('That’s too long to send in one go')
      return
    }
    // Sent as it stands: what is still being heard isn't wanted.
    const heard = hearing.current
    hearing.current = null
    setListening(null)
    heard?.cancel()
    onText('')
    onPhoto(null)
    void onSend(said, about, photo)
  }
  const choosePhoto = (file: File | null) => {
    if (photo) URL.revokeObjectURL(photo.url)
    onPhoto(null)
    const mine = (latest.current = {})
    setReadying(!!file)
    if (!file) return
    resizePhoto(file)
      .then(({ blob }) => {
        // Another chosen meanwhile has its place.
        if (latest.current !== mine) return
        onPhoto({ blob, url: URL.createObjectURL(blob) })
        input.current?.focus({ preventScroll: true })
      })
      .catch(() => {
        if (latest.current === mine) toast('That picture can’t be used. Try another')
      })
      .finally(() => {
        if (latest.current === mine) setReadying(false)
      })
  }
  const nothing = messages.length === 0 && open.length === 0 && !isLoading
  // Each in its place: the server may have mine already, only its answer lost.
  const lines: ({ at: string } & ({ said: ChatMessage } | { open: Unanswered }))[] = [
    ...messages
      .filter((m) => !open.some((u) => u.id === m.id))
      .map((m) => ({ at: m.created_at, said: m })),
  ]
  for (const u of open) {
    if (messages.some((m) => m.reply_to === u.id)) continue
    const after = u.refused ? lines.findIndex((l) => l.at > u.at) : -1
    lines.splice(after < 0 ? lines.length : after, 0, { at: u.at, open: u })
  }
  const look = item && typeLook(item.type)
  const starts =
    item?.type === 'recipe'
      ? ['Make it a bit spicier', 'Reduce the prep time', 'When did I last cook this?']
      : ['What’s on today?', 'What did I plan for dinner?', 'Add milk to the shop']

  return (
    <ChatPanel
      onClose={onClose}
      onNew={
        nothing
          ? undefined
          : () => {
              onUnanswered([])
              if (messages.length || open.length) clearChat()
              input.current?.focus()
            }
      }
      over={over}
      latest={`${messages.at(-1)?.id}${open.map((u) => `${u.id}${u.refused}`).join()}`}
      composer={
        <>
          {nothing && <ChatStarts starts={starts} onChoose={send} />}
          {about && item && look && (
            <ChatAbout
              colour={look.colour}
              icon={look.icon}
              title={itemTitle(item)}
              onLeaveOut={() => setLeftOut(item.id)}
            />
          )}
          <ChatComposer
            inputRef={input}
            value={text}
            onValueChange={typed}
            busy={busy}
            onSend={() => send(text)}
            photo={photo?.url}
            readying={readying}
            onPhoto={choosePhoto}
            listening={!!listening}
            onListen={hears ? speak : undefined}
          />
        </>
      }
    >
      {lines.map((l) =>
        'said' in l ? (
          <Message key={l.said.id} message={l.said} onSay={send} onClose={onClose} />
        ) : (
          <Fragment key={l.open.id}>
            <ChatMine photo={l.open.photo?.url ?? (l.open.hadPhoto || undefined)}>
              {l.open.text}
            </ChatMine>
            {l.open.refused ? (
              <Refused
                unanswered={l.open}
                defaultTime={settings.defaultAlertTime}
                busy={busy}
                onRetry={() =>
                  void onSend(l.open.text, l.open.open, l.open.photo, l.open.id, l.open.at)
                }
                onSaved={() => onUnanswered(unanswered.filter((u) => u.id !== l.open.id))}
              />
            ) : (
              <ChatDoing icon={SparklesIcon} busy>
                Thinking
              </ChatDoing>
            )}
          </Fragment>
        ),
      )}
    </ChatPanel>
  )
}

/** Why it couldn't be answered, and what can be done with the line (CHT-008 2). */
function Refused({
  unanswered,
  defaultTime,
  busy,
  onRetry,
  onSaved,
}: {
  unanswered: Unanswered
  defaultTime: string
  /** Another is being answered: this one waits its turn. */
  busy: boolean
  onRetry: () => void
  onSaved: () => void
}) {
  const { refused, text, id, hadPhoto } = unanswered
  const timed = readLine(withoutRemindMe(text), new Date(), defaultTime, []).alerts.length > 0
  const words =
    refused === 'unreachable'
      ? 'No connection'
      : refused === 'allowance'
        ? 'Today’s messages are used up'
        : refused === 'failed'
          ? 'That didn’t work'
          : AI_REFUSALS[refused!]
  return (
    <ChatReply>
      <ChatOffline>{words}</ChatOffline>
      <div className="flex flex-wrap gap-2">
        {text && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              saveLine(text, defaultTime, id)
              onSaved()
            }}
          >
            Save as a {timed ? 'Reminder' : 'Note'}
          </Button>
        )}
        {refused !== 'allowance' && refused !== 'off' && !hadPhoto && (
          <Button variant="ghost" size="sm" disabled={busy} onClick={onRetry}>
            Try again
          </Button>
        )}
      </div>
    </ChatReply>
  )
}

function Message({
  message,
  onSay,
  onClose,
}: {
  message: ChatMessage
  onSay: (text: string) => void
  onClose: () => void
}) {
  if (message.role === 'me')
    return (
      <ChatMine photo={message.cards.some((c) => c.kind === 'photo') || undefined}>
        {message.text}
      </ChatMine>
    )
  const web = message.cards.filter((c) => c.kind === 'web')
  const setCard = (at: number, card: ChatCard) =>
    setChatCards(
      message.id,
      message.cards.map((c, i) => (i === at ? card : c)),
    )
  return (
    <ChatReply>
      {web.map((c, i) => (
        <Web key={i} card={c} />
      ))}
      {message.text && (
        <p className="text-pretty whitespace-pre-wrap wrap-anywhere">{message.text}</p>
      )}
      {message.cards.map((c, i) => (
        <CardOf
          key={i}
          card={c}
          message={message.id}
          at={i}
          onCard={(next) => setCard(i, next)}
          onSay={onSay}
          onClose={onClose}
        />
      ))}
    </ChatReply>
  )
}

/** What it searched for, and the pages it read, each a link (CHT-007 1). */
function Web({ card }: { card: Extract<ChatCard, { kind: 'web' }> }) {
  return (
    <>
      {card.searched && <ChatDoing>Searched “{card.searched}”</ChatDoing>}
      {card.pages.map((p) => (
        <ChatDoing key={p.url}>
          Read{' '}
          <a
            href={p.url}
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-4 hover:text-foreground"
          >
            {p.title}
          </a>
        </ChatDoing>
      ))}
    </>
  )
}

const DID = {
  made: '',
  added: 'Added to',
  changed: 'Changed',
  done: 'Done',
  deleted: 'Deleted',
} as const

const typeWord = (type: string) =>
  ({ variation: 'Draft variation', routine: 'Routine' })[type] ?? typeLook(type).label

function CardOf({
  card,
  message,
  at: place,
  onCard,
  onSay,
  onClose,
}: {
  card: ChatCard
  message: string
  /** Its place among the message's cards. */
  at: number
  onCard: (next: ChatCard) => void
  onSay: (text: string) => void
  onClose: () => void
}) {
  const openItem = useOpenItem()
  const isMobile = useIsMobile()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  // On a phone Chat covers the page: it makes way for what it opens.
  const open = (i: { id: string; type: string }) => {
    if (isMobile) onClose()
    openItem(i)
  }
  const tile = (type: string) => {
    if (type === 'routine') return <RoutineTile />
    const look = typeLook(type)
    return <TypeTile colour={look.colour} icon={look.icon} />
  }

  if (card.kind === 'made')
    return (
      <>
        {card.items.length > 0 && (
          <ItemList>
            {card.items.map((i, at) => (
              <ItemRow
                key={at}
                leading={tile(i.type)}
                title={i.title}
                meta={
                  i.undone
                    ? ['Undone']
                    : i.did === 'added'
                      ? [`${DID.added} ${i.when}`]
                      : [i.did === 'made' ? typeWord(i.type) : DID[i.did], i.when].filter(Boolean)
                }
                done={i.did === 'deleted' && !i.undone}
                past={i.undone}
                onOpen={
                  i.undone || i.did === 'deleted' || i.type === 'routine'
                    ? undefined
                    : () => open(i)
                }
                trailing={
                  !i.undone &&
                  i.undo.length > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Undo ${i.title}`}
                      onClick={() => {
                        undoAll(i.undo)
                        onCard({
                          ...card,
                          items: card.items.map((x, n) => (n === at ? { ...x, undone: true } : x)),
                        })
                      }}
                    >
                      Undo
                    </Button>
                  )
                }
              />
            ))}
          </ItemList>
        )}
        {card.items.filter((i) => !i.undone && i.undo.length).length > 1 && (
          <Button
            variant="ghost"
            size="sm"
            className="self-end"
            onClick={() => {
              for (const i of card.items) if (!i.undone) undoAll(i.undo)
              onCard({
                ...card,
                items: card.items.map((x) => (x.undo.length ? { ...x, undone: true } : x)),
              })
            }}
          >
            Undo all
          </Button>
        )}
        {card.failed && <ChatOffline>Didn’t work: {card.failed.join(', ')}</ChatOffline>}
      </>
    )

  if (card.kind === 'found' || card.kind === 'which')
    return (
      <ItemList>
        {card.items.map((i) => (
          <ItemRow
            key={i.id}
            leading={tile(i.type)}
            title={i.title}
            meta={i.when ? [i.when] : [typeWord(i.type)]}
            onOpen={() =>
              card.kind === 'which' ? onSay([i.title, i.when].filter(Boolean).join(', ')) : open(i)
            }
          />
        ))}
      </ItemList>
    )

  if (card.kind === 'routines') return <Routines />

  if (card.kind === 'confirm' || card.kind === 'routine') {
    if (card.state === 'cancelled')
      return <p className="text-sm text-muted-foreground">Cancelled</p>
    const confirm = (keys: string[]) => {
      setBusy(true)
      setFailed(false)
      void confirmChat(message, keys, place).then((a) => {
        setBusy(false)
        setFailed(!a.ok)
      })
    }
    const didnt = failed && (
      <ChatOffline>
        {navigator.onLine ? 'That didn’t work. Try again' : 'No connection'}
      </ChatOffline>
    )
    if (card.kind === 'routine') {
      const { routine: r } = card
      const when = routineWhen(r.rule, r.at_time, isoDayOf(new Date()))
      if (card.state === 'done')
        return (
          <ItemList>
            <ItemRow leading={<RoutineTile />} title={r.name} meta={['Started', when]} />
          </ItemList>
        )
      return (
        <>
          <RoutineStart
            name={r.name}
            when={when}
            does={routineDoes(r)}
            busy={busy}
            onStart={() => confirm([r.id])}
            onCancel={() => confirm([])}
          />
          {didnt}
        </>
      )
    }
    return (
      <>
        <ChatConfirm
          colour={typeLook(card.choices[0]?.type ?? 'event').colour}
          rows={card.choices.map((c) => ({
            key: keyOf(c),
            title: c.title,
            meta: c.when ?? typeWord(c.type),
            already: c.already,
            doubt: c.doubt,
            why: c.garments
              ? [c.garments.map((g) => g.title).join(', '), c.why].filter(Boolean).join('. ')
              : c.why,
            picture: c.garments && <Wearing garments={c.garments.map((g) => g.id)} />,
          }))}
          action={(n) => actionWords(card.choices, n)}
          destructive={card.choices.every((c) => c.did === 'deleted')}
          busy={busy}
          onConfirm={confirm}
          onCancel={() => confirm([])}
        />
        {didnt}
      </>
    )
  }

  if (card.kind === 'recipe') {
    const { recipe } = card
    const minutes = (recipe.prepMin ?? 0) + (recipe.cookMin ?? 0)
    return (
      <Card className="gap-3 p-4">
        <div className="flex items-center gap-3">
          <TypeTile colour="green" icon={TYPE_ICONS.recipe!} size="md" />
          <div className="min-w-0 flex-1">
            <div className="truncate font-semibold">{recipe.name}</div>
            <div className="text-sm text-muted-foreground tabular-nums">
              {[
                recipe.servings && `Serves ${recipe.servings}`,
                minutes > 0 && `${minutes} min`,
                `${recipe.lines.length} ingredient${recipe.lines.length === 1 ? '' : 's'}`,
              ]
                .filter(Boolean)
                .join(' · ')}
            </div>
          </div>
        </div>
        <Button
          size="sm"
          className="self-end"
          onClick={() => {
            setPendingImport({ recipe, link: card.link ?? '', photo: null })
            if (isMobile) onClose()
            void navigate({ to: '/recipes/import' })
          }}
        >
          Check draft
        </Button>
      </Card>
    )
  }
  return null
}

/** A suggested outfit's garments, in my categories' order (CHT-011 2). */
function Wearing({ garments }: { garments: readonly string[] }) {
  const { garments: mine, lists } = useWardrobe(queue)
  const at = new Map(lists.category.map((c, n) => [c.id, n]))
  const worn = mine
    .filter((g) => garments.includes(g.item.id))
    .sort((a, b) => (at.get(a.row.category_id) ?? 99) - (at.get(b.row.category_id) ?? 99))
  const urls = usePhotoUrls(
    worn.map((g) => g.photo?.path),
    'small',
  )
  return (
    <OutfitPicture
      photos={worn.map((g) => urls.get(g.photo?.path ?? ''))}
      className="w-24 shrink-0 self-start rounded-md"
    />
  )
}

/** My Routines, as they are now (ROU-005 1, 2). */
function Routines() {
  const { routines, isLoading } = useRoutines(queue)
  const [running, setRunning] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  if (isLoading) return null
  if (!routines.length) return <p className="text-sm text-muted-foreground">No routines</p>
  const today = isoDayOf(new Date())
  return (
    <>
      <RoutineList
        routines={routines.map((r) => ({
          id: r.id,
          name: r.name,
          when: routineWhen(r.rule, r.at_time, today),
          last: lastRun(r, today),
          paused: r.paused,
          busy: running === r.id,
        }))}
        onRun={(id) => {
          setRunning(id)
          setFailed(false)
          void runRoutine(id).then((a) => {
            setRunning(null)
            setFailed(!a.ok)
          })
        }}
        onPause={(id, paused) =>
          pauseRoutine(
            routines.find((r) => r.id === id)!,
            paused,
          )
        }
        onDelete={(id) => updateRoutine(id, { deleted: true })}
      />
      {failed && (
        <ChatOffline>
          {navigator.onLine ? 'That didn’t work. Try again' : 'No connection'}
        </ChatOffline>
      )}
    </>
  )
}

/** "Today 07:00 · No changes". */
function lastRun(r: Routine, today: string): string | undefined {
  if (!r.last_at) return undefined
  const at = new Date(r.last_at)
  const day = isoDayOf(at)
  const time = at.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  return `${day === today ? 'Today' : shortDate(fromIsoDay(day))} ${time} · ${(r.last_said ?? '').replace(/\.$/, '')}`
}

/** A choice's own key, as the server knows it: two lines of one shop share its id. */
const keyOf = (c: ChatChoice): string =>
  (c.act as { act?: { id?: string } } | null)?.act?.id ?? c.id

/** "Add 22 Events", "Delete", "Tick off 6 Tasks". */
function actionWords(choices: readonly ChatChoice[], n: number): string {
  const did = new Set(choices.map((c) => c.did))
  const verb =
    did.size > 1
      ? 'Do'
      : { made: 'Add', added: 'Add', changed: 'Change', done: 'Tick off', deleted: 'Delete' }[
          choices[0]!.did
        ]
  if (choices.length === 1) return verb
  const types = new Set(choices.map((c) => c.type))
  // Lines for a shop are things, not shops.
  const noun = types.size === 1 && !did.has('added') ? typeLook(choices[0]!.type).label : 'thing'
  return `${verb} ${n} ${noun}${n === 1 ? '' : 's'}`
}
