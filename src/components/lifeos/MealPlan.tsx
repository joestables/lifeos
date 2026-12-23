import { LockIcon, PlusIcon, RotateCcwIcon, UtensilsIcon } from 'lucide-react'
import type * as React from 'react'
import { Fragment, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/utils'
import { DayStrip } from './DayStrip'
import { StoredPicture } from './StoredPicture'

/** The three slots, in order (Joe, 18 October). */
export type Slot = 'Breakfast' | 'Lunch' | 'Dinner'

/**
 * A Meal on the Meal plan (MPL-001), shaped like a PlanCard: its name, up
 * to two lines, then a muted line with its servings (or "Leftovers"), its
 * Variation when its Recipe has more than one, and a lock when it's
 * Personal while the plan shows Household meals too: only the exception is
 * marked, so a week of shared dinners isn't a row of icons. A typed Meal or leftovers sit lighter, with no card shadow.
 * Eaten, it is greyed and struck through; being dragged, it lifts. Its
 * picture, when it has one (its Recipe's photo, or a typed Meal's from its
 * link), heads it (Joe, 23 October). While choosing Meals for a food shop
 * (SHP-002 1), a checkbox sits at its top right, the whole card chooses it,
 * and a chosen card is ringed, as a RecipeCard is.
 */
export function MealCard({
  name,
  photo,
  servings,
  variation,
  kind = 'recipe',
  personal = false,
  household,
  dragging = false,
  eaten = false,
  past = false,
  selecting = false,
  selected = false,
  unavailable,
  slot,
  row = false,
  onOpen,
  onSelect,
}: {
  /** On a phone: its picture a small square at the start, the words beside it. */
  row?: boolean
  /** Its slot, first on its muted line, where the slots aren't named (a phone). */
  slot?: Slot
  name: string
  /** Its picture's address. */
  photo?: string
  servings?: number
  /** When its Recipe has more than one. */
  variation?: string
  kind?: 'recipe' | 'typed' | 'leftovers'
  /** Personal, among Household Meals: marked with a lock. */
  personal?: boolean
  /** Its Household's name, among the Meals of several (HSH-003 1). */
  household?: string
  dragging?: boolean
  /** Eaten: greyed and struck through (Joe, 15 November). */
  eaten?: boolean
  /** On a day gone by: greyed. */
  past?: boolean
  /** Choosing Meals for a food shop: Select on the week (SHP-002 1). */
  selecting?: boolean
  /**
   * While choosing, why this one can't be ("On Big shop", "Eaten",
   * "Leftovers"): faded, its photo grey, the reason its muted line, and a
   * press does nothing (Joe, 26 October).
   */
  unavailable?: string
  selected?: boolean
  onOpen?: () => void
  onSelect?: (on: boolean) => void
}) {
  const [broken, setBroken] = useState<string>()
  const parts = unavailable
    ? [slot, unavailable].filter(Boolean)
    : [
        slot,
        kind === 'leftovers' ? 'Leftovers' : servings ? `Serves ${servings}` : null,
        variation,
        household,
      ].filter(Boolean)
  return (
    <div
      data-slot="meal-card"
      data-selected={selected || undefined}
      className={cn(
        'relative flex min-w-0 rounded-control px-2.5 py-2 transition-[box-shadow,opacity]',
        row
          ? cn(
              'min-h-12 flex-row items-center gap-2.5 py-1.5',
              photo && photo !== broken && 'pl-1.5',
            )
          : 'flex-col gap-1',
        kind === 'recipe'
          ? 'bg-card shadow-card'
          : 'bg-[color-mix(in_oklch,var(--card)_50%,transparent)] shadow-[inset_0_0_0_1px_var(--border)]',
        past &&
          'bg-[color-mix(in_oklch,var(--card)_50%,transparent)] shadow-none [&_img]:grayscale',
        unavailable && 'pointer-events-none opacity-45 shadow-none [&_img]:grayscale',
        dragging && 'z-10 cursor-grabbing shadow-pop ring-2 ring-tc',
        'data-selected:ring-2 data-selected:ring-ring',
        selecting && 'pr-10',
      )}
    >
      {selecting && (
        <span className="pointer-events-none absolute top-1.5 right-1.5 z-10 grid size-7 place-items-center rounded-sm bg-popover/85 shadow-card backdrop-blur-sm touch:backdrop-blur-none">
          <Checkbox checked={selected} tabIndex={-1} aria-hidden />
        </span>
      )}
      {photo && photo !== broken && (
        <StoredPicture
          src={photo}
          alt=""
          draggable={false}
          // A picture that can't be shown (offline, not kept yet) leaves no gap.
          onError={() => setBroken(photo)}
          className={cn(
            'rounded-xs object-cover',
            row ? 'size-10 shrink-0 self-center' : 'h-14 w-full',
          )}
        />
      )}
      <div className={cn('flex min-w-0 flex-col gap-1', row && 'flex-1 gap-0.5')}>
        <button
          type="button"
          role={selecting ? 'checkbox' : undefined}
          aria-checked={selecting ? selected : undefined}
          aria-disabled={unavailable ? true : undefined}
          tabIndex={unavailable ? -1 : undefined}
          onClick={selecting ? () => onSelect?.(!selected) : onOpen}
          className={cn(
            cn(
              row ? 'line-clamp-1' : 'line-clamp-2',
              'text-left text-sm leading-[1.3] font-semibold break-words outline-none after:absolute after:inset-0 after:rounded-control focus-visible:after:ring-3 focus-visible:after:ring-ring-soft',
            ),
            (eaten || past) && 'text-muted-foreground',
            eaten && 'line-through',
          )}
        >
          {name}
        </button>
        {(parts.length > 0 || personal || kind !== 'recipe') && (
          <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground tabular-nums [&_svg]:size-3 [&_svg]:shrink-0">
            {kind === 'leftovers' && <RotateCcwIcon aria-hidden />}
            {kind === 'typed' && <UtensilsIcon aria-hidden />}
            <span className="truncate">{parts.join(' · ')}</span>
            {personal && <LockIcon aria-label="Personal" className="ml-auto" />}
          </span>
        )}
      </div>
    </div>
  )
}

/**
 * One slot of a day in the week (Breakfast, Lunch, Dinner), named down the
 * week's left: its Meals; empty, a dashed "+" that shows on hover, focus
 * and while chosen.
 */
export function MealSlot({
  slot,
  children,
  add,
  adding = false,
  dragging = false,
  label = false,
  drop,
}: {
  slot: Slot
  /** Its name over it, as Stage 4's design pages showed a phone's day. */
  label?: boolean
  /** Where a Meal dragged here goes ("2026-10-15:dinner"). */
  drop?: string
  children?: ReactNode
  /** The slot's "+": opens the search (MPL-002). */
  add?: ReactNode
  adding?: boolean
  /** A Meal is being dragged: the "+" stays hidden, so a slot under it is only shaded. */
  dragging?: boolean
}) {
  const empty = !children
  return (
    <div data-drop={drop} className="group/slot flex min-w-0 flex-col gap-1">
      {label && (
        <div className="px-1 text-2xs font-bold tracking-[0.06em] text-muted-foreground uppercase">
          {slot}
        </div>
      )}
      {children}
      {empty && (
        <div
          className={cn(
            'opacity-0 transition-opacity group-hover/slot:opacity-100 focus-within:opacity-100',
            adding && 'opacity-100',
            dragging && 'invisible',
          )}
        >
          {add ?? <AddMealButton slot={slot} />}
        </div>
      )}
    </div>
  )
}

/** An empty slot's "+": a dashed, card-high box. */
export function AddMealButton({ slot, ...props }: React.ComponentProps<'button'> & { slot: Slot }) {
  return (
    <button
      type="button"
      aria-label={`Add ${slot.toLowerCase()}`}
      className={cn(
        'grid w-full place-items-center rounded-control border-[1.5px] border-dashed border-muted-foreground/30 text-muted-foreground outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring-soft data-popup-open:bg-accent [&_svg]:size-4',
        'h-[46px]',
      )}
      {...props}
    >
      <PlusIcon aria-hidden />
    </button>
  )
}

/**
 * A day on a phone's Meal plan (Joe, 26 October): the day's name on a line,
 * today's in an ink pill, a hairline, then its "+"; under it its Meals in
 * slot order, each saying its slot. A Meal dragged here keeps its slot.
 */
export function MealDay({
  name,
  date,
  today = false,
  note,
  drop,
  dropping = false,
  action,
  children,
}: {
  /** "Thu" */
  name: string
  /** "15 Oct" */
  date: string
  today?: boolean
  /** Before its date, muted: "Yesterday", "Today", "Tomorrow". */
  note?: string
  /** Where a Meal dragged here goes: the day ("2026-10-15"). */
  drop?: string
  dropping?: boolean
  /** At the end of the day's line: its "+". */
  action?: ReactNode
  children?: ReactNode
}) {
  return (
    <section
      aria-label={`${name} ${date}`}
      data-drop={drop}
      className={cn(
        '-mx-2 flex flex-col gap-2 rounded-lg px-2 pb-2 transition-colors',
        dropping && 'bg-[color-mix(in_oklch,var(--tc)_16%,transparent)] ring-2 ring-tc',
      )}
    >
      <div className="flex min-h-9 items-center gap-2">
        {note && <span className="text-sm text-muted-foreground">{note}</span>}
        <span
          className={cn(
            'text-base font-bold',
            today && 'rounded-full bg-tc px-2.5 py-0.5 text-tc-foreground',
          )}
        >
          {name} {date}
        </span>
        <span className="h-px flex-1 bg-border" />
        {action}
      </div>
      {children}
    </section>
  )
}

/**
 * The Meal plan's days on a computer (MPL-001): one long DayStrip, a
 * column a day, with a row for each slot so Breakfast, Lunch and Dinner
 * line up across the days, named once down the left, outside the strip.
 * Each slot is a faint well; today's are tinted green, its date a green
 * pill (ADR-0070); yesterday says so. A slot dragged over fills with the
 * page's colour (patterns.md#dragging).
 */
export function MealWeek({
  days,
  slots,
  cell,
  start,
  rev,
  onShown,
}: {
  days: {
    key: string
    name: string
    number: number
    today?: boolean
    /** A word beside its date: "Yesterday". */
    note?: string
    dropping?: string
  }[]
  slots: readonly Slot[]
  /** A day's slot: a MealSlot without its label. */
  cell: (day: string, slot: Slot) => ReactNode
  /** The day the strip opens at, first. */
  start: string
  rev?: number
  onShown?: (day: string) => void
}) {
  // The slots' names, each as tall as its row across the strip.
  const grid = useRef<HTMLDivElement>(null)
  const [heights, setHeights] = useState<number[]>([])
  useLayoutEffect(() => {
    const el = grid.current
    if (!el) return
    const measure = () => {
      const first = el.querySelector('[data-strip-day]')?.getAttribute('data-strip-day')
      const cells = [...el.querySelectorAll<HTMLElement>(`[data-cell-day="${first}"]`)]
      setHeights(cells.map((c) => c.offsetHeight))
    }
    measure()
    const seen = new ResizeObserver(measure)
    seen.observe(el)
    return () => seen.disconnect()
  }, [])
  return (
    <div className="flex gap-2.5">
      <div aria-hidden className="flex w-[76px] shrink-0 flex-col gap-2.5">
        <div className="h-8" />
        {slots.map((slot, i) => (
          <div
            key={slot}
            style={{ height: heights[i] }}
            className="pt-3 text-xs font-semibold text-muted-foreground"
          >
            {slot}
          </div>
        ))}
      </div>
      <DayStrip start={start} rev={rev} visible={6} onShown={onShown} className="flex-1">
        <div
          ref={grid}
          role="group"
          aria-label="Days"
          className="grid w-max auto-cols-(--strip-col) grid-flow-col grid-rows-[auto_repeat(3,auto)] gap-2.5"
        >
          {days.map((d) => (
            <Fragment key={d.key}>
              <div data-strip-day={d.key} className="flex h-8 snap-start items-center gap-1.5 px-1">
                <span className="text-xs font-bold tracking-[0.06em] text-muted-foreground uppercase">
                  {d.name}
                </span>
                <span
                  className={cn(
                    'text-day leading-7 tabular-nums',
                    d.today && 'rounded-full bg-tc px-2 text-tc-foreground',
                  )}
                >
                  {d.number}
                </span>
                {d.note && <span className="ml-auto text-xs text-muted-foreground">{d.note}</span>}
              </div>
              {slots.map((slot) => (
                <div
                  key={`${d.key}-${slot}`}
                  role="group"
                  aria-label={`${d.name} ${d.number} ${slot.toLowerCase()}`}
                  data-cell-day={d.key}
                  data-drop={`${d.key}:${slot.toLowerCase()}`}
                  className={cn(
                    'flex min-h-[78px] min-w-0 flex-col justify-start rounded-lg p-1.5 transition-colors',
                    d.today
                      ? 'bg-[color-mix(in_oklch,var(--tc)_7%,transparent)] shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--tc)_22%,transparent)]'
                      : 'bg-[color-mix(in_oklch,var(--foreground)_2.5%,transparent)]',
                    // Filled with the page's colour (Joe, 12 December; patterns.md#dragging).
                    d.dropping === slot &&
                      'bg-[color-mix(in_oklch,var(--tc)_16%,transparent)] ring-2 ring-tc ring-inset',
                  )}
                >
                  {cell(d.key, slot)}
                </div>
              ))}
            </Fragment>
          ))}
        </div>
      </DayStrip>
    </div>
  )
}
