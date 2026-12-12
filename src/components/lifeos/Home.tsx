import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { TypeColour } from './colours'

/**
 * A section of Home or Calendar (components.md, HomeSection): a small
 * heading (its Type's icon in its colour, its title, what it says on the
 * right: "2 of 6 done", a date) over one glass Card of rows, every row
 * alike. Calendar's days have no icon; today's title is in the page's
 * colour, Overdue's red.
 */
export function HomeSection({
  icon: Icon,
  colour,
  title,
  aside,
  tone,
  children,
}: {
  icon?: LucideIcon
  colour: Exclude<TypeColour, 'none'>
  /** "Schedule", "Outfit", "Tomorrow". */
  title: ReactNode
  /** "2 of 6 done", "3 left", "Sat 12 Dec". */
  aside?: ReactNode
  /** Today's title in the page's colour; Overdue's red. */
  tone?: 'today' | 'danger'
  children: ReactNode
}) {
  return (
    <section data-slot="home-section" data-colour={colour} className="flex min-w-0 flex-col gap-2">
      <div className="mx-1 flex min-w-0 items-center gap-2">
        {Icon && <Icon aria-hidden className="size-4 shrink-0 text-tc-text" strokeWidth={2.25} />}
        <h2
          className={cn(
            'truncate text-base font-bold',
            tone === 'today' && 'text-tc-text',
            tone === 'danger' && 'text-destructive',
          )}
        >
          {title}
        </h2>
        {aside && (
          <span className="ml-auto shrink-0 text-sm font-semibold text-muted-foreground tabular-nums">
            {aside}
          </span>
        )}
      </div>
      <Card className="gap-0 px-4 py-1">{children}</Card>
    </section>
  )
}

/**
 * Home's sections (components.md, HomeColumns): on a computer two columns,
 * Schedule and Tasks on the left, Outfit, Meals and Workout on the right;
 * on a phone, or with only one side, one column at the reading width.
 */
export function HomeColumns({ left, right }: { left: ReactNode[]; right: ReactNode[] }) {
  const l = left.filter(Boolean)
  const r = right.filter(Boolean)
  const one = l.length === 0 || r.length === 0
  return (
    <div
      className={cn('grid max-w-reading items-start gap-6', !one && 'lg:max-w-none lg:grid-cols-2')}
    >
      {one ? (
        <div className="flex min-w-0 flex-col gap-6">{[...l, ...r]}</div>
      ) : (
        <>
          <div className="flex min-w-0 flex-col gap-6">{l}</div>
          <div className="flex min-w-0 flex-col gap-6">{r}</div>
        </>
      )}
    </div>
  )
}
