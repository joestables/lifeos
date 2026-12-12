import { addDays, weekdayOf } from '@lifeos/recurrence'
import type { Item } from '@/data'
import { dueWhen, fromIsoDay, isoDayOf, shortDate } from './dates'
import { byTime, type TaskWhen } from './tasks'
import { dayOrder, planDays, type AlertTime, type Placed } from './plan'

/** The Types on Calendar (CAL-004): Tasks, Events and Reminders, nothing else. */
export const CALENDAR_TYPES = ['task', 'event', 'reminder'] as const

/** A Task on a day of Calendar: the day to start it, or the day it is due (CAL-004 2). */
export type TaskRole = 'start' | 'due'

/** An Item on a day of Calendar: as Week placed it, and a Task's role there. */
export interface OnDay extends Placed {
  role?: TaskRole
}

const isOpenTask = (i: Item) =>
  i.type === 'task' && i.archived_at === null && (i.status === 'active' || i.status === 'idea')

/**
 * A Task's days (CAL-004 2): its do-on date as "Task start", its due date
 * as "Task due"; both when it has both on different days, one "Task due"
 * when they are the same day. Not one cancelled, nor in Someday.
 */
export function taskDays(task: Item): { day: string; role: TaskRole; time: string }[] {
  if (task.archived_at !== null || task.status === 'cancelled' || task.status === 'idea') return []
  const out: { day: string; role: TaskRole; time: string }[] = []
  if (task.do_on && task.do_on !== task.due_on)
    out.push({ day: task.do_on, role: 'start', time: task.do_at?.slice(0, 5) ?? '' })
  if (task.due_on)
    out.push({
      day: task.due_on,
      role: 'due',
      time: task.do_on === task.due_on ? (task.do_at?.slice(0, 5) ?? '') : '',
    })
  return out
}

/**
 * The Tasks, Events and Reminders on each day from `from` to `to` (CAL-004):
 * an Event on each day it runs, a Reminder on each day it has an Alert, a
 * Task on its start and due days; each day in Home's order, untimed first,
 * then by time.
 */
export function calendarDays(
  items: readonly Item[],
  from: string,
  to: string,
  timezone: string,
  alertsOf: (item: Item) => AlertTime[] = () => [],
): Map<string, OnDay[]> {
  const others = items.filter((i) => i.type === 'event' || i.type === 'reminder')
  const days: Map<string, OnDay[]> = planDays(others, from, to, timezone, [], alertsOf)
  for (const task of items) {
    if (task.type !== 'task') continue
    for (const { day, role, time } of taskDays(task)) {
      if (day < from || day > to) continue
      days.get(day)!.push({ item: task, first: day, last: day, time, role })
    }
  }
  // Untimed, an all-day Event leads, as on the design (Joe, 12 December).
  for (const [day, list] of days) {
    const order = dayOrder(day)
    const allDay = (p: OnDay) => (p.item.starts_at && p.time === '' ? 0 : 1)
    list.sort((a, b) => (a.time === '' && b.time === '' ? allDay(a) - allDay(b) : 0) || order(a, b))
  }
  return days
}

/** Open Tasks due before today, oldest due first (CAL-003 2). */
export function overdueTasks(items: readonly Item[], today: string): Item[] {
  return items
    .filter((i) => isOpenTask(i) && i.status === 'active' && i.due_on !== null && i.due_on < today)
    .sort((a, b) => a.due_on!.localeCompare(b.due_on!) || byTime(a, b))
}

/** Open Tasks with neither a do-on nor a due date (CAL-006), Someday's too, oldest first. */
export function unscheduledTasks(items: readonly Item[]): Item[] {
  return items.filter((i) => isOpenTask(i) && i.do_on === null && i.due_on === null).sort(byTime)
}

/** What a day's cell in the month says (CAL-005): how many dots, and whether one is red. */
export interface DayMark {
  dots: number
  /** A Task due that day and not done, now overdue. */
  late: boolean
}

/** The marks of each day from `from` to `to`: up to three dots, the last red for an overdue Task. */
export function dayMarks(
  days: ReadonlyMap<string, readonly OnDay[]>,
  today: string,
): Map<string, DayMark> {
  const marks = new Map<string, DayMark>()
  for (const [day, list] of days) {
    if (list.length === 0) continue
    const late =
      day < today &&
      list.some((p) => p.role === 'due' && p.item.status === 'active' && p.item.due_on === day)
    marks.set(day, { dots: Math.min(list.length, 3), late })
  }
  return marks
}

/** A month's weeks, Monday first, every day of each (CAL-005): five or six rows of seven. */
export function monthWeeks(month: string): string[][] {
  const first = `${month.slice(0, 7)}-01`
  const start = addDays(first, -weekdayOf(first))
  const weeks: string[][] = []
  for (let d = start; weeks.length === 0 || d.slice(0, 7) === month.slice(0, 7);) {
    const week = Array.from({ length: 7 }, (_, i) => addDays(d, i))
    weeks.push(week)
    d = addDays(d, 7)
  }
  return weeks
}

/** The first day of the month before or after a day's (CAL-002 3). */
export function otherMonth(day: string, by: -1 | 1): string {
  const [y, m] = day.split('-').map(Number) as [number, number]
  const n = y * 12 + (m - 1) + by
  return `${Math.floor(n / 12)}-${String((n % 12) + 1).padStart(2, '0')}-01`
}

/** The days the agenda lists from `day` (CAL-003 3): it and the 13 after, those with something on, `day` always. */
export function agendaDays(
  days: ReadonlyMap<string, readonly OnDay[]>,
  day: string,
  length = 14,
): string[] {
  return Array.from({ length }, (_, i) => addDays(day, i)).filter(
    (d) => d === day || (days.get(d)?.length ?? 0) > 0,
  )
}

/**
 * A Task's line on a day of Calendar (CAL-004 2), as on `now`: "Task start"
 * with its time and when it is due; "Task due", red once overdue. In
 * Overdue, with no day, "Due on Tue 8 Dec" in red (Joe, 12 December).
 */
export function calendarTaskWhen(task: Item, role: TaskRole | undefined, now: Date): TaskWhen[] {
  const today = isoDayOf(now)
  const late = task.status === 'active' && task.due_on !== null && task.due_on < today
  const time = task.do_at?.slice(0, 5)
  if (!role)
    return task.due_on ? [{ text: `Due on ${shortDate(fromIsoDay(task.due_on))}`, red: late }] : []
  if (role === 'start')
    return [
      { text: 'Task start', label: 'start' },
      ...(time ? [{ text: time }] : []),
      ...(task.due_on ? [{ text: dueWhen(task.due_on, now), red: late }] : []),
    ]
  return [
    { text: 'Task due', label: 'due', red: late },
    ...(time && task.do_on === task.due_on ? [{ text: time }] : []),
  ]
}
