import { Toggle as TogglePrimitive } from '@base-ui/react/toggle'
import { useContext } from 'react'
import { cn } from '@/lib/utils'
import { GlassIcons } from './button'

/**
 * Icon only, 32px; pressed fills the icon (the Type colour inside TypeScope).
 * Star, pin. `lg`, 40px with a 20px icon: a Recipe's heart. In a
 * PageHeader's own controls, a 40px glass circle, as Search (a List's pin).
 */
function Toggle({
  className,
  size = 'default',
  ...props
}: TogglePrimitive.Props & { size?: 'default' | 'lg' }) {
  const glass = useContext(GlassIcons)
  return (
    <TogglePrimitive
      data-slot="toggle"
      className={cn(
        'inline-grid shrink-0 place-items-center rounded-full text-muted-foreground transition-[background-color,color,scale] duration-(--duration-press) outline-none active:scale-[0.92] hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring-soft disabled:pointer-events-none disabled:opacity-50 data-pressed:text-pressed-foreground data-pressed:[&_svg]:fill-current data-pressed:[&_svg]:animate-pop',
        size === 'lg' ? 'size-10 [&_svg]:size-5' : 'size-8 [&_svg]:size-4',
        glass &&
          'size-10 bg-glass shadow-glass [backdrop-filter:var(--backdrop)] hover:bg-[color-mix(in_oklch,var(--glass)_80%,var(--foreground)_6%)]',
        className,
      )}
      {...props}
    />
  )
}

export { Toggle }
