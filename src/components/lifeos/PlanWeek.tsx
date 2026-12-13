import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface PlanWeekDay {
  key: string
  /** "Mon" */
  name: string
  number: number
  today?: boolean
  /** Its PlanCards: all-day and untimed first, then by time. */
  children?: ReactNode
  /** The day's "+" (AddToDay), shown on hover and focus. */
  add?: ReactNode
  /** A line under the day's name: Wardrobe's forecast (WRD-025). */
  subhead?: ReactNode
  /** Something is being dragged over it. */
  dropping?: boolean
  /** Where a dragged card can be let go: the column's drag handlers (PLN-007). */
  drop?: Pick<HTMLAttributes<HTMLDivElement>, 'onDragOver' | 'onDragLeave' | 'onDrop'>
}

/**
 * Week's week until 12 December (components.md): seven DayColumns side by side, Monday
 * first, each running the height of the page.
 */
export function PlanWeek({ days }: { days: PlanWeekDay[] }) {
  return (
    <div className="grid grid-cols-7 gap-2.5">
      {days.map(({ key, ...day }) => (
        <DayColumn key={key} tall {...day} />
      ))}
    </div>
  )
}

/**
 * A Plan day: the day's name and number (today's in a round pill), its "+"
 * on hover, and a column of PlanCards: on Week only today's is a well;
 * coloured (a Module's week), every day a faint well and today's tinted in
 * the page's colour (ADR-0070).
 */
export function DayColumn({
  name,
  number,
  today = false,
  children,
  add,
  subhead,
  dropping = false,
  drop,
  tall = false,
  outfitTall = false,
  coloured = false,
}: Omit<PlanWeekDay, 'key'> & {
  /** A Module's week: today in the page's colour, every day a faint well. */
  coloured?: boolean
  /** In the week: runs to the foot of the page. */
  tall?: boolean
  /**
   * The Wardrobe's week: at least as tall as an outfit of three garments,
   * taller only when its clothes need it (Joe, 20 November).
   */
  outfitTall?: boolean
}) {
  return (
    <div
      role="group"
      aria-label={`${name} ${number}`}
      // As wide as every other day, whatever it holds.
      className="group/day flex min-w-0 flex-1 flex-col gap-2"
    >
      <div className="relative flex h-8 min-w-0 items-center gap-1.5 px-1">
        <span className="text-xs font-bold tracking-[0.06em] text-muted-foreground uppercase">
          {name}
        </span>
        <span
          className={cn(
            'text-day leading-7 tabular-nums',
            today && 'rounded-full px-2',
            today && (coloured ? 'bg-tc text-tc-foreground' : 'bg-ink text-ink-foreground'),
          )}
        >
          {number}
        </span>
        {add && (
          // Over the header's end, on the page's background, so a narrow day keeps its name.
          <span className="absolute top-0 right-0 rounded-control bg-background opacity-0 transition-opacity group-hover/day:opacity-100 focus-within:opacity-100 has-[[data-popup-open]]:opacity-100">
            {add}
          </span>
        )}
      </div>
      {subhead !== undefined && <div className="-mt-1 flex h-9 items-start px-1">{subhead}</div>}
      <div
        {...drop}
        className={cn(
          'flex flex-1 flex-col gap-1.5 rounded-lg p-1.5 transition-colors',
          tall && 'min-h-[calc(100svh-250px)]',
          outfitTall && 'aspect-[3/8] flex-none',
          today && coloured
            ? 'bg-[color-mix(in_oklch,var(--tc)_7%,transparent)] shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--tc)_22%,transparent)]'
            : today
              ? 'bg-[color-mix(in_oklch,var(--foreground)_5%,transparent)] shadow-[inset_0_0_0_1px_var(--border)]'
              : coloured && 'bg-[color-mix(in_oklch,var(--foreground)_2.5%,transparent)]',
          // Shaded, with nothing drawn inside it; a Module's in its colour (patterns.md#dragging).
          dropping &&
            (coloured
              ? 'bg-[color-mix(in_oklch,var(--tc)_16%,transparent)] ring-2 ring-tc ring-inset'
              : 'bg-[color-mix(in_oklch,var(--foreground)_7%,transparent)]'),
        )}
      >
        {children}
      </div>
    </div>
  )
}

/** Where a dragged Item will land: a dashed slot the height of a card. */
export function DropSlot() {
  return (
    <div
      aria-hidden
      className="h-[74px] rounded-control border-[1.5px] border-dashed border-muted-foreground/35"
    />
  )
}
