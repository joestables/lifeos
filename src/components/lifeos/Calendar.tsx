import { WEEKDAYS, type Weekday } from '@lifeos/recurrence'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * Calendar's tab on a computer (components.md, CalendarColumns): the agenda
 * at the reading width, the month beside it, 300px, staying in view.
 */
export function CalendarColumns({ agenda, month }: { agenda: ReactNode; month: ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_300px] items-start gap-7">
      <div className="flex max-w-reading min-w-0 flex-col gap-5">{agenda}</div>
      <div className="sticky top-4">{month}</div>
    </div>
  )
}

/**
 * The weekdays something weekly falls on (components.md, WeekdayDots): M to
 * S, each a small square, those it falls on in the page's colour. On a
 * computer only, on a line of its own under a Recurring row's repeat.
 */
export function WeekdayDots({ on, className }: { on: readonly Weekday[]; className?: string }) {
  return (
    <span className={cn('hidden gap-[3px] md:inline-flex', className)} aria-hidden>
      {WEEKDAYS.map((d, i) => (
        <span
          key={d}
          className={cn(
            'grid size-4 place-items-center rounded-xs text-[9px] font-bold',
            on.includes(d) ? 'bg-selected text-tc-text' : 'bg-muted text-muted-foreground',
          )}
        >
          {'MTWTFSS'[i]}
        </span>
      ))}
    </span>
  )
}
