import { useState } from 'react'
import { ChevronDownIcon } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { fieldClasses, fieldOpenClasses } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { dateName, fromIsoDay, isoDayOf } from '@/lib/dates'
import { cn } from '@/lib/utils'

/**
 * A date, chosen from a Calendar (components.md): looks like a Select, says
 * the date as people do, "None" when empty, red when `late`. `sm`, in a
 * popup's FieldRow: the small Select, a glass pill as wide as its words.
 */
export function DateField({
  id,
  value,
  onChange,
  late = false,
  open,
  onOpenChange,
  size = 'default',
  placeholder = 'None',
  'aria-label': ariaLabel,
}: {
  id?: string
  size?: 'default' | 'sm'
  /** What it says with no date. */
  placeholder?: string
  'aria-label'?: string
  /** "2026-10-16", or null. */
  value: string | null
  onChange: (day: string | null) => void
  late?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  // Its own open state unless the caller holds it (asking for a time's day).
  const [ownOpen, setOwnOpen] = useState(false)
  const isOpen = open ?? ownOpen
  const setOpen = (next: boolean) => {
    setOwnOpen(next)
    onOpenChange?.(next)
  }
  return (
    <Popover open={isOpen} onOpenChange={setOpen}>
      <PopoverTrigger
        id={id}
        aria-label={ariaLabel}
        className={
          size === 'sm'
            ? cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'min-w-0 gap-1 pr-2.5')
            : cn(
                fieldClasses,
                fieldOpenClasses,
                'flex h-10 cursor-pointer items-center justify-between gap-2 px-3.5 text-left',
              )
        }
      >
        <span
          className={cn(!value && 'text-muted-foreground', value && late && 'text-destructive')}
        >
          {value ? dateName(value) : placeholder}
        </span>
        <ChevronDownIcon
          className={cn('text-muted-foreground', size === 'sm' ? 'size-3.5' : 'size-4')}
        />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto gap-2 p-3">
        <Calendar
          mode="single"
          selected={value ? fromIsoDay(value) : undefined}
          defaultMonth={value ? fromIsoDay(value) : undefined}
          onSelect={(d) => {
            // The chosen day picked again keeps it; "No date" clears it.
            if (d) onChange(isoDayOf(d))
            setOpen(false)
          }}
        />
        {value && (
          <Button
            variant="ghost"
            size="sm"
            className="self-start"
            onClick={() => {
              onChange(null)
              setOpen(false)
            }}
          >
            No date
          </Button>
        )}
      </PopoverContent>
    </Popover>
  )
}
