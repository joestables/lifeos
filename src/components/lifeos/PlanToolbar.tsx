import { cn } from '@/lib/utils'
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { fromIsoDay, isoDayOf } from '@/lib/dates'
import { Button, glassClasses } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

function Arrow({ label, onClick, next }: { label: string; onClick: () => void; next?: boolean }) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            className="hover:bg-foreground/8"
            aria-label={label}
            onClick={onClick}
          />
        }
      >
        {next ? <ChevronRightIcon /> : <ChevronLeftIcon />}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

/**
 * A date that opens a Calendar to go to any day (PLN-003 3): Week's title,
 * Home's eyebrow; a chevron after it.
 */
export function ChooseDay({
  day,
  onChooseDay,
  children,
}: {
  /** The day shown, for the Calendar. */
  day?: string
  onChooseDay: (day: string) => void
  children: ReactNode
}) {
  const [choosing, setChoosing] = useState(false)
  return (
    <Popover open={choosing} onOpenChange={setChoosing}>
      <PopoverTrigger className="-mx-1.5 flex min-w-0 items-center gap-1.5 rounded-row px-1.5 outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring-soft data-popup-open:bg-accent">
        <span className="truncate">{children}</span>
        <ChevronDownIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-3">
        <Calendar
          mode="single"
          selected={day ? fromIsoDay(day) : undefined}
          defaultMonth={day ? fromIsoDay(day) : undefined}
          onSelect={(d) => {
            if (d) onChooseDay(isoDayOf(d))
            setChoosing(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}

/**
 * One glass pill: the previous arrow, Today and the next arrow
 * (components.md, DayNav). Week's toolbar and Home's header.
 */
export function DayNav({
  step,
  onPrevious,
  onToday,
  onNext,
}: {
  /** What the arrows move by, for their names: "week" or "day". */
  step: string
  onPrevious: () => void
  onToday: () => void
  onNext: () => void
}) {
  return (
    <div
      data-slot="day-nav"
      className={cn(glassClasses, 'flex shrink-0 items-center rounded-full hover:bg-glass')}
    >
      <Arrow label={`Previous ${step}`} onClick={onPrevious} />
      <Button variant="ghost" size="sm" className="px-1.5 hover:bg-foreground/8" onClick={onToday}>
        Today
      </Button>
      <Arrow label={`Next ${step}`} onClick={onNext} next />
    </div>
  )
}

/**
 * A week's toolbar (patterns.md#meal-plan; Week's until 12 December): the dates shown on the left, which open
 * a Calendar to go to any date (PLN-003 3); on the right its DayNav,
 * then on a computer
 * Week or Day and the page's main action.
 */
export function PlanToolbar({
  title,
  layout,
  onLayout,
  onToday,
  onPrevious,
  onNext,
  step,
  action,
  day,
  onChooseDay,
}: {
  /** "12 – 18 October", "Thursday 15 October" */
  title: string
  /** The day shown, or chosen in the week, for the Calendar. */
  day?: string
  onChooseDay?: (day: string) => void
  layout: 'week' | 'day'
  /** Without it there is no Day / Week switch (the Meal plan is always a week). */
  onLayout?: (layout: 'week' | 'day') => void
  onToday: () => void
  onPrevious: () => void
  onNext: () => void
  /** What the arrows move by, for their names: "week" or "day". */
  step: string
  /** The PageAction, "Add". */
  action?: ReactNode
}) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
      <h2 className="flex min-w-0 flex-1 text-h2 tabular-nums">
        {onChooseDay ? (
          <ChooseDay day={day} onChooseDay={onChooseDay}>
            {title}
          </ChooseDay>
        ) : (
          <span className="truncate">{title}</span>
        )}
      </h2>
      <DayNav step={step} onPrevious={onPrevious} onToday={onToday} onNext={onNext} />
      {onLayout && (
        <ToggleGroup
          aria-label="Layout"
          className="hidden md:inline-flex"
          value={[layout]}
          onValueChange={(v) => v[0] && onLayout(v[0] as 'week' | 'day')}
        >
          <ToggleGroupItem value="day">Day</ToggleGroupItem>
          <ToggleGroupItem value="week">Week</ToggleGroupItem>
        </ToggleGroup>
      )}
      {action}
    </div>
  )
}
