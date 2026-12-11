import { PlusIcon, SlidersHorizontalIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Separator } from '@/components/ui/separator'
import { Slider } from '@/components/ui/slider'
import { cn } from '@/lib/utils'
import { LabelChips } from './LabelChips'
import { TypeTile } from './TypeTile'

export interface FilterGroup {
  name: string
  values: string[]
  chosen?: string[]
  /** Always open, every value showing (Category); the rest collapse. */
  open?: boolean
  /** Its own control in place of chips (a RangeFilter's Slider). */
  control?: ReactNode
  /** What is chosen, said in its Badge ("10–24") in place of a count. */
  summary?: string
}

/**
 * The library's filters in one Card, always showing on a computer (Joe, 18
 * October): a tile, "Filters" and Reset (while anything is chosen), then whatever
 * comes first (the State toggle), then each group. Open groups show every
 * value as chips; the others are an Accordion, all collapsed at first,
 * each naming how many of its values are chosen. Any of a group, all
 * groups together. On a phone the same panel sits in a FilterDialog.
 */
export function FilterPanel({
  groups,
  onChange,
  onReset,
  children,
  bare = false,
  active,
}: {
  groups: FilterGroup[]
  /** In a FilterDialog (a phone): no Card and no heading; the Dialog has both, and Reset in its footer. */
  bare?: boolean
  onChange: (group: string, chosen: string[]) => void
  onReset: () => void
  /** Sections before the groups, each a FilterSection (State). */
  children?: ReactNode
  /** Something chosen, counting those sections; else read off the groups. Shows Reset. */
  active?: boolean
}) {
  const any = active ?? groups.some((g) => g.chosen?.length || g.summary)
  const chips = (g: FilterGroup) =>
    g.control ?? (
      <LabelChips
        aria-label={g.name}
        icon={PlusIcon}
        className="flex-wrap overflow-visible"
        labels={g.values.map((v) => ({ id: v, name: v }))}
        chosen={new Set(g.chosen ?? [])}
        onChange={(chosen) => onChange(g.name, chosen)}
      />
    )
  const collapsing = groups.filter((g) => !g.open)
  const sections = (
    <>
      <div className={cn('flex flex-col gap-4', !bare && 'px-4 pt-3 pb-4')}>
        {children}
        {groups
          .filter((g) => g.open)
          .map((g) => (
            <FilterSection key={g.name} title={g.name}>
              {chips(g)}
            </FilterSection>
          ))}
      </div>
      {collapsing.length > 0 && (
        <>
          <Separator className={bare ? 'my-4' : undefined} />
          <Accordion multiple className={cn('gap-0', !bare && 'px-4 py-2')}>
            {collapsing.map((g) => (
              <AccordionItem key={g.name} value={g.name}>
                <AccordionTrigger size="sm">
                  {g.name}
                  {g.summary ? (
                    <Badge variant="secondary">{g.summary}</Badge>
                  ) : (
                    !!g.chosen?.length && (
                      <Badge variant="secondary" aria-label={`${g.chosen.length} chosen`}>
                        {g.chosen.length}
                      </Badge>
                    )
                  )}
                </AccordionTrigger>
                <AccordionContent className="pt-1 pb-3">{chips(g)}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </>
      )}
    </>
  )
  if (bare) return sections
  return (
    <Card role="region" aria-label="Filters" className="min-w-0 gap-0 p-0">
      <div className="flex items-center gap-2.5 px-4 pt-4 pb-1">
        <TypeTile icon={SlidersHorizontalIcon} size="sm" />
        <h2 className="flex-1 font-bold">Filters</h2>
        {any && (
          <Button variant="link" size="sm" className="font-semibold" onClick={onReset}>
            Reset
          </Button>
        )}
      </div>
      {sections}
    </Card>
  )
}

/** A section of the FilterPanel that is always open: its name, then its control. */
export function FilterSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="flex flex-col gap-2">
      <h3 className="text-sm font-bold">{title}</h3>
      {children}
    </section>
  )
}

/**
 * A page with its FilterPanel: a 248px column beside the content on a
 * computer; on a phone the panel is left to a FilterDialog and the content
 * takes the width.
 */
export function FilterLayout({ filters, children }: { filters: ReactNode; children: ReactNode }) {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[248px_minmax(0,1fr)]">
      <div className="hidden lg:block">{filters}</div>
      <div className="flex min-w-0 flex-col gap-4">{children}</div>
    </div>
  )
}

/**
 * A phone's Filters: a Dialog carrying the page's Type colour, the panel
 * (`bare`) scrolling inside it, and Reset and "Show 9 recipes" at its foot.
 * A popup rather than a Sheet, so nothing sits under Android's status bar
 * (Joe, 14 November).
 */
export function FilterDialog({
  open,
  onOpenChange,
  colour,
  onReset,
  show,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The page's Type colour. */
  colour: string
  onReset: () => void
  /** The primary action's words: "Show 9 recipes". */
  show: string
  /** The FilterPanel, `bare`. */
  children: ReactNode
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent list initialFocus={false} data-colour={colour} className="overflow-hidden">
        <DialogHeader>
          <DialogTitle>Filters</DialogTitle>
        </DialogHeader>
        <div className="-mx-6 min-h-0 flex-1 overflow-y-auto overscroll-contain px-6">
          {children}
        </div>
        <DialogFooter className="grid grid-cols-2">
          <Button variant="outline" onClick={onReset}>
            Reset
          </Button>
          <Button onClick={() => onOpenChange(false)}>{show}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/**
 * A range to filter by (sets logged, duration): its ends as tabular text
 * over a two-thumb Slider. The FilterPanel's group shows the range in its
 * Badge while it is narrower than the whole.
 */
export function RangeFilter({
  label,
  min,
  max,
  value,
  onChange,
  step = 1,
  format = String,
}: {
  /** The group's name, for its thumbs ("Sets logged"). */
  label: string
  min: number
  max: number
  value: readonly [number, number]
  onChange?: (value: [number, number]) => void
  step?: number
  format?: (n: number) => string
}) {
  return (
    <div className="flex flex-col gap-2 pt-1">
      <div className="flex justify-between text-sm font-semibold tabular-nums">
        <span>{format(value[0])}</span>
        <span>{format(value[1])}</span>
      </div>
      <Slider
        value={[...value]}
        min={min}
        max={max}
        step={step}
        aria-label={label}
        onValueChange={(v) => {
          if (Array.isArray(v) && v.length === 2) onChange?.([v[0]!, v[1]!])
        }}
      />
    </div>
  )
}

/**
 * Opens a FilterDialog (a phone, or wherever the panel isn't showing): an
 * outline `sm` Button, the glass pill beside the search and Sort, with how
 * many are chosen on its corner, so the row never moves when it comes.
 * `compact`, in a narrow row with the search and Sort (the Gym's lists):
 * its icon alone, a 32px glass circle.
 */
export function FiltersButton({
  chosen,
  onClick,
  compact = false,
  className,
}: {
  chosen: number
  onClick: () => void
  compact?: boolean
  className?: string
}) {
  return (
    <Button
      variant="outline"
      size={compact ? 'icon-sm' : 'sm'}
      aria-label={compact ? 'Filters' : undefined}
      className={cn('relative', className)}
      onClick={onClick}
    >
      <SlidersHorizontalIcon />
      {!compact && 'Filters'}
      {chosen > 0 && <Badge className="absolute -top-2 -right-2">{chosen}</Badge>}
    </Button>
  )
}
