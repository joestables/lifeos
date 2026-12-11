import { Toggle as TogglePrimitive } from '@base-ui/react/toggle'
import { useContext } from 'react'
import { cn } from '@/lib/utils'
import { GlassIcons, glassClasses } from './button'

/**
 * Icon only, 32px; pressed fills the icon (the Type colour inside TypeScope).
 * Star, pin. `lg`, 40px with a 20px icon: a Recipe's heart. Inside
 * GlassIcons, a glass circle of its size, as the buttons beside it (a
 * List's pin, a Recipe's heart, a dialog's star).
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
        glass && [glassClasses, 'text-foreground'],
        glass === 'icon' && 'size-10 [&_svg]:size-4',
        glass === 'icon-sm' && 'size-8 [&_svg]:size-4',
        className,
      )}
      {...props}
    />
  )
}

export { Toggle }
