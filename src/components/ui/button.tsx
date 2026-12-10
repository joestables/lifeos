import { Button as ButtonPrimitive } from '@base-ui/react/button'
import { cva, type VariantProps } from 'class-variance-authority'
import { createContext, useContext } from 'react'
import { cn } from '@/lib/utils'

/**
 * Button (components.md): a pill; one primary per view, for the main action.
 * Pressed, it sinks to 97% (tokens.md#motion).
 */
const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-full text-base font-semibold whitespace-nowrap transition-[background-color,color,box-shadow,scale] duration-(--duration-press) outline-none select-none active:not-disabled:scale-[0.97] focus-visible:ring-3 focus-visible:ring-ring-soft disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=size-])]:size-4',
  {
    variants: {
      variant: {
        primary:
          'bg-primary text-primary-foreground shadow-button hover:bg-[color-mix(in_oklch,var(--primary)_88%,var(--background))]',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-accent',
        // Glass: the search and Capture at a page's top, and every outline button.
        outline:
          'bg-glass shadow-glass [backdrop-filter:var(--backdrop)] hover:bg-[color-mix(in_oklch,var(--glass)_80%,var(--foreground)_6%)]',
        ghost: 'hover:bg-accent hover:text-accent-foreground aria-expanded:bg-accent',
        destructive:
          'bg-destructive text-destructive-foreground hover:bg-[color-mix(in_oklch,var(--destructive)_88%,var(--background))]',
        // Delete where it sits among other actions, quietly: red text, no fill.
        'ghost-destructive': 'text-destructive hover:bg-accent aria-expanded:bg-accent',
        // An action that reads as part of a line: the Type's text colour.
        link: 'text-tc-text underline-offset-4 hover:underline',
        // A toggle that is on (an exercise's Done): the success tint, green text.
        success:
          'bg-[color-mix(in_oklch,var(--success)_16%,transparent)] text-success hover:bg-[color-mix(in_oklch,var(--success)_24%,transparent)]',
      },
      size: {
        default: 'h-10 px-4',
        sm: 'h-8 gap-1.5 px-3 text-sm',
        icon: 'size-10',
        'icon-sm': 'size-8',
      },
    },
    // A link sits in its line: no height or padding of its own.
    compoundVariants: [{ variant: 'link', className: 'h-auto px-0' }],
    defaultVariants: { variant: 'primary', size: 'default' },
  },
)

/**
 * Inside it (a PageHeader's own controls), a ghost icon button is a 40px
 * glass circle, as Search beside it (components.md, PageHeader).
 */
const GlassIcons = createContext(false)

function Button({
  className,
  variant,
  size,
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  const glass = useContext(GlassIcons) && variant === 'ghost' && size?.startsWith('icon')
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(
        buttonVariants({
          variant: glass ? 'outline' : variant,
          size: glass ? 'icon' : size,
          className,
        }),
      )}
      {...props}
    />
  )
}

export { Button, buttonVariants, GlassIcons }
