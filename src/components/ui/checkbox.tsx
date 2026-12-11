import { Checkbox as CheckboxPrimitive } from '@base-ui/react/checkbox'
import { CheckIcon } from 'lucide-react'
import type { TypeColour } from '@/components/lifeos/colours'
import { cn } from '@/lib/utils'

/**
 * 18px, 6px radius; checked fills with --primary. With a `colour` it is an
 * Item's: a 22px ring whose edge (its text value, which shows on a light
 * card) and fill are that Type's, so a Task's checkbox is a blue ring
 * everywhere; in light its tick is white (Joe, 11 December). Its hit area is 34px, 44px by touch. Hovered, an empty box
 * fills with its colour's tint; ticked, the tick pops in (components.md).
 * `overdue`: a Task past its due date, its ring red (`--destructive`).
 */
function Checkbox({
  className,
  colour,
  overdue = false,
  ...props
}: CheckboxPrimitive.Root.Props & {
  colour?: Exclude<TypeColour, 'none'>
  overdue?: boolean
}) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      data-colour={colour}
      className={cn(
        'peer relative inline-flex size-[18px] shrink-0 items-center justify-center rounded-xs border-[1.5px] border-input-strong text-primary-foreground transition-colors outline-none after:absolute after:-inset-2 touch:after:-inset-[13px] focus-visible:ring-3 focus-visible:ring-ring-soft disabled:cursor-not-allowed disabled:opacity-50 not-data-checked:hover:bg-[color-mix(in_oklch,var(--tc,var(--primary))_var(--tile-mix),transparent)] data-checked:border-primary data-checked:bg-primary data-checked:hover:opacity-85',
        colour &&
          'size-[22px] rounded-full border-[1.75px] border-tc-text text-ink-foreground data-checked:border-tc-text data-checked:bg-tc-text dark:text-tc-foreground [&_svg]:size-3.5',
        overdue && 'not-data-checked:border-destructive',
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center transition-[scale,opacity] duration-(--duration-pop) ease-spring data-starting-style:scale-50 data-starting-style:opacity-0"
      >
        <CheckIcon className="size-3 stroke-3" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
