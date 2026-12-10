import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { ChevronRightIcon } from 'lucide-react'
import type * as React from 'react'
import { cn } from '@/lib/utils'

/**
 * A row inside a Card (Settings: `gap-0 px-2 py-1.5`, so a row's 12px inset
 * puts its words at 20px): an optional icon, a label, an optional muted
 * value, then a control. 44px; given `render` (a link), it is a 48px
 * row you choose, with a chevron when it leads to another page; red when
 * it deletes. A hairline between it and the row before (`data-row`). A pill
 * stands alone, glass (Today's thoughts to sort).
 */
export function CardRow({
  icon,
  label,
  value,
  children,
  render,
  chevron = true,
  destructive = false,
  pill = false,
  className,
  ...props
}: Omit<useRender.ComponentProps<'div'>, 'children'> & {
  icon?: React.ReactNode
  label: React.ReactNode
  value?: React.ReactNode
  children?: React.ReactNode
  /** False for a row that acts here rather than leading somewhere (Sign out). */
  chevron?: boolean
  /** Red, for a row that deletes (Delete household). */
  destructive?: boolean
  /** Standing alone: a glass pill (Today's thoughts to sort). */
  pill?: boolean
}) {
  const link = render !== undefined
  return useRender({
    defaultTagName: 'div',
    render,
    props: mergeProps<'div'>(
      {
        ...(pill ? {} : ({ 'data-row': '' } as object)),
        className: cn(
          'flex items-center gap-3 px-3 [--row-inset:0.75rem] [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-muted-foreground',
          link
            ? 'h-12 rounded-control text-left outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring-soft'
            : 'h-11',
          pill &&
            'h-13 rounded-full bg-glass pr-5 pl-3 text-muted-foreground shadow-glass transition-colors [backdrop-filter:var(--backdrop)] hover:bg-[color-mix(in_oklch,var(--glass)_80%,var(--foreground)_6%)] hover:text-foreground',
          destructive && 'text-destructive [&>svg]:text-destructive',
          className,
        ),
        children: (
          <>
            {icon}
            <span className={cn('min-w-0 flex-1 truncate', pill ? 'font-medium' : 'font-semibold')}>
              {label}
            </span>
            {value !== undefined && (
              <span className="text-sm text-muted-foreground tabular-nums">{value}</span>
            )}
            {children}
            {link && chevron && <ChevronRightIcon aria-hidden />}
          </>
        ),
      },
      props,
    ),
  })
}
