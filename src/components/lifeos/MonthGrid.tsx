import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

/** What a day of the month shows under its number: dots, the last red for something overdue. */
export interface MonthDayMark {
  dots: number
  late?: boolean
}

const LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const monthName = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' })
const dayLabel = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})
const dateOf = (day: string) => new Date(`${day}T12:00:00`)

/**
 * A month to choose a day from (components.md, MonthGrid): Monday first,
 * on one glass Card; each day a round number with up to three dots under it
 * for what is on it, the last red for a Task gone overdue there. Today's
 * number is in the page's colour, the chosen day filled with it; days gone
 * by and the next month's are dimmer. `compact`, beside the agenda on a
 * computer, its month and arrows head it.
 */
export function MonthGrid({
  weeks,
  month,
  today,
  chosen,
  marks,
  onChoose,
  compact = false,
  onPrevious,
  onNext,
  drop = false,
  over = null,
}: {
  /** Five or six weeks of seven days, Monday first. */
  weeks: string[][]
  /** Any day of the month shown. */
  month: string
  today: string
  chosen: string
  marks: ReadonlyMap<string, MonthDayMark>
  onChoose: (day: string) => void
  compact?: boolean
  /** With both, the month and its arrows head the grid. */
  onPrevious?: () => void
  onNext?: () => void
  /** Each day takes what is dragged onto it (`data-drop`, CAL-009). */
  drop?: boolean
  /** The day under what is dragged: filled with the page's colour (patterns.md#dragging). */
  over?: string | null
}) {
  const inMonth = (day: string) => day.slice(0, 7) === month.slice(0, 7)
  return (
    <Card data-slot="month-grid" className="gap-0 px-3 py-3">
      {onPrevious && onNext && (
        <div className="flex items-center justify-between px-1 pb-2">
          <h2 className="text-base font-bold">{monthName.format(dateOf(month))}</h2>
          <div className="flex items-center">
            <Button variant="ghost" size="icon-sm" aria-label="Previous month" onClick={onPrevious}>
              <ChevronLeftIcon />
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label="Next month" onClick={onNext}>
              <ChevronRightIcon />
            </Button>
          </div>
        </div>
      )}
      <div role="grid" aria-label={monthName.format(dateOf(month))} className="grid gap-1">
        <div role="row" className="grid grid-cols-7 gap-1">
          {LETTERS.map((l, i) => (
            <abbr
              key={i}
              role="columnheader"
              title={NAMES[i]}
              className="grid h-6 place-items-center text-xs font-semibold text-muted-foreground no-underline"
            >
              {l}
            </abbr>
          ))}
        </div>
        {weeks.map((week) => (
          <div key={week[0]} role="row" className="grid grid-cols-7 gap-1">
            {week.map((day) => {
              const mark = marks.get(day)
              const other = !inMonth(day)
              const gone = day < today
              const isToday = day === today
              const isChosen = day === chosen
              return (
                <button
                  key={day}
                  type="button"
                  role="gridcell"
                  aria-selected={isChosen}
                  aria-current={isToday ? 'date' : undefined}
                  aria-label={`${dayLabel.format(dateOf(day))}${mark ? `, ${mark.dots === 3 ? '3 or more' : mark.dots} on it` : ''}${mark?.late ? ', overdue' : ''}`}
                  onClick={() => onChoose(day)}
                  data-drop={drop ? day : undefined}
                  className={cn(
                    'group/day flex flex-col items-center gap-[3px] rounded-row pt-0.5 transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring-soft',
                    compact ? 'h-10' : 'h-[46px]',
                    over === day &&
                      'bg-[color-mix(in_oklch,var(--tc)_16%,transparent)] ring-2 ring-tc ring-inset',
                  )}
                >
                  <span
                    className={cn(
                      'grid place-items-center rounded-full font-medium tabular-nums transition-colors group-hover/day:bg-accent',
                      compact ? 'size-7 text-sm' : 'size-8 text-[15px]',
                      (other || gone) && 'text-muted-foreground',
                      other && 'opacity-60',
                      isToday && !isChosen && 'font-bold text-tc-text',
                      isChosen &&
                        'bg-primary font-bold text-primary-foreground group-hover/day:bg-primary',
                    )}
                  >
                    {Number(day.slice(8))}
                  </span>
                  <span aria-hidden className="flex h-[5px] gap-[3px]">
                    {Array.from({ length: mark?.dots ?? 0 }, (_, i) => {
                      const red = mark?.late && i === mark.dots - 1
                      return (
                        <span
                          key={i}
                          className={cn(
                            'size-[5px] rounded-full',
                            red ? 'bg-destructive' : 'bg-tc',
                            !red && (gone || other) && 'opacity-30',
                          )}
                        />
                      )
                    })}
                  </span>
                </button>
              )
            })}
          </div>
        ))}
      </div>
    </Card>
  )
}
