import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * ItemRows under one heading as one Card (components.md, ItemList): the
 * rows share its glass, square-cornered, a hairline between each; a past
 * row keeps the fill, greyed by its words alone. However the rows are
 * wrapped (a SwipeAction on a phone), the last has no hairline.
 */
export function ItemList({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      data-slot="item-list"
      className={cn(
        'flex flex-col overflow-hidden rounded-lg shadow-card',
        '[&_[data-slot=item-row]]:rounded-none [&_[data-slot=item-row]]:bg-card [&_[data-slot=item-row]]:shadow-[inset_0_-1px_0_var(--border)] [&_[data-slot=swipe-action]]:rounded-none',
        '[&>:last-child[data-slot=item-row]]:shadow-none [&>:last-child_[data-slot=item-row]]:shadow-none',
        className,
      )}
    >
      {children}
    </div>
  )
}
