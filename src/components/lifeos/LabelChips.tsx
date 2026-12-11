import { Toggle as TogglePrimitive } from '@base-ui/react/toggle'
import { ToggleGroup as ToggleGroupPrimitive } from '@base-ui/react/toggle-group'
import { CheckIcon, TagIcon, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { chipClasses } from './chip-classes'

/**
 * Labels as pills to choose (components.md): any number at once. Off is
 * filled (`--input`) with a tag; on is the selected tint (the page's Type colour
 * inside TypeScope) with a tick. Too many for the width: they scroll
 * sideways, with no scrollbar.
 */
export function LabelChips({
  labels,
  chosen,
  onChange,
  'aria-label': ariaLabel = 'Filter by label',
  icon: Icon = TagIcon,
  className,
}: {
  /** Mine, A to Z. */
  labels: readonly { id: string; name: string }[]
  chosen: ReadonlySet<string>
  onChange: (chosen: string[]) => void
  'aria-label'?: string
  /**
   * The icon an unchosen chip shows (`plus` for a filter's values); the tick
   * takes its place, so choosing never changes a chip's width. Null for none.
   */
  icon?: LucideIcon | null
  className?: string
}) {
  return (
    <ToggleGroupPrimitive
      multiple
      aria-label={ariaLabel}
      value={labels.filter((l) => chosen.has(l.id)).map((l) => l.id)}
      onValueChange={(value: string[]) => onChange(value)}
      data-slot="label-chips"
      className={cn(
        'flex max-w-full min-w-0 items-center gap-1.5 overflow-x-auto [scrollbar-width:none]',
        className,
      )}
    >
      {labels.map((l) => {
        const on = chosen.has(l.id)
        return (
          <TogglePrimitive key={l.id} value={l.id} className={cn(chipClasses, 'h-8 gap-1.5 px-3')}>
            {on ? <CheckIcon aria-hidden className="stroke-3" /> : Icon && <Icon aria-hidden />}
            {l.name}
          </TogglePrimitive>
        )
      })}
    </ToggleGroupPrimitive>
  )
}
