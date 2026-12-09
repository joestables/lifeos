import type { Item } from '@/data'
import { isoDayOf } from './dates'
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
 * Today (views/today.md): my overdue Tasks, then everything Week has today,
 * of every Type, in four parts. A Task to do on an earlier day and not done
 * stays, as on Plan's Tasks (TSK-004), and one ticked today stays struck
 * through (TDY-003 1). Thoughts are never on it (TDY-001 3).
 */
export function todayList(
  items: readonly Item[],
  today: string,
  timezone: string,
  alertsOf: (item: Item) => AlertTime[],
  now: Date = new Date(),
): TodayList {
  const tasks = currentOccurrences(
    items.filter((i) => i.type === 'task' && i.archived_at === null),
    today,
  )
  const overdue = tasks
    .filter((t) => t.status === 'active' && t.due_on !== null && t.due_on < today)
    .sort((a, b) => a.due_on!.localeCompare(b.due_on!) || byTime(a, b))
  const late = new Set(overdue.map((t) => t.id))

  // A repeating Task: its next open occurrence only (TSK-008).
  const shown = new Set(tasks.map((t) => t.id))
  const placed = (planDays(items, today, today, timezone, [], alertsOf).get(today) ?? []).filter(
    (p) => !late.has(p.item.id) && (p.item.type !== 'task' || shown.has(p.item.id)),
  )
  // Left from an earlier day: still to do, or done today.
  for (const t of tasks) {
    if (late.has(t.id) || t.do_on === null || t.do_on >= today) continue
    const doneToday = t.status === 'done' && isoDayOf(new Date(t.updated_at)) === today
    if (t.status !== 'active' && !doneToday) continue
    placed.push({ item: t, first: today, last: today, time: t.do_at?.slice(0, 5) ?? '' })
  }
  placed.sort(dayOrder(today))

  const parts = DAY_PARTS.map((d) => ({ key: d.key, label: d.label, items: [] as OnToday[] }))
  for (const p of placed) {
    const part = partOn(p, today)
    // A Meal is never past on Today: eaten, it is greyed and struck through (Joe, 15 November).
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

/** What leads Up next: an Event going on or still to start, or a Reminder's next Alert. */
export interface UpNextLead {
  on: OnToday
  /** When it starts, or the Reminder's next Alert goes off (ms). */
  at: number
  /** Its time on the clock: an Event's start, the Reminder's next Alert. */
  time: string
  /** An Event going on now. */
  now: boolean
}

/** Today's cards (TDY-002): what goes in each, in its order. */
export interface TodayCards {
  /** Events, Reminders and any later Type; one leads, the rest in the day's order. */
  next: { lead: UpNextLead | null; rest: OnToday[] }
  /** Overdue first, then the day's; how many are left to do. */
  tasks: { overdue: Item[]; day: OnToday[]; left: number }
  /** Dinner (or the day's last Meal) leads; the other Meals, then Shopping lists. */
  meals: { lead: OnToday | null; rest: OnToday[] }
  workouts: OnToday[]
  /** The day's clothes, as one (WRD-026 1). */
  outfit: OnToday | null
}

/**
 * Today's list in its cards (TDY-002, ADR-0070): each Item in the card of
 * its kind, keeping the day's order; Up next led by an Event going on, else
 * the soonest Event or Reminder still to come.
 */
export function todayCards(list: TodayList, timezone: string, now: Date = new Date()): TodayCards {
  const cards: TodayCards = {
    next: { lead: null, rest: [] },
    tasks: { overdue: list.overdue, day: [], left: 0 },
    meals: { lead: null, rest: [] },
    workouts: [],
    outfit: null,
  }
  const meals: OnToday[] = []
  const lists: OnToday[] = []
  const next: OnToday[] = []
  for (const on of list.parts.flatMap((p) => p.items)) {
    const { item } = on.placed
    if (on.placed.group) cards.outfit = on
    else if (item.type === 'task') cards.tasks.day.push(on)
    else if (item.type === 'meal') meals.push(on)
    else if (item.type === 'shopping_list') lists.push(on)
    else if (item.type === 'workout') cards.workouts.push(on)
    else next.push(on)
  }
  cards.tasks.left = [...cards.tasks.overdue, ...cards.tasks.day.map((o) => o.placed.item)].filter(
    (t) => t.status === 'active',
  ).length

  const lead = meals.find((m) => m.placed.item.slot === 'dinner') ?? meals.at(-1) ?? null
  cards.meals = { lead, rest: [...meals.filter((m) => m !== lead), ...lists] }

  const t = now.getTime()
  let best: UpNextLead | null = null
  for (const on of next) {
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
  cards.next = { lead: best, rest: next.filter((o) => o !== best?.on) }
  return cards
}

/** How long until what leads Up next: "Now", "In 25 min", "In 2 h", "In 2 h 10 min". */
export function untilText(lead: Pick<UpNextLead, 'at' | 'now'>, now: Date = new Date()): string {
  const minutes = Math.ceil((lead.at - now.getTime()) / 60_000)
  if (lead.now || minutes <= 0) return 'Now'
  if (minutes < 60) return `In ${minutes} min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m ? `In ${h} h ${m} min` : `In ${h} h`
}
