import { cn } from '@/lib/utils'
import { SearchIcon } from 'lucide-react'
import { glassClasses } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

/**
 * A page's own search, with its icon: the glass pill of Filters, Sort and
 * Group beside it (Recipes, the Pantry, Wardrobe, the Gym's lists).
 * Focused, a touch brighter, never a ring.
 */
export function SearchField({
  value,
  onChange,
  label,
  className,
}: {
  value: string
  onChange: (value: string) => void
  label: string
  className?: string
}) {
  return (
    <div className={cn('relative min-w-0 flex-1', className)}>
      <Input
        size="sm"
        type="search"
        aria-label={label}
        placeholder={label}
        className={cn(
          glassClasses,
          'rounded-full pl-9 focus-visible:bg-[color-mix(in_oklch,var(--glass)_80%,var(--foreground)_6%)] focus-visible:shadow-glass',
        )}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {/* After the input: its glass blurs what is under it, so an icon before it would be lost. */}
      <SearchIcon
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  )
}
