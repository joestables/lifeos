import {
  ArrowUpIcon,
  CloudOffIcon,
  GlobeIcon,
  SquarePenIcon,
  TriangleAlertIcon,
  XIcon,
  type LucideIcon,
} from 'lucide-react'
import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Button, GlassIcons, glassClasses } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import { chipClasses } from './chip-classes'
import type { TypeColour } from './colours'
import { TypeTile } from './TypeTile'

/**
 * The conversation (components.md, ChatPanel; CHT-001): on a computer, glass
 * over the page's right, the height of the window as the drawer is on the
 * left; the page isn't dimmed and still works. Its Close is where Chat's
 * button is, so one place opens and closes it, as Escape does. On a phone, a
 * sheet over the page, its top still showing. Opens at the latest message,
 * and follows each new one.
 */
export function ChatPanel({
  onClose,
  onNew,
  latest,
  over = false,
  children,
  composer,
}: {
  onClose: () => void
  /** New chat: none before anything is said. */
  onNew?: () => void
  /** What changes when there is something new to scroll to. */
  latest?: unknown
  /** An Item's popup is open: Chat is over it, not under (CHT-013). */
  over?: boolean
  children: ReactNode
  composer: ReactNode
}) {
  const said = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const view = said.current?.closest('[data-slot="scroll-area-viewport"]')
    if (view) view.scrollTop = view.scrollHeight
  }, [latest])
  return (
    <GlassIcons.Provider value={false}>
      <div
        aria-hidden
        data-slot="chat-overlay"
        onClick={onClose}
        className={cn(
          'fixed inset-0 animate-in bg-overlay backdrop-blur-[2px] duration-(--duration-sheet) fade-in-0 md:hidden',
          over ? 'z-[55]' : 'z-40',
        )}
      />
      <section
        role="dialog"
        aria-label="Chat"
        data-slot="chat-panel"
        onKeyDown={(e) => {
          if (e.key !== 'Escape' || e.nativeEvent.isComposing) return
          e.stopPropagation()
          onClose()
        }}
        className={cn(
          over ? 'z-[60]' : 'z-40',
          'fixed flex animate-in flex-col bg-popover text-popover-foreground shadow-dialog [backdrop-filter:var(--backdrop)] duration-(--duration-sheet) ease-(--ease-sheet) fade-in-0',
          'max-md:inset-x-0 max-md:top-[calc(64px+env(safe-area-inset-top))] max-md:bottom-0 max-md:rounded-t-xl max-md:pb-[env(safe-area-inset-bottom)] max-md:slide-in-from-bottom-10',
          'md:inset-y-3 md:right-3 md:w-[420px] md:rounded-xl md:slide-in-from-right-6',
        )}
      >
        <header className="flex shrink-0 items-center gap-2 pt-[18px] pr-6 pb-3 pl-5 max-md:pr-5">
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
          <div
            ref={said}
            role="log"
            aria-label="Conversation"
            className="flex flex-col gap-4 pt-1 pb-5"
          >
            {children}
          </div>
        </ScrollArea>
        <div className="flex shrink-0 flex-col gap-3 px-4 pt-1 pb-4">{composer}</div>
      </section>
    </GlassIcons.Provider>
  )
}

/** Where I type: Enter sends, Shift and Enter begins a line. */
export function ChatComposer({
  value,
  onValueChange,
  onSend,
  busy = false,
  inputRef,
}: {
  value: string
  onValueChange: (value: string) => void
  onSend: () => void
  /** An answer is coming: what I type waits. */
  busy?: boolean
  inputRef?: RefObject<HTMLTextAreaElement | null>
}) {
  const ready = value.trim() !== '' && !busy
  return (
    <div className={cn(glassClasses, 'flex items-end gap-1 rounded-xl p-1.5 pl-3.5')}>
      <textarea
        ref={inputRef}
        rows={1}
        aria-label="Message"
        placeholder="Ask, or say what to add"
        enterKeyHint="send"
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return
          e.preventDefault()
          if (ready) onSend()
        }}
        className="field-sizing-content max-h-32 min-w-0 flex-1 resize-none bg-transparent py-1 outline-none placeholder:text-muted-foreground"
      />
      <Button size="icon-sm" aria-label="Send" disabled={!ready} onClick={onSend}>
        <ArrowUpIcon />
      </Button>
    </div>
  )
}

/** The Item open beside Chat, which it knows of (CHT-013): × leaves it out. */
export function ChatAbout({
  colour,
  icon,
  title,
  onLeaveOut,
}: {
  colour: TypeColour
  icon: LucideIcon
  title: string
  onLeaveOut: () => void
}) {
  return (
    <div data-slot="chat-about" className="flex min-w-0 items-center gap-2 pl-1">
      <TypeTile colour={colour} icon={icon} size="sm" />
      <span className="min-w-0 truncate text-sm font-semibold">{title}</span>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={`Leave out ${title}`}
        className="-my-1 -ml-1 text-muted-foreground"
        onClick={onLeaveOut}
      >
        <XIcon />
      </Button>
    </div>
  )
}

/** Things to say, before anything is said: they wrap, on a phone too (Joe, 23 December). */
export function ChatStarts({
  starts,
  onChoose,
}: {
  starts: readonly string[]
  onChoose: (start: string) => void
}) {
  return (
    <div data-slot="chat-starts" className="flex flex-wrap gap-2">
      {starts.map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => onChoose(s)}
          className={cn(chipClasses, 'h-8 max-w-full px-3')}
        >
          <span className="truncate">{s}</span>
        </button>
      ))}
    </div>
  )
}

/** What I said: a quiet bubble on the right. */
export function ChatMine({ children }: { children: ReactNode }) {
  return (
    <p className="max-w-[85%] self-end rounded-lg bg-secondary px-3.5 py-2 text-pretty whitespace-pre-wrap wrap-anywhere">
      {children}
    </p>
  )
}

/** What Chat says: plain words, then its cards. */
export function ChatReply({ words, children }: { words?: ReactNode; children?: ReactNode }) {
  return (
    <div data-slot="chat-reply" className="flex flex-col gap-2.5">
      {words && <p className="text-pretty whitespace-pre-wrap wrap-anywhere">{words}</p>}
      {children}
    </div>
  )
}

/** What Chat is doing, or did: thinking, what it searched for, the page it read. */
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
      role={busy ? 'status' : undefined}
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

/** Chat can't answer, and why: said once, over the ways to go on (CHT-008 2). */
export function ChatOffline({ children }: { children: ReactNode }) {
  return <ChatDoing icon={CloudOffIcon}>{children}</ChatDoing>
}

export interface ChatConfirmRow {
  key: string
  title: string
  meta: string
  /** Already an Item of mine: shown, not ticked. */
  already?: boolean
  /** Why its date is in doubt: said in amber, not ticked. */
  doubt?: string
}

const FIRST = 5

/**
 * What Chat would do, waiting for my OK (CHT-005): each can be unticked.
 * The first five show, then "Show all 22", so the buttons are in sight and
 * nothing scrolls inside the conversation.
 */
export function ChatConfirm({
  rows,
  action,
  destructive = false,
  busy = false,
  onConfirm,
  onCancel,
}: {
  rows: readonly ChatConfirmRow[]
  /** The primary button, for how many are ticked: "Add 6 Events". */
  action: (n: number) => string
  destructive?: boolean
  busy?: boolean
  onConfirm: (keys: string[]) => void
  onCancel: () => void
}) {
  const [off, setOff] = useState<ReadonlySet<string>>(
    () => new Set(rows.filter((r) => r.already || r.doubt).map((r) => r.key)),
  )
  const [all, setAll] = useState(rows.length <= FIRST + 1)
  const chosen = rows.filter((r) => !off.has(r.key)).map((r) => r.key)
  const one = rows.length === 1 && off.size === 0
  return (
    <Card data-slot="chat-confirm" className="gap-0 overflow-hidden p-0">
      <ul data-colour="blue">
        {rows.slice(0, all ? undefined : FIRST).map((r) => (
          <li key={r.key} className="border-b border-border">
            <label className="flex min-h-14 items-center gap-3 px-4 py-2">
              {!one && (
                <Checkbox
                  checked={!off.has(r.key)}
                  onCheckedChange={(on) =>
                    setOff((was) => {
                      const next = new Set(was)
                      if (on) next.delete(r.key)
                      else next.add(r.key)
                      return next
                    })
                  }
                  aria-label={r.title}
                />
              )}
              <span className={cn('min-w-0 flex-1', r.already && 'text-muted-foreground')}>
                <span className="block truncate font-semibold">{r.title}</span>
                <span className="block text-sm text-muted-foreground tabular-nums">
                  {[r.meta, r.already && 'Already on Calendar'].filter(Boolean).join(' · ')}
                </span>
                {r.doubt && (
                  <span className="flex items-center gap-1 text-sm text-warning tabular-nums">
                    <TriangleAlertIcon aria-hidden className="size-3.5 shrink-0" />
                    {r.doubt}
                  </span>
                )}
              </span>
            </label>
          </li>
        ))}
      </ul>
      <div className="flex items-center gap-2 p-3">
        {!all && (
          <Button variant="ghost" size="sm" onClick={() => setAll(true)}>
            Show all {rows.length}
          </Button>
        )}
        <Button variant="ghost" size="sm" className="ml-auto" disabled={busy} onClick={onCancel}>
          Cancel
        </Button>
        <Button
          size="sm"
          variant={destructive ? 'destructive' : 'primary'}
          disabled={busy || chosen.length === 0}
          onClick={() => onConfirm(chosen)}
        >
          {action(chosen.length)}
        </Button>
      </div>
    </Card>
  )
}
