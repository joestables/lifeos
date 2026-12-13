import { ArrowRightIcon, ArchiveIcon, RepeatIcon, StarIcon, Trash2Icon } from 'lucide-react'
import { daysBetween } from '@lifeos/recurrence'
import { memo, type ReactNode } from 'react'
import { ItemRow } from '@/components/lifeos'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import { toast } from '@/components/ui/sonner'
import { Toggle } from '@/components/ui/toggle'
import { setMark, updateItem, type Item } from '@/data'
import { isoDayOf } from '@/lib/dates'
import { taskWhen } from '@/lib/tasks'
import { calendarTaskWhen, type TaskRole } from '@/lib/calendar'
import { cn } from '@/lib/utils'
import { convertTargets, itemTitle } from '@/lib/item-types'
import { useConvert } from './convert'
import { deleteItem, useOpenItem } from './item-navigation'
import { useTickDone } from './repeat'
import { toSomeday } from './task-actions'
import { MoreMenu } from './more-menu'

/** The same time on another day, by the calendar, as clocks change. */
function onDay(now: Date, day: string): Date {
  const on = new Date(now)
  on.setDate(on.getDate() + daysBetween(isoDayOf(now), day))
  return on
}

const tomorrowOf = (now: Date) =>
  isoDayOf(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1))

/**
 * A Task in a list (patterns.md#tasks): tick it done, open it, move it to
 * tomorrow or Someday, star it, convert it (RMD-006) or delete it. Its meta: time, the day when the group
 * doesn't say it, the due date (red once passed), its repeat and
 * Household; no Labels or sub-tasks (PLA-007). Drawn again only when what
 * it shows has changed, the day `now` is in included: a list of hundreds
 * redraws the one row a tick changed, not all of them.
 */
export const TaskRow = memo(Row, (a, b) => {
  return (
    a.task === b.task &&
    a.starred === b.starred &&
    a.repeat === b.repeat &&
    a.household === b.household &&
    a.showDay === b.showDay &&
    isoDayOf(a.now) === isoDayOf(b.now) &&
    a.shown === b.shown &&
    a.role === b.role &&
    a.past === b.past
  )
})

function Row({
  task,
  now,
  starred = false,
  repeat,
  household,
  showDay = false,
  shown,
  role,
  past = false,
}: {
  task: Item
  now: Date
  /**
   * The day it is shown on, when not today (Home's other days, TDY-007):
   * whether it is overdue and what its dates say are as on that day.
   */
  shown?: string
  starred?: boolean
  /** How it repeats, in a word or two ("Weekly"), while it does. */
  repeat?: string
  /** Its Household's name, when it is shared (HSH-005 2). */
  household?: string
  /** Say its day ("Tomorrow", "Mon 19 Oct"): in Later. */
  showDay?: boolean
  /**
   * On Calendar (CAL-004 2): its line says "Task start" or "Task due" in
   * place of its dates; "none", in Overdue, "Due on Tue 8 Dec".
   */
  role?: TaskRole | 'none'
  /** On a day gone by, on Calendar: fainter (CAL-004 4). */
  past?: boolean
}) {
  const open = useOpenItem()
  const tickDone = useTickDone()
  const convert = useConvert()
  const title = itemTitle(task)
  // What it says, as on the day it is shown on; moving it is from now.
  const on = shown ? onDay(now, shown) : now
  const today = isoDayOf(on)
  const isDone = task.status === 'done'
  const late = !isDone && task.due_on !== null && task.due_on < today

  const toTomorrow = () => {
    const was = { do_on: task.do_on, status: task.status }
    updateItem(task.id, { do_on: tomorrowOf(now), status: 'active' })
    toast(`Moved "${title}" to tomorrow`, {
      action: { label: 'Undo', onClick: () => updateItem(task.id, was) },
    })
  }

  const when = role
    ? calendarTaskWhen(task, role === 'none' ? undefined : role, on)
    : taskWhen(task, on, showDay)
  const meta: ReactNode[] = when.map((w) =>
    w.red || w.label ? (
      <span
        className={cn(
          w.label && 'font-semibold',
          w.label === 'start' && 'text-foreground',
          w.label === 'due' && 'text-tc-text',
          w.red && 'text-destructive',
        )}
      >
        {w.text}
      </span>
    ) : (
      w.text
    ),
  )
  if (repeat)
    meta.push(
      <span className="inline-flex items-center gap-1">
        <RepeatIcon className="size-3.5" aria-label="Repeats" />
        {repeat}
      </span>,
    )
  if (household) meta.push(household)

  const canMove = !isDone && !late && task.do_on !== tomorrowOf(now)
  const canShelve = !isDone && task.status !== 'idea'
  const star = (
    <Toggle
      data-colour="blue"
      aria-label="Star"
      pressed={starred}
      onPressedChange={(on) => setMark(task.id, on)}
    >
      <StarIcon />
    </Toggle>
  )

  return (
    <ItemRow
      leading={
        <Checkbox
          colour="blue"
          overdue={late}
          aria-label={`Done: ${title}`}
          checked={isDone}
          onCheckedChange={(on) =>
            on ? tickDone(task) : updateItem(task.id, { status: 'active' })
          }
        />
      }
      title={title}
      meta={meta}
      done={isDone}
      past={past}
      sync={task.sync}
      onOpen={() => open(task)}
      actions={
        <>
          {canMove && (
            <Button variant="ghost" size="sm" onClick={toTomorrow}>
              Tomorrow
            </Button>
          )}
          {!starred && star}
        </>
      }
      menu={
        <MoreMenu>
          {canMove && (
            <DropdownMenuItem onClick={toTomorrow}>
              <ArrowRightIcon /> Tomorrow
            </DropdownMenuItem>
          )}
          {canShelve && (
            <DropdownMenuItem onClick={() => toSomeday(task)}>
              <ArchiveIcon /> Someday
            </DropdownMenuItem>
          )}
          {/* A line only between groups: never first, as on a done Task (Joe, 11 December). */}
          {(canMove || canShelve) && <DropdownMenuSeparator />}
          <DropdownMenuGroup>
            <DropdownMenuLabel>Convert to</DropdownMenuLabel>
            {convertTargets('task').map((t) => (
              <DropdownMenuItem key={t.key} onClick={() => convert(task, t.key)}>
                <t.icon /> {t.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onClick={() => deleteItem(task)}>
            <Trash2Icon /> Delete
          </DropdownMenuItem>
        </MoreMenu>
      }
      mark={starred && star}
    />
  )
}
