import { cn } from '@/lib/utils'
import type { LucideIcon } from 'lucide-react'
import { SparklesIcon, XIcon } from 'lucide-react'
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import type * as React from 'react'
import { Button, GlassIcons } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import type { TypeColour } from './colours'
import { PopupChat } from './shell-context'
import { TypeScope } from './TypeScope'
import { TypeTile } from './TypeTile'

/** Inside an ItemDialogShell: tells it whether a click outside may close it. */
const InShell = createContext<((keep: boolean) => void) | null>(null)

// As long as what it shows, up to the Dialog's height clear of the phone's
// bars (components.md#dialog); what doesn't fit scrolls inside.
const popupClass = (wide: boolean) =>
  cn('gap-0 overflow-hidden p-0', wide ? 'max-w-[640px]' : 'max-w-[580px]')

/**
 * One popup kept open while the ItemDialog in it changes: a new Task,
 * Event or Reminder switched between (components.md#itemdialog), so it
 * never closes and opens again. Its ItemDialogs draw inside it.
 */
export function ItemDialogShell({
  onClose,
  children,
}: {
  onClose: () => void
  children: React.ReactNode
}) {
  const [keep, setKeep] = useState(false)
  const popup = useRef<HTMLDivElement>(null)
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()} disablePointerDismissal={keep}>
      <DialogContent
        showCloseButton={false}
        initialFocus={popup}
        ref={popup}
        className={popupClass(false)}
      >
        <InShell.Provider value={setKeep}>{children}</InShell.Provider>
      </DialogContent>
    </Dialog>
  )
}

/**
 * An Item opened as a popup (patterns.md#opening-an-item): centred, never
 * attached to an edge. The header names the Type and holds the Item's
 * actions and Close; the title and the rest scroll in a ScrollArea, the
 * popup as long as what it shows.
 */
export function ItemDialog({
  open,
  onOpenChange,
  colour,
  icon,
  typeLabel,
  title,
  leading,
  actions,
  titleField,
  wide = false,
  footer,
  keepOnOutsideClick = false,
  typeSwitch,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  colour: Exclude<TypeColour, 'none'>
  icon: LucideIcon
  typeLabel: string
  title: React.ReactNode
  /** Before the title: a Task's checkbox. */
  leading?: React.ReactNode
  /** The Item's mark and "…" menu. */
  actions?: React.ReactNode
  /** The title, editable in place (a Note's); `title` stays the Dialog's name. */
  titleField?: React.ReactNode
  /** 640px, for a Note. */
  wide?: boolean
  /** Under the scrolling body, always in view: a Task's, an Event's or a Reminder's More, then a new one's Cancel and Save. */
  footer?: React.ReactNode
  /** Clicking outside doesn't close it: something typed would be lost. */
  keepOnOutsideClick?: boolean
  /** A new Task's, Event's or Reminder's Tabs, in place of the Type's name. */
  typeSwitch?: React.ReactNode
  children?: React.ReactNode
}) {
  const popup = useRef<HTMLDivElement>(null)
  const shell = useContext(InShell)
  const chat = useContext(PopupChat)
  useEffect(() => shell?.(keepOnOutsideClick), [shell, keepOnOutsideClick])
  const body = (
    <TypeScope colour={colour} className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center gap-2 pt-3.5 pr-3.5 pl-5">
        {typeSwitch ? (
          <div className="flex min-w-0 flex-1 items-center">{typeSwitch}</div>
        ) : (
          <span className="flex flex-1 items-center gap-2 text-sm font-semibold text-tc-text">
            <TypeTile colour={colour} icon={icon} size="sm" />
            {typeLabel}
          </span>
        )}
        {/* Its actions glass circles, as Close beside them. */}
        <GlassIcons.Provider value="icon-sm">
          {chat && (
            <Button variant="ghost" size="icon-sm" aria-label="Chat" onClick={chat.onChat}>
              <SparklesIcon />
            </Button>
          )}
          {actions}
        </GlassIcons.Provider>
        <DialogClose render={<Button variant="outline" size="icon-sm" aria-label="Close" />}>
          <XIcon />
        </DialogClose>
      </div>
      <ScrollArea fade className="min-h-0 flex-1">
        <div className="flex flex-col gap-4 px-5 pt-2.5 pb-5">
          {titleField ? (
            <DialogTitle className="sr-only">{title}</DialogTitle>
          ) : (
            <div className="flex items-center gap-3 pt-1">
              {leading}
              <DialogTitle className="min-w-0 text-day wrap-anywhere">{title}</DialogTitle>
            </div>
          )}
          {titleField}
          {children}
        </div>
      </ScrollArea>
      {footer && (
        <div className="flex flex-wrap items-center justify-end gap-2 px-5 pt-1 pb-5">{footer}</div>
      )}
    </TypeScope>
  )
  if (shell) return body
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      // Chat open over it is part of using it, not a click outside (CHT-013).
      modal={!chat?.open}
      disablePointerDismissal={keepOnOutsideClick || chat?.open}
    >
      <DialogContent
        showCloseButton={false}
        // Focus the popup itself, not its first control: no ring on the star
        // as it opens; Tab goes on from there.
        initialFocus={popup}
        ref={popup}
        className={cn(
          popupClass(wide),
          // Beside Chat, in what is left of the window.
          chat?.open &&
            'transition-[left] md:left-[calc((100%-432px)/2)] md:w-[calc(100%-432px-36px)]',
        )}
      >
        {body}
      </DialogContent>
    </Dialog>
  )
}
