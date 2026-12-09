import { ChevronLeftIcon } from 'lucide-react'
import type * as React from 'react'
import { cn } from '@/lib/utils'

/**
 * Back to where you came from, above a page's title: a chevron and the
 * page's name ("Settings", "Notes"), in the page's colour (muted on a
 * neutral page).
 */
export function BackLink({
  label,
  className,
  ...props
}: Omit<React.ComponentProps<'button'>, 'children'> & { label: string }) {
  return (
    <button
      type="button"
      data-slot="back-link"
      className={cn(
        '-ml-1.5 inline-flex h-8 items-center gap-1 self-start rounded-control pr-2 pl-0.5 text-sm font-semibold text-[var(--tc-text,var(--muted-foreground))] outline-none hover:opacity-75 focus-visible:ring-3 focus-visible:ring-ring-soft [&_svg]:size-4',
        className,
      )}
      {...props}
    >
      <ChevronLeftIcon aria-hidden />
      {label}
    </button>
  )
}
