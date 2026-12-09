import type * as React from 'react'
import { cn } from '@/lib/utils'

/** Shaped like what's loading, a sheen passing over it; for loads longer than about 300ms. */
function Skeleton({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="skeleton"
      className={cn(
        'animate-sheen rounded-sm bg-muted bg-[linear-gradient(90deg,transparent_30%,color-mix(in_oklch,var(--foreground)_7%,transparent),transparent_70%)] bg-size-[200%_100%] bg-no-repeat',
        className,
      )}
      {...props}
    />
  )
}

export { Skeleton }
