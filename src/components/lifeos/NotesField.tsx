import { StickyNoteIcon } from 'lucide-react'
import { useId, useState } from 'react'
import { buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

/**
 * Words in a popup's row (components.md#fieldrows): a glass pill saying
 * them (a note's first line), or what to add, muted, opening a Popover to
 * type them in, a Textarea that grows for notes, an Input for a place.
 */
export function TextPill({
  label,
  placeholder,
  value,
  onChange,
  onBlur,
  multiline = false,
}: {
  /** Names the field: "Notes", "Place". */
  label: string
  /** What the pill says while empty: "Add notes". */
  placeholder: string
  value: string
  onChange: (text: string) => void
  onBlur?: () => void
  multiline?: boolean
}) {
  const first = value.trim().split('\n')[0]
  return (
    <Popover onOpenChange={(open) => !open && onBlur?.()}>
      <PopoverTrigger
        className={cn(
          buttonVariants({ variant: 'outline', size: 'sm' }),
          'max-w-56 min-w-0',
          !first && 'text-muted-foreground',
        )}
      >
        <span className="truncate">{first || placeholder}</span>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 gap-2 p-3">
        {multiline ? (
          <Textarea
            aria-label={label}
            rows={3}
            autoFocus
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onBlur}
            className="min-h-24"
          />
        ) : (
          <Input
            aria-label={label}
            autoFocus
            autoComplete="off"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onBlur}
          />
        )}
      </PopoverContent>
    </Popover>
  )
}

/** An Item's notes as a TextPill: "Add notes" while it has none. */
export function NotesPill(props: {
  value: string
  onChange: (notes: string) => void
  onBlur?: () => void
}) {
  return <TextPill label="Notes" placeholder="Add notes" multiline {...props} />
}

/**
 * An Item's notes in its popup (components.md#notesfield): while it has
 * none, a quiet "Add notes" with a note icon, in line with the fields'
 * labels; chosen, or with notes, a "Notes" Label over a Textarea of one
 * line that grows with its text (Joe, 22 November: the box took too much
 * room).
 */
export function NotesField({
  value,
  onChange,
  onBlur,
}: {
  value: string
  onChange: (notes: string) => void
  onBlur?: () => void
}) {
  const id = useId()
  const [adding, setAdding] = useState(false)
  if (!value && !adding)
    return (
      <button
        type="button"
        onClick={() => setAdding(true)}
        className="-mx-1 flex h-8 items-center gap-2 self-start rounded-control px-1 text-sm font-semibold text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring-soft [&_svg]:size-4"
      >
        <StickyNoteIcon aria-hidden />
        Add notes
      </button>
    )
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <Label htmlFor={id}>Notes</Label>
      <Textarea
        id={id}
        rows={1}
        autoFocus={adding && !value}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={() => {
          onBlur?.()
          // Left empty, it goes back to "Add notes".
          if (!value.trim()) setAdding(false)
        }}
        className="min-h-10"
      />
    </div>
  )
}
