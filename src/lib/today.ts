import { addDays } from '@lifeos/recurrence'
import type { Item } from '@/data'
import { fromIsoDay, isoDayOf } from './dates'
import {
  dayOrder,
  isPast,
  partOf,
  partOn,
  planDays,
  type AlertTime,
  type DayPart,
  type Placed,
} from './plan'
import { eventTimes } from './events'
import { currentOccurrences } from './series'
import { byTime } from './tasks'

export { partOf, type DayPart }

export const DAY_PARTS: readonly { key: DayPart; label: string; until: string }[] = [
  { key: 'anytime', label: 'Anytime', until: '' },
  { key: 'morning', label: 'Morning', until: '12:00' },
  { key: 'afternoon', label: 'Afternoon', until: '17:00' },
  { key: 'evening', label: 'Evening', until: '24:00' },
]

/** An Item on Today: where Week has it today, its part of the day, and whether it has gone by. */
export interface OnToday {
  placed: Placed
  part: DayPart
  past: boolean
}

export interface TodayList {
  /** Open Tasks due before today, oldest due first (TDY-001 2). */
  overdue: Item[]
  /** The day's parts that have something, in order (TDY-002 1). */
  parts: { key: DayPart; label: string; items: OnToday[] }[]
  /** Everything on the page, done and past too: the drawer's count (TDY-005). */
  count: number
}

/**
 * Home's day (views/home.md): my overdue Tasks, then everything Week has
 * on the day, of every Type, in four parts. A Task to do on an earlier day
 * and not done stays, as on Plan's Tasks (TSK-004), on today and the days
 * after it, and one ticked on the day stays struck through (TDY-003 1).
 * Each is as it will be on the day: on a later day, a Task due before it
 * and still open is overdue (TDY-007). Thoughts are never on it.
 */
export function todayList(
  items: readonly Item[],
  day: string,
  timezone: string,
  alertsOf: (item: Item) => AlertTime[],
  now: Date = new Date(),
  today: string = day,
): TodayList {
  const tasks = currentOccurrences(
    items.filter((i) => i.type === 'task' && i.archived_at === null),
    day < today ? today : day,
  )
  // A later day takes every Task due before it as done by then (TDY-007 3).
  const overdue = tasks
    .filter((t) => day <= today && t.status === 'active' && t.due_on !== null && t.due_on < day)
    .sort((a, b) => a.due_on!.localeCompare(b.due_on!) || byTime(a, b))
  const late = new Set(overdue.map((t) => t.id))

  // A repeating Task: its next open occurrence only (TSK-008); a later day
  // has its own, as on Week.
  const shown = new Set(tasks.map((t) => t.id))
  const placed = (planDays(items, day, day, timezone, [], alertsOf).get(day) ?? []).filter(
    (p) => !late.has(p.item.id) && (p.item.type !== 'task' || day > today || shown.has(p.item.id)),
  )
  // Left from an earlier day: still to do today, or done that day.
  for (const t of tasks) {
    if (late.has(t.id) || t.do_on === null || t.do_on >= day) continue
    const doneThen = t.status === 'done' && isoDayOf(new Date(t.updated_at)) === day
    if (!(t.status === 'active' && day === today) && !doneThen) continue
    placed.push({ item: t, first: day, last: day, time: t.do_at?.slice(0, 5) ?? '' })
  }
  placed.sort(dayOrder(day))

  const parts = DAY_PARTS.map((d) => ({ key: d.key, label: d.label, items: [] as OnToday[] }))
  for (const p of placed) {
    const part = partOn(p, day)
    // A Meal is never past: eaten, it is ticked (TDY-003 2).
    parts
      .find((g) => g.key === part)!
      .items.push({ placed: p, part, past: p.item.type !== 'meal' && isPast(p.item, now, p) })
  }
  return {
    overdue,
    parts: parts.filter((g) => g.items.length > 0),
    count: overdue.length + placed.length,
  }
}

/** What comes next on today: an Event going on or still to start, or a Reminder's next Alert. */
export interface UpNextLead {
  on: OnToday
  /** When it starts, or the Reminder's next Alert goes off (ms). */
  at: number
  /** Its time on the clock: an Event's start, the Reminder's next Alert. */
  time: string
  /** An Event going on now. */
  now: boolean
}

/** Home's sections (TDY-002): what goes in each, in its order. */
export interface TodayCards {
  /** Schedule: Events, Reminders and any later Type, in the day's order. */
  schedule: OnToday[]
  /** On today, the one in Schedule that comes next. */
  next: UpNextLead | null
  /** Overdue first, then the day's; how many are left to do. */
  tasks: { overdue: Item[]; day: OnToday[]; left: number }
  /** The day's Meals, then its Shopping lists. */
  meals: { meals: OnToday[]; lists: OnToday[] }
  workouts: OnToday[]
  /** The day's clothes, as one (WRD-026 1). */
  outfit: OnToday | null
}

/**
 * The day's list in Home's sections (TDY-002): each Item in the section of
 * its kind, keeping the day's order. On today (`lead`), what comes next is
 * an Event going on, else the soonest Event or Reminder still to come.
 */
export function todayCards(
  list: TodayList,
  timezone: string,
  now: Date = new Date(),
  lead = true,
): TodayCards {
  const cards: TodayCards = {
    schedule: [],
    next: null,
    tasks: { overdue: list.overdue, day: [], left: 0 },
    meals: { meals: [], lists: [] },
    workouts: [],
    outfit: null,
  }
  for (const on of list.parts.flatMap((p) => p.items)) {
    const { item } = on.placed
    if (on.placed.group) cards.outfit = on
    else if (item.type === 'task') cards.tasks.day.push(on)
    else if (item.type === 'meal') cards.meals.meals.push(on)
    else if (item.type === 'shopping_list') cards.meals.lists.push(on)
    else if (item.type === 'workout') cards.workouts.push(on)
    else cards.schedule.push(on)
  }
  cards.tasks.left = [...cards.tasks.overdue, ...cards.tasks.day.map((o) => o.placed.item)].filter(
    (t) => t.status === 'active',
  ).length
  if (!lead) return cards

  const t = now.getTime()
  let best: UpNextLead | null = null
  for (const on of cards.schedule) {
    const { item, alerts } = on.placed
    let found: UpNextLead | null = null
    if (alerts) {
      const a = alerts.find((x) => x.at > t)
      if (a) found = { on, at: a.at, time: a.time, now: false }
    } else if (item.starts_at && on.part !== 'anytime') {
      // An Event starting today at a time (not all day, not from an earlier day).
      const start = Date.parse(item.starts_at)
      const end = item.ends_at ? Date.parse(item.ends_at) : start
      if (start > t || end > t)
        found = { on, at: start, time: eventTimes(item, timezone)!.startTime, now: start <= t }
    }
    // Going on now leads; else the soonest to come.
    if (
      found &&
      (!best || (found.now && !best.now) || (found.now === best.now && found.at < best.at))
    )
      best = found
  }
  cards.next = best
  return cards
}

/** How long until what comes next: "Now", "In 25 min", "In 2 h", "In 2 h 10 min". */
export function untilText(lead: Pick<UpNextLead, 'at' | 'now'>, now: Date = new Date()): string {
  const minutes = Math.ceil((lead.at - now.getTime()) / 60_000)
  if (lead.now || minutes <= 0) return 'Now'
  if (minutes < 60) return `In ${minutes} min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m ? `In ${h} h ${m} min` : `In ${h} h`
}

const longWeekday = new Intl.DateTimeFormat('en-GB', { weekday: 'long' })

/** Home's title: Today, Tomorrow or Yesterday, else the day of the week (TDY-007 1). */
export function homeTitle(day: string, today: string): string {
  if (day === today) return 'Today'
  if (day === addDays(today, 1)) return 'Tomorrow'
  if (day === addDays(today, -1)) return 'Yesterday'
  return longWeekday.format(fromIsoDay(day))
}
