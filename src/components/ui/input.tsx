import { Input as InputPrimitive } from '@base-ui/react/input'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

/**
 * Filled, with the hairline edge; focused, the card fill and the edge in
 * the ring colour, still 1px: no halo (components.md, Input).
 */
const fieldClasses =
  'w-full min-w-0 rounded-control border border-transparent bg-input shadow-[inset_0_0_0_1px_var(--hairline)] text-base text-foreground transition-[background-color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:bg-card focus-visible:shadow-[inset_0_0_0_1px_var(--ring)] disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:shadow-[inset_0_0_0_1px_var(--destructive)]'

/** A field that opens a menu (Select, DateField, RepeatField), open: as focused. */
const fieldOpenClasses =
  'data-popup-open:bg-card data-popup-open:shadow-[inset_0_0_0_1px_var(--ring)]'

const inputVariants = cva(fieldClasses, {
  variants: {
    size: { default: 'h-10 px-3.5', sm: 'h-8 px-2.5 text-sm', lg: 'h-13 px-4 text-[16px]' },
  },
  defaultVariants: { size: 'default' },
})

function Input({
  className,
  size,
  ...props
}: Omit<InputPrimitive.Props, 'size'> & VariantProps<typeof inputVariants>) {
  return (
    <InputPrimitive
      data-slot="input"
      className={cn(inputVariants({ size }), className)}
      {...props}
    />
  )
}

export { Input, fieldClasses, fieldOpenClasses }
