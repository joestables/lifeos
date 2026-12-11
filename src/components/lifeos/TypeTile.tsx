import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { TypeColour } from './colours'

/**
 * The first thing in a row that shows an Item: its Type's icon on its
 * colour's tint. Without a `colour` it takes the page's (TypeScope's): a
 * Card's heading.
 */
export function TypeTile({
  colour,
  icon: Icon,
  size = 'default',
  className,
}: {
  colour?: TypeColour
  icon: LucideIcon
  size?: 'default' | 'sm' | 'md' | 'lg'
  className?: string
}) {
  return (
    <span
      data-slot="type-tile"
      data-colour={colour}
      aria-hidden
      className={cn(
        'grid shrink-0 place-items-center text-tc-text',
        colour === 'none'
          ? 'bg-muted'
          : 'bg-[color-mix(in_oklch,var(--tc)_var(--tile-mix),transparent)]',
        size === 'sm' && 'size-6 rounded-sm [&_svg]:size-3.5',
        size === 'default' && 'size-8 rounded-md [&_svg]:size-4',
        size === 'md' && 'size-10 rounded-row [&_svg]:size-5',
        size === 'lg' && 'size-12 rounded-row [&_svg]:size-5.5',
        className,
      )}
    >
      {/* Its own colour, even where a menu greys icons. */}
      <Icon className="text-current" />
    </span>
  )
}
