import type { ReactNode } from 'react'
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
