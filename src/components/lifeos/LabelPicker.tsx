import { cn } from '@/lib/utils'
import { menuRowClasses } from '@/components/ui/menu-classes'
import { PlusIcon, SearchIcon, TagIcon } from 'lucide-react'
import { useState, type ReactElement } from 'react'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'

const same = (a: string, b: string) => a.trim().toLocaleLowerCase() === b.trim().toLocaleLowerCase()

/**
 * Giving an Item its Labels (components.md, ITM-005): filter or name one,
 * tick to add or take off at once, or make a new one.
 */
export function LabelPicker({
  trigger,
  labels,
  chosen,
  onToggle,
  onCreate,
  name = 'Label',
  names = `${name}s`,
}: {
  trigger: ReactElement
  /** Mine, A to Z. */
  labels: { id: string; name: string }[]
  chosen: ReadonlySet<string>
  onToggle: (id: string, on: boolean) => void
  /** Makes the Label and gives it to the Item. */
  onCreate: (name: string) => void
  /** What is chosen, singular: a Label, or a Recipe's tag or cuisine (RCP-006 5). */
  name?: string
  names?: string
}) {
  const [query, setQuery] = useState('')
  const shown = labels.filter((l) =>
    l.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
  )
  const canCreate = query.trim() !== '' && !labels.some((l) => same(l.name, query))
  const create = () => {
    onCreate(query.trim())
    setQuery('')
  }

  return (
    <Popover onOpenChange={(open) => !open && setQuery('')}>
      <PopoverTrigger render={trigger} />
      <PopoverContent align="start" className="w-64 gap-1.5 p-1.5">
        <div className="relative">
          <SearchIcon
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            size="sm"
            className="pl-8"
            aria-label={name}
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && canCreate) {
                e.preventDefault()
                create()
              }
            }}
          />
        </div>
        <ScrollArea className="max-h-64">
          <div role="group" aria-label={names} className="flex flex-col">
            {canCreate && (
              <button type="button" onClick={create} className={menuRowClasses}>
                <PlusIcon /> Create "{query.trim()}"
              </button>
            )}
            {shown.map((l) => (
              <label key={l.id} className={cn(menuRowClasses, 'cursor-pointer')}>
                <Checkbox checked={chosen.has(l.id)} onCheckedChange={(on) => onToggle(l.id, on)} />
                <span className="truncate">{l.name}</span>
              </label>
            ))}
            {shown.length === 0 && !canCreate && (
              <span className="flex h-9 items-center gap-2.5 px-2.5 text-sm text-muted-foreground [&_svg]:size-4">
                <TagIcon /> No {names.toLocaleLowerCase()} yet
              </span>
            )}
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  )
}
