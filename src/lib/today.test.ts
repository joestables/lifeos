import { describe, expect, it } from 'vitest'
import type { Item } from '@/data'
import type { AlertTime } from './plan'
import { partOf, todayCards, todayList, untilText } from './today'

const TZ = 'Europe/London'
const TODAY = '2026-11-09'
// Monday 9 November, 14:20 in London.
const NOW = new Date('2026-11-09T14:20:00Z')
const item = (id: string, fields: Partial<Item>): Item => ({
  id,
  type: 'task',
  title: id,
  body: null,
  place: null,
  space_id: 's',
  owner_id: 'a',
  status: 'active',
  starts_at: null,
  ends_at: null,
  all_day: null,
  due_on: null,
  do_on: null,
  do_at: null,
  slot: null,
  series_id: null,
  occurrence_on: null,
  position: null,
  touched_at: null,
  created_at: '2026-10-01T09:00:00Z',
  updated_at: '2026-10-01T09:00:00Z',
  archived_at: null,
  ...fields,
})
const at = (day: string, time: string, alarm = false): AlertTime => ({
  day,
  time,
  alarm,
  at: Date.parse(`${day}T${time}:00Z`),
})

const ITEMS = [
  item('passport', { due_on: '2026-11-06', do_on: '2026-11-05' }),
  item('cleaning', { do_on: TODAY }),
  item('insurance', { do_on: TODAY, status: 'done', updated_at: '2026-11-09T10:00:00Z' }),
  item('carried', { do_on: '2026-11-07' }),
  item('carried-done', { do_on: '2026-11-07', status: 'done', updated_at: '2026-11-08T10:00:00Z' }),
  item('call', { do_on: TODAY, do_at: '18:00:00' }),
  item('oats', { type: 'meal', do_on: TODAY, slot: 'breakfast' }),
  item('curry', { type: 'meal', do_on: TODAY, slot: 'dinner' }),
  item('standup', {
    type: 'event',
    starts_at: '2026-11-09T09:30:00Z',
    ends_at: '2026-11-09T09:45:00Z',
    all_day: false,
  }),
  item('trip', {
    type: 'event',
    starts_at: '2026-11-08T10:00:00Z',
    ends_at: '2026-11-10T10:00:00Z',
    all_day: false,
  }),
  item('car', { type: 'reminder', do_on: TODAY }),
  item('idea', { type: 'thought' }),
]
const alertsOf = (i: Item) => (i.id === 'car' ? [at(TODAY, '15:00'), at(TODAY, '15:40', true)] : [])

describe('Today', () => {
  const list = todayList(ITEMS, TODAY, TZ, alertsOf, NOW)
  const parts = Object.fromEntries(
    list.parts.map((g) => [g.key, g.items.map((x) => x.placed.item.id)]),
  )

  it('TDY-001 2: overdue Tasks first, by due date', () => {
    expect(list.overdue.map((t) => t.id)).toEqual(['passport'])
  })

  it('TDY-002: the day in four parts, Meals by slot, a Reminder at its first Alert', () => {
    expect(parts).toEqual({
      anytime: ['carried', 'cleaning', 'insurance', 'trip'],
      morning: ['oats', 'standup'],
      afternoon: ['car'],
      evening: ['curry', 'call'],
    })
  })

  it('TDY-003: what has gone by fades; a done Task and a Meal never do', () => {
    const past = list.parts.flatMap((g) =>
      g.items.filter((x) => x.past).map((x) => x.placed.item.id),
    )
    expect(past).toEqual(['standup'])
  })

  it('TDY-005: counts everything on it, never a Thought', () => {
    expect(list.count).toBe(10)
  })

  it('TDY-001 5: nothing today, nothing shown', () => {
    expect(todayList([item('idea', { type: 'thought' })], TODAY, TZ, alertsOf, NOW)).toEqual({
      overdue: [],
      parts: [],
      count: 0,
    })
  })

  it('splits the day at 12:00 and 17:00', () => {
    expect(['', '00:00', '11:59', '12:00', '16:59', '17:00', '23:59'].map(partOf)).toEqual([
      'anytime',
      'morning',
      'morning',
      'afternoon',
      'afternoon',
      'evening',
      'evening',
    ])
  })
})

describe("Today's cards", () => {
  const ids = (xs: readonly { placed: { item: Item } }[]) => xs.map((x) => x.placed.item.id)
  const cards = todayCards(todayList(ITEMS, TODAY, TZ, alertsOf, NOW), TZ, NOW)

  it('TDY-002 1: each Item in the card of its kind, in the day’s order', () => {
    expect(cards.tasks.overdue.map((t) => t.id)).toEqual(['passport'])
    expect(ids(cards.tasks.day)).toEqual(['carried', 'cleaning', 'insurance', 'call'])
    expect(ids(cards.next.rest)).toEqual(['trip', 'standup'])
    expect(cards.workouts).toEqual([])
    expect(cards.outfit).toBeNull()
  })

  it('TDY-002 2: the next to come leads Up next, a Reminder at its next Alert', () => {
    expect(cards.next.lead?.on.placed.item.id).toBe('car')
    expect(cards.next.lead?.time).toBe('15:00')
    expect(untilText(cards.next.lead!, NOW)).toBe('In 40 min')
    // At 15:10 the Reminder's next Alert is 15:40.
    const later = new Date('2026-11-09T15:10:00Z')
    const lead = todayCards(todayList(ITEMS, TODAY, TZ, alertsOf, later), TZ, later).next.lead
    expect(lead?.time).toBe('15:40')
  })

  it('TDY-002 2: an Event going on leads, "Now"; one with nothing to come has no lead', () => {
    const during = new Date('2026-11-09T09:35:00Z')
    const lead = todayCards(todayList(ITEMS, TODAY, TZ, alertsOf, during), TZ, during).next.lead
    expect(lead?.on.placed.item.id).toBe('standup')
    expect(lead?.now).toBe(true)
    expect(untilText(lead!, during)).toBe('Now')
    const night = new Date('2026-11-09T22:00:00Z')
    const none = todayCards(todayList(ITEMS, TODAY, TZ, alertsOf, night), TZ, night).next
    expect(none.lead).toBeNull()
    expect(ids(none.rest)).toEqual(['trip', 'standup', 'car'])
  })

  it('TDY-002 4: Dinner leads Meals, else the day’s last; Shopping lists follow', () => {
    expect(cards.meals.lead?.placed.item.id).toBe('curry')
    expect(ids(cards.meals.rest)).toEqual(['oats'])
    const lunch = [
      item('oats', { type: 'meal', do_on: TODAY, slot: 'breakfast' }),
      item('soup', { type: 'meal', do_on: TODAY, slot: 'lunch' }),
      item('shop', { type: 'shopping_list', do_on: TODAY }),
    ]
    const meals = todayCards(todayList(lunch, TODAY, TZ, alertsOf, NOW), TZ, NOW).meals
    expect(meals.lead?.placed.item.id).toBe('soup')
    expect(ids(meals.rest)).toEqual(['oats', 'shop'])
  })

  it('TDY-002 5: counts the Tasks left to do', () => {
    expect(cards.tasks.left).toBe(4)
  })

  it('says how long until it', () => {
    const t = NOW.getTime()
    const until = (min: number) => untilText({ at: t + min * 60_000, now: false }, NOW)
    expect([1, 25, 60, 130, 0].map(until)).toEqual([
      'In 1 min',
      'In 25 min',
      'In 1 h',
      'In 2 h 10 min',
      'Now',
    ])
  })
})
