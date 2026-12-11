import { Toggle as TogglePrimitive } from '@base-ui/react/toggle'
import type { ReactNode } from 'react'
import type { TypeColour } from './colours'
import { cn } from '@/lib/utils'
import { chipClasses } from './chip-classes'
import { TypeDot } from './TypeDot'

/** The key that also filters (Week): on is glass, as a button; off is clear with a hairline edge, muted, and a hollow dot. */
export function FilterChip({
  colour,
  pressed,
  onPressedChange,
  children,
}: {
  colour: TypeColour
  pressed: boolean
  onPressedChange: (pressed: boolean) => void
  children: ReactNode
}) {
  return (
    <TogglePrimitive
      pressed={pressed}
      onPressedChange={onPressedChange}
      className={cn(
        chipClasses,
        'h-8 gap-2 px-3 not-data-pressed:bg-transparent not-data-pressed:text-muted-foreground not-data-pressed:shadow-[inset_0_0_0_1px_var(--border)] not-data-pressed:[backdrop-filter:none] data-pressed:bg-glass data-pressed:text-foreground',
      )}
    >
      <TypeDot colour={colour} off={!pressed} />
      {children}
    </TogglePrimitive>
  )
}
