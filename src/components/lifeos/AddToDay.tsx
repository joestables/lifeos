import type { LucideIcon } from 'lucide-react'
import { PlusIcon } from 'lucide-react'
import { Fragment, type ReactElement } from 'react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { TypeColour } from './colours'
import { TypeTile } from './TypeTile'

export interface AddChoice {
  key: string
  label: string
  colour: Exclude<TypeColour, 'none'>
  icon: LucideIcon
  /** Choices of one group sit together, a line between groups: Plan's, food's, the rest. */
  group?: number
}

/**
 * A day's "+" (PLN-006): a menu of the Schedulable Types there are, each with
 * its tile, under the day it adds to, in groups of related Types with a
 * line between (Joe, 11 December). Its trigger is the day's ghost "+",
 * Week's and Home's "Add", or a phone's Fab.
 */
export function AddToDay({
  day,
  choices,
  onChoose,
  trigger,
  open,
  onOpenChange,
  side = 'bottom',
  align = 'end',
}: {
  /** "Thu 15 Oct" */
  day: string
  choices: AddChoice[]
  onChoose: (key: string) => void
  trigger?: ReactElement
  open?: boolean
  onOpenChange?: (open: boolean) => void
  side?: 'top' | 'bottom'
  align?: 'start' | 'end'
}) {
  return (
    <DropdownMenu open={open} onOpenChange={onOpenChange}>
      <DropdownMenuTrigger
        render={trigger ?? <Button variant="ghost" size="icon-sm" aria-label={`Add to ${day}`} />}
      >
        {!trigger && <PlusIcon />}
      </DropdownMenuTrigger>
      <DropdownMenuContent side={side} align={align} className="min-w-52">
        {groupsOf(choices).map((group, i) => (
          <Fragment key={group[0]!.group ?? 0}>
            {i > 0 && <DropdownMenuSeparator />}
            <DropdownMenuGroup>
              {i === 0 && <DropdownMenuLabel>Add to {day}</DropdownMenuLabel>}
              {group.map((c) => (
                <DropdownMenuItem
                  key={c.key}
                  className="h-10.5 gap-3"
                  onClick={() => onChoose(c.key)}
                >
                  <TypeTile colour={c.colour} icon={c.icon} />
                  {c.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** The choices in their groups, in the groups' order. */
function groupsOf(choices: AddChoice[]): AddChoice[][] {
  const groups = new Map<number, AddChoice[]>()
  for (const c of [...choices].sort((a, b) => (a.group ?? 0) - (b.group ?? 0)))
    groups.set(c.group ?? 0, [...(groups.get(c.group ?? 0) ?? []), c])
  return [...groups.values()]
}
