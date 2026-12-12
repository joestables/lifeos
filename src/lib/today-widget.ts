import { addDays, daysBetween } from '@lifeos/recurrence'
import type { Item } from '@/data'
import { isoDayOf } from './dates'
import { itemTitle, typeLook } from './item-types'
import { SLOT_LABEL, type SlotKey } from './meals'
import { cardLine, type AlertTime, type Placed } from './plan'
import { taskWhen } from './tasks'
import { todayCards, todayList, type OnToday, type TodayList } from './today'

/**
 * A card on the Today widget as versions before 0.2 keep it (TDY-006,
 * ADR-0064): what Today says, without its detail. Kept beside the
 * sections, so a phone not yet updated still draws its day.
 */
export interface WidgetCard {
  id: string
  type: string
  colour: string
  title: string
  /** "09:00", "All day", "Until 15:00", "Dinner", "Overdue"; null for an untimed Item. */
  time: string | null
  done: boolean
  /** When it has gone by, so the widget mutes it: an Event's end, a Reminder's last Alert that day; never for a Meal (TDY-003 2). */
  ends: string | null
}

/** A part of a row's detail line, joined with "·" as Home's (WID-002 3). */
export interface WidgetBit {
  text: string
  /** A Reminder's Alert: a bell, or an alarm clock for an Alarm. */
  icon?: 'bell' | 'alarm'
  /** Overdue: in red. */
  red?: boolean
  /** A garment's colour, a dot before its name. */
  swatch?: string
}

/** A row of the Today widget (WID-002 3): Home's row made small. */
export interface WidgetRow {
  /** Its Item; a garment's own. */
  id: string
  type: string
  colour: string
  title: string
  /** Its Type's tile, a Task's ring, or a photo (a Meal's, a garment's), else its Type's tile. */
  lead: 'tile' | 'ring' | 'photo'
  /** The photo's path in storage, whole; the phone draws its small copy. */
  photo: string | null
  detail: WidgetBit[]
  done: boolean
  /** An overdue Task: its ring red. */
  late: boolean
  /** When it has gone by, ticked: an Event's end, a Reminder's last Alert that day. */
  ends: string | null
  /** An Event starting that day at a time: when, so the phone can say it comes next. */
  starts: string | null
  /** A Reminder's Alerts that day, each a moment. */
  alerts: string[]
  /** The app's path a tap opens. */
  open: string
}

export type WidgetSectionKey = 'schedule' | 'tasks' | 'outfit' | 'meals' | 'workout'

/**
 * One of Home's sections (TDY-002), in Home's order. The phone counts
 * "1 of 3 done", "2 left" and "1 of 2 eaten" from its rows, as they change
 * with the time and a tick; the Outfit's says its name.
 */
export interface WidgetSection {
  key: WidgetSectionKey
  aside: string | null
  rows: WidgetRow[]
}

export interface WidgetDay {
  day: string
  cards: WidgetCard[]
  sections: WidgetSection[]
}

/** A garment of the day's clothes, as Home's Outfit lists it. */
export interface WidgetGarment {
  id: string
  category: string
  colour: { name: string; hex: string }
  brand: string
  photo?: string
}

/** What the rows say that the Items don't: the app's data, or the server's. */
export interface WidgetFacts {
  /** A day's clothes: what Home calls them ("Navy work", "Outfit · 3 garments") and their garments. */
  clothesOf?: (day: string) => { title: string; garments: WidgetGarment[] } | undefined
  /** A Meal's name (leftovers take their Meal's), minutes and photo (its own, else its Recipe's). */
  mealOf?: (item: Item) => { title: string; minutes: number; photo?: string } | undefined
  /** A Workout's line: its exercises and sets, as it stands. */
  workoutOf?: (item: Item) => string[]
}

const base = (item: Item) => ({
  id: item.id,
  type: item.type,
  colour: typeLook(item.type).colour,
  title: itemTitle(item),
})

const clothesName = (facts: WidgetFacts, day: string) => facts.clothesOf?.(day)?.title ?? 'Outfit'

/** An Item on Today as a card on the widget, for versions before 0.2 (TDY-006 1). */
export function widgetCard(
  on: OnToday,
  day: string,
  timezone: string,
  facts: WidgetFacts = {},
): WidgetCard {
  const { placed } = on
  const { item } = placed
  // The day's clothes, one card as on Today (WRD-026 1).
  if (placed.group)
    return { ...base(item), title: clothesName(facts, day), time: null, done: false, ends: null }
  return {
    ...base(item),
    // A Reminder at its first time that day.
    time: placed.alerts ? placed.alerts[0]!.time : (cardLine(placed, day, timezone).time ?? null),
    done: item.status === 'done',
    ends: placed.alerts
      ? // It fades once its last Alert of the day has gone off (RMD-003 2).
        new Date(placed.alerts.at(-1)!.at).toISOString()
      : // A Meal never fades on Today (TDY-003 2).
        item.type === 'meal'
        ? null
        : item.ends_at,
  }
}

const iso = (ms: number) => new Date(ms).toISOString()

/** The same time on another day, by the calendar, as clocks change. */
function onDay(now: Date, day: string): Date {
  const on = new Date(now)
  on.setDate(on.getDate() + daysBetween(isoDayOf(now), day))
  return on
}

/** A row's common parts. */
const row = (item: Item, lead: WidgetRow['lead'] = 'tile'): WidgetRow => ({
  ...base(item),
  lead,
  photo: null,
  detail: [],
  done: item.status === 'done',
  late: false,
  ends: null,
  starts: null,
  alerts: [],
  open: `/item/${item.id}`,
})

/** A row as Home's PlacedRow says it: its time and one detail, else its Type. */
function placedRow(placed: Placed, day: string, timezone: string, at: Date): WidgetRow {
  const { item } = placed
  const line = cardLine(placed, day, timezone, { long: true, now: at })
  const words = [line.time, line.detail].filter((w): w is string => Boolean(w))
  return {
    ...row(item),
    detail: (words.length > 0 ? words : [typeLook(item.type).label]).map((text) => ({ text })),
  }
}

/** Schedule's row: a Reminder's Alerts, or an Event's times and place. */
function scheduleRow(on: OnToday, day: string, timezone: string, at: Date): WidgetRow {
  const { placed } = on
  const { item, alerts } = placed
  if (alerts)
    return {
      ...row(item),
      detail: alerts.map((a: AlertTime) => ({ text: a.time, icon: a.alarm ? 'alarm' : 'bell' })),
      ends: iso(alerts.at(-1)!.at),
      alerts: alerts.map((a) => iso(a.at)),
    }
  return {
    ...placedRow(placed, day, timezone, at),
    ends: item.ends_at,
    // Not all day, nor from an earlier day: it can come next (TDY-002 2).
    starts: item.starts_at && on.part !== 'anytime' ? item.starts_at : null,
  }
}

const taskRow = (task: Item, at: Date): WidgetRow => {
  const detail = taskWhen(task, at)
  return { ...row(task, 'ring'), detail, late: detail.some((w) => w.red) }
}

/**
 * A day as Home has it, in its sections (WID-002 2, TDY-002): Schedule,
 * Tasks, Outfit, Meals and Workout, each left out when empty, each row
 * with Home's detail line, as on that day. The phone works out what
 * comes next and its count as it draws.
 */
export function widgetSections(
  list: TodayList,
  day: string,
  timezone: string,
  now: Date,
  facts: WidgetFacts = {},
): WidgetSection[] {
  const cards = todayCards(list, timezone, now, false)
  // Its words as on the day: tomorrow's are said as they will be then.
  const at = onDay(now, day)
  const sections: WidgetSection[] = []
  const add = (key: WidgetSectionKey, rows: WidgetRow[], aside: string | null = null) => {
    if (rows.length > 0 || key === 'outfit') sections.push({ key, aside, rows })
  }
  add(
    'schedule',
    cards.schedule.map((on) => scheduleRow(on, day, timezone, at)),
  )
  add('tasks', [
    ...cards.tasks.overdue.map((t) => taskRow(t, at)),
    ...cards.tasks.day.map((on) => taskRow(on.placed.item, at)),
  ])
  if (cards.outfit) {
    const clothes = facts.clothesOf?.(day)
    const title = clothes?.title ?? 'Outfit'
    add(
      'outfit',
      (clothes?.garments ?? []).map((g) => ({
        id: g.id,
        type: 'garment',
        colour: typeLook('garment').colour,
        title: g.category,
        lead: 'photo',
        photo: g.photo ?? null,
        detail: [
          { text: g.colour.name, swatch: g.colour.hex },
          ...(g.brand ? [{ text: g.brand }] : []),
        ],
        done: false,
        late: false,
        ends: null,
        starts: null,
        alerts: [],
        // A garment opens the day's clothes, in Wardrobe's Week.
        open: `/wardrobe?tab=week&day=${day}`,
      })),
      title === 'Outfit' ? null : title.replace(/^Outfit · /, ''),
    )
  }
  add('meals', [
    ...cards.meals.meals.map(({ placed: { item } }) => {
      const meal = facts.mealOf?.(item)
      return {
        ...row(item, 'photo'),
        title: meal?.title || itemTitle(item),
        photo: meal?.photo ?? null,
        detail: [
          item.slot ? SLOT_LABEL[item.slot as SlotKey] : 'Meal',
          ...(meal && meal.minutes > 0 ? [`${meal.minutes} min`] : []),
        ].map((text) => ({ text })),
      }
    }),
    ...cards.meals.lists.map(({ placed }) => placedRow(placed, day, timezone, at)),
  ])
  add(
    'workout',
    cards.workouts.map(({ placed: { item } }) => ({
      ...row(item),
      detail: (facts.workoutOf?.(item) ?? []).map((text) => ({ text })),
    })),
  )
  return sections
}

/**
 * Today's and tomorrow's Home for the widget (WID-002, TDY-006): each in
 * Home's sections, and as cards for versions before 0.2. Tomorrow's too,
 * so the widget turns at midnight with nothing to fetch.
 */
export function widgetDays(
  items: readonly Item[],
  today: string,
  timezone: string,
  alertsOf: (item: Item) => AlertTime[] = () => [],
  now: Date = new Date(),
  facts: WidgetFacts = {},
): WidgetDay[] {
  return [today, addDays(today, 1)].map((day) => {
    const list = todayList(items, day, timezone, alertsOf, now)
    return {
      day,
      cards: [
        ...list.overdue.map((t) => ({
          ...base(t),
          time: 'Overdue',
          done: false,
          ends: null,
        })),
        ...list.parts.flatMap((p) => p.items.map((on) => widgetCard(on, day, timezone, facts))),
      ],
      sections: widgetSections(list, day, timezone, now, facts),
    }
  })
}
