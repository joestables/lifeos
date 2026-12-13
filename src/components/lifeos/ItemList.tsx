import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * ItemRows under one heading as one Card (components.md, ItemList): the
 * rows share its glass, square-cornered, a hairline between each; a past
 * row keeps the fill, greyed by its words alone. However the rows are
 * wrapped (a SwipeAction on a phone), the last has no hairline. Flush, in
 * a Card of its own (Home's sections), the rows are unfilled and the list
 * has no shadow of its own; each lead is 40px wide, so a checkbox lines up
 * with a tile, and the row that comes next keeps its tint, rounded.
 */
export function ItemList({
  children,
  flush = false,
  className,
}: {
  children: ReactNode
  flush?: boolean
  className?: string
}) {
  return (
    <div
      data-slot="item-list"
      className={cn(
        'flex flex-col',
        flush
          ? '[&_[data-slot=item-lead]]:w-10 [&_[data-slot=item-lead]]:justify-center [&_[data-slot=item-row]]:px-0 [&_[data-slot=item-row]:not([data-next])]:bg-transparent'
          : 'overflow-hidden rounded-lg shadow-card [&_[data-slot=item-row]]:bg-card',
        '[&_[data-slot=item-row]]:rounded-none [&_[data-slot=item-row]]:shadow-[inset_0_-1px_0_var(--border)] [&_[data-slot=swipe-action]]:rounded-none',
        '[&>:last-child[data-slot=item-row]]:shadow-none [&>:last-child_[data-slot=item-row]]:shadow-none',
        flush &&
          '[&_[data-slot=item-row][data-next]]:-mx-2.5 [&_[data-slot=item-row][data-next]]:rounded-row [&_[data-slot=item-row][data-next]]:px-2.5 [&_[data-slot=item-row][data-next]]:shadow-none',
        className,
      )}
    >
      {children}
    </div>
  )
}

/**
 * An ItemRow that can be dragged to another day (components.md, ItemDrag;
 * CAL-009): the drag's handlers spread on it; held, it lifts, ringed in the
 * page's colour, never turned (patterns.md#dragging).
 */
export function ItemDrag({
  dragging = false,
  children,
  ...handlers
}: { dragging?: boolean; children: ReactNode } & HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="item-drag"
      data-dragging={dragging || undefined}
      className={cn(
        'touch-manipulation rounded-row select-none',
        dragging && 'relative z-10 cursor-grabbing bg-card shadow-pop ring-2 ring-tc',
      )}
      {...handlers}
    >
      {children}
    </div>
  )
}

/**
 * What's being dragged to a day on a phone (CAL-009), as a DragGhost is
 * for an outfit: its title on a frosted pill, ringed in the page's colour,
 * lifted just above the finger so the day under it shows.
 */
export function ItemGhost({ point, title }: { point: { x: number; y: number }; title: string }) {
  return (
    <div
      aria-hidden
      data-slot="item-ghost"
      className="pointer-events-none fixed z-50 flex h-9 max-w-56 -translate-x-1/2 -translate-y-[calc(100%+16px)] items-center rounded-full bg-popover px-3.5 text-sm font-semibold shadow-pop ring-2 ring-tc [backdrop-filter:var(--backdrop)]"
      style={{ left: point.x, top: point.y }}
    >
      <span className="truncate">{title}</span>
    </div>
  )
}
