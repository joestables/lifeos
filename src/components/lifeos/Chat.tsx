import {
  ArrowUpIcon,
  CloudOffIcon,
  GlobeIcon,
  ImageIcon,
  MicIcon,
  SquarePenIcon,
  XIcon,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Button, glassClasses } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'

/*
 * Chat's parts, drafts for its design (CHT-001–009; components.md, Chat),
 * drawn on /design-chat only. Nothing in the app uses them yet.
 */

/**
 * The conversation, floating over the page's right: `panel`, the height of
 * the window as the drawer is on the left; `window`, only as tall as it
 * needs, in the top right corner. The page isn't dimmed and still works.
 * Close is where the Chat button is, so one place opens and closes it. On a
 * phone, a sheet over the page, its top still showing.
 */
export function ChatPanel({
  shape = 'panel',
  onClose,
  onNew,
  children,
  composer,
}: {
  shape?: 'panel' | 'window'
  onClose?: () => void
  /** New chat: none before anything is said. */
  onNew?: () => void
  children: ReactNode
  composer: ReactNode
}) {
  // Opens at the latest message.
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => {
    void end.current?.scrollIntoView({ block: 'end' })
  }, [children])
  return (
    <>
      <div className="fixed inset-0 z-40 bg-overlay backdrop-blur-[2px] md:hidden" />
      <section
        aria-label="Chat"
        data-slot="chat-panel"
        className={cn(
          'fixed z-40 flex flex-col bg-popover text-popover-foreground shadow-dialog [backdrop-filter:var(--backdrop)]',
          'max-md:inset-x-0 max-md:top-16 max-md:bottom-0 max-md:rounded-t-xl',
          'md:top-3 md:right-3 md:w-[420px] md:rounded-xl',
          shape === 'panel' ? 'md:bottom-3' : 'md:max-h-[min(640px,calc(100svh-24px))]',
        )}
      >
        <header className="flex shrink-0 items-center gap-2 pt-[18px] pr-6 pb-3 pl-5">
          <h2 className="flex-1 text-h2">Chat</h2>
          {onNew && (
            <Button variant="ghost" size="sm" onClick={onNew}>
              <SquarePenIcon /> New chat
            </Button>
          )}
          <Button variant="outline" size="icon-sm" aria-label="Close" onClick={onClose}>
            <XIcon />
          </Button>
        </header>
        <ScrollArea className="flex-1" viewportClassName="px-5">
          <div className="flex flex-col gap-4 pt-1 pb-5">{children}</div>
          <div ref={end} />
        </ScrollArea>
        <div className="shrink-0 px-4 pt-1 pb-4">{composer}</div>
      </section>
    </>
  )
}

/** Where I type: Enter sends; a photo and, on the Android app, the microphone. */
export function ChatComposer({ value = '', mic = false }: { value?: string; mic?: boolean }) {
  return (
    <div className={cn(glassClasses, 'flex items-end gap-1 rounded-xl p-1.5')}>
      <Button variant="ghost" size="icon-sm" aria-label="Add a photo">
        <ImageIcon />
      </Button>
      <textarea
        rows={1}
        aria-label="Message"
        placeholder="Ask, or say what to add"
        defaultValue={value}
        className="field-sizing-content max-h-32 min-w-0 flex-1 resize-none bg-transparent px-1 py-1 outline-none placeholder:text-muted-foreground"
      />
      {mic && (
        <Button variant="ghost" size="icon-sm" aria-label="Speak">
          <MicIcon />
        </Button>
      )}
      <Button size="icon-sm" aria-label="Send" disabled={!value}>
        <ArrowUpIcon />
      </Button>
    </div>
  )
}

/** What I said: a quiet bubble on the right. */
export function ChatMine({ children }: { children: ReactNode }) {
  return (
    <p className="max-w-[85%] self-end rounded-lg bg-secondary px-3.5 py-2 text-pretty">
      {children}
    </p>
  )
}

/** What Chat says: plain words, then its cards. */
export function ChatReply({ words, children }: { words?: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5">
      {words && <p className="text-pretty">{words}</p>}
      {children}
    </div>
  )
}

/** What Chat is doing, or did: what it searched for, and the page it read. */
export function ChatDoing({
  icon: Icon = GlobeIcon,
  busy = false,
  children,
}: {
  icon?: LucideIcon
  busy?: boolean
  children: ReactNode
}) {
  return (
    <p
      className={cn(
        'flex items-center gap-2 text-sm text-muted-foreground',
        busy && 'animate-pulse motion-reduce:animate-none',
      )}
    >
      <Icon aria-hidden className="size-4 shrink-0" />
      <span className="min-w-0 truncate">{children}</span>
    </p>
  )
}

/** Chat can't reach the AI: said once, over the ways to save the line. */
export function ChatOffline({ children }: { children: ReactNode }) {
  return <ChatDoing icon={CloudOffIcon}>{children}</ChatDoing>
}

export interface ChatChoice {
  title: string
  meta: string
  ticked: boolean
  /** Already an Item of mine: shown, not ticked. */
  already?: boolean
}

const FIRST = 5

/**
 * What Chat would do, waiting for my OK (CHT-005): each can be unticked.
 * The first five show, then "Show all 22", so the buttons are in sight and
 * nothing scrolls inside the conversation.
 */
export function ChatConfirm({
  choices,
  action,
}: {
  choices: ChatChoice[]
  /** The primary button, for how many are ticked: "Add 6 Events". */
  action: (n: number) => string
}) {
  const [ticked, setTicked] = useState(() => choices.map((c) => c.ticked))
  const [all, setAll] = useState(choices.length <= FIRST + 1)
  const n = ticked.filter(Boolean).length
  return (
    <Card className="gap-0 overflow-hidden p-0">
      <ul data-colour="blue">
        {choices.slice(0, all ? undefined : FIRST).map((c, i) => (
          <li key={c.title + c.meta} className="border-b border-border">
            <label className="flex min-h-14 items-center gap-3 px-4 py-2">
              <Checkbox
                checked={ticked[i]}
                onCheckedChange={(on) => setTicked(ticked.map((t, j) => (j === i ? on : t)))}
                aria-label={c.title}
              />
              <span className={cn('min-w-0 flex-1', c.already && 'text-muted-foreground')}>
                <span className="block truncate font-semibold">{c.title}</span>
                <span className="block text-sm text-muted-foreground tabular-nums">
                  {c.meta}
                  {c.already && ' · Already on Calendar'}
                </span>
              </span>
            </label>
          </li>
        ))}
      </ul>
      <div className="flex items-center gap-2 p-3">
        {!all && (
          <Button variant="ghost" size="sm" onClick={() => setAll(true)}>
            Show all {choices.length}
          </Button>
        )}
        <Button variant="ghost" size="sm" className="ml-auto">
          Cancel
        </Button>
        <Button size="sm" disabled={n === 0}>
          {action(n)}
        </Button>
      </div>
    </Card>
  )
}
