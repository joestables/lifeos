import { ChevronRightIcon } from 'lucide-react'
import { Fragment, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import type { TypeColour } from './colours'

/** Parts of a meta line, "·" between them, as every other meta line. */
function Meta({ parts, className }: { parts: ReactNode[]; className?: string }) {
  if (parts.length === 0) return null
  return (
    <div
      className={cn(
        'flex flex-wrap items-center gap-x-1 gap-y-0.5 text-sm text-muted-foreground tabular-nums',
        className,
      )}
    >
      {parts.map((part, i) => (
        <Fragment key={i}>
          {i > 0 && <span aria-hidden>·</span>}
          {part}
        </Fragment>
      ))}
    </div>
  )
}

/**
 * What comes next, leading Today's Up next (components.md, UpNext): its
 * time large over its end, a bar in its Type's colour, its title over one
 * detail. One button, opening the Item.
 */
export function UpNext({
  colour,
  time,
  until,
  title,
  detail = [],
  onOpen,
}: {
  colour: TypeColour
  /** "09:30". */
  time: string
  /** "to 09:45", for an Event. */
  until?: string
  title: ReactNode
  /** Its place, or a Reminder's Alert times and repeat. */
  detail?: ReactNode[]
  onOpen: () => void
}) {
  return (
    <button
      type="button"
      data-slot="up-next"
      data-colour={colour}
      onClick={onOpen}
      className="-mx-2 flex items-center gap-4 rounded-row px-2 py-3 text-left outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring-soft"
    >
      <span className="flex w-20 shrink-0 flex-col">
        <span className="text-display tabular-nums">{time}</span>
        {until && <span className="text-sm text-muted-foreground tabular-nums">{until}</span>}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5 border-l-3 border-tc pl-4">
        <span className="truncate text-day">{title}</span>
        <Meta parts={detail} />
      </span>
    </button>
  )
}

/**
 * A row that leads a Card (components.md, FeatureRow): a picture or a
 * large tile, an eyebrow in its Type's colour, its name and a meta line,
 * and a chevron when it leads to a page. One button.
 */
export function FeatureRow({
  colour,
  picture,
  eyebrow,
  title,
  meta = [],
  chevron = false,
  done = false,
  onOpen,
}: {
  colour: TypeColour
  /** A RecipePhoto, or a large TypeTile. */
  picture: ReactNode
  eyebrow: ReactNode
  title: ReactNode
  meta?: ReactNode[]
  chevron?: boolean
  done?: boolean
  onOpen: () => void
}) {
  return (
    <button
      type="button"
      data-slot="feature-row"
      data-colour={colour}
      data-done={done || undefined}
      onClick={onOpen}
      className="-mx-2 flex items-center gap-3.5 rounded-row px-2 py-2 text-left outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring-soft"
    >
      <span className="flex shrink-0">{picture}</span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className={cn('truncate text-h2', done && 'text-muted-foreground line-through')}>
          {title}
        </span>
        {/* Over the name, but said after it: the button is named by its name first. */}
        <span className="order-first text-xs font-semibold text-tc-text">{eyebrow}</span>
        <Meta parts={meta} />
      </span>
      {chevron && (
        <ChevronRightIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
      )}
    </button>
  )
}

/**
 * Today's Cards (components.md, TodayColumns): on a computer two columns,
 * the left a little wider; on a phone, or with only one side, one column
 * at the reading width.
 */
export function TodayColumns({ left, right }: { left: ReactNode[]; right: ReactNode[] }) {
  const l = left.filter(Boolean)
  const r = right.filter(Boolean)
  if (l.length === 0 || r.length === 0)
    return <div className="flex max-w-reading flex-col gap-4">{[...l, ...r]}</div>
  return (
    <div className="grid max-w-reading items-start gap-4 lg:max-w-none lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col gap-4">{l}</div>
      <div className="flex min-w-0 flex-col gap-4">{r}</div>
    </div>
  )
}
