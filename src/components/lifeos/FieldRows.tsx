import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react'
import type * as React from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/**
 * An Item's fields in its popup, or a Remind me dialog's (components.md#fieldrows):
 * one faint well of rows, a hairline between them.
 */
export function FieldRows({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="field-rows"
      className={cn('flex flex-col rounded-lg bg-muted px-2', className)}
      {...props}
    />
  )
}

/**
 * A field as a row: its icon in the Type's text colour, its name, then its
 * value at the end as small Selects, pills or a Switch. Values too wide for
 * the row wrap under each other, to the right.
 */
export function FieldRow({
  icon,
  label,
  labelId,
  children,
  className,
}: {
  icon: React.ReactNode
  label: React.ReactNode
  /** The name's id, for a control named by it. */
  labelId?: string
  children?: React.ReactNode
  className?: string
}) {
  return (
    <div
      data-row=""
      className={cn(
        'flex min-h-11 items-center gap-3 px-2 py-1.5 [--row-inset:0.5rem] [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-tc-text',
        className,
      )}
    >
      {icon}
      <span id={labelId} data-slot="field-label" className="shrink-0 text-sm">
        {label}
      </span>
      <div className="flex min-w-0 flex-1 flex-wrap items-center justify-end gap-1.5">
        {children}
      </div>
    </div>
  )
}

/** "More" under an Item's essentials, then "Fewer" once open (components.md#fieldrows). */
export function MoreToggle({
  open,
  onOpenChange,
  className,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  className?: string
}) {
  const Icon = open ? ChevronUpIcon : ChevronDownIcon
  return (
    <Button
      variant="ghost"
      size="sm"
      aria-expanded={open}
      aria-label={open ? 'Fewer fields' : 'More fields'}
      className={cn(
        'self-start px-1 text-muted-foreground hover:bg-transparent hover:text-foreground aria-expanded:bg-transparent',
        className,
      )}
      onClick={() => onOpenChange(!open)}
    >
      <Icon />
      {open ? 'Fewer' : 'More'}
    </Button>
  )
}
