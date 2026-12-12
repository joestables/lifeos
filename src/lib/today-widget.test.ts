import { describe, expect, it } from 'vitest'
import type { Item } from '@/data'
import type { AlertTime } from './plan'
import { widgetDays, type WidgetRow } from './today-widget'

const TZ = 'Europe/London'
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
const event = (id: string, starts_at: string, ends_at: string, fields: Partial<Item> = {}) =>
  item(id, { type: 'event', starts_at, ends_at, all_day: false, ...fields })

describe('the Today widget (WID-002, TDY-006)', () => {
  const items = [
    item('Pay rent', { do_on: '2026-11-06', do_at: '09:00:00' }),
    event('Dentist', '2026-11-06T14:00:00Z', '2026-11-06T15:00:00Z'),
    item('Renew insurance', {
      do_on: '2026-11-06',
      status: 'done',
      updated_at: '2026-11-06T08:00:00Z',
    }),
    item('Dinner', { type: 'meal', do_on: '2026-11-06', slot: 'dinner' }),
    item('Lunch', { type: 'meal', do_on: '2026-11-06', slot: 'lunch' }),
    item('Tomorrow', { do_on: '2026-11-07' }),
    item('Tax return', { due_on: '2026-11-03' }),
    item('Call mum', { type: 'reminder', do_on: '2026-11-06' }),
    item('Thought', { type: 'thought', do_on: '2026-11-06' }),
  ]
  const alertsOf = (i: Item): AlertTime[] =>
    i.id === 'Call mum'
      ? ['08:00', '20:00'].map((time) => ({
          day: '2026-11-06',
          time,
          alarm: false,
          at: Date.parse(`2026-11-06T${time}:00Z`),
        }))
      : []
  const NOW = new Date('2026-11-06T10:00:00Z')

  it("1: today's cards in Today's order, overdue first, with their times", () => {
    const [today, tomorrow] = widgetDays(items, '2026-11-06', TZ, alertsOf, NOW)
    expect(today!.day).toBe('2026-11-06')
    expect(today!.cards.map((c) => [c.title, c.time, c.done])).toEqual([
      ['Tax return', 'Overdue', false],
      ['Renew insurance', null, true],
      ['Call mum', '08:00', false],
      ['Pay rent', '09:00', false],
      ['Lunch', 'Lunch', false],
      ['Dentist', '14:00', false],
      ['Dinner', 'Dinner', false],
    ])
    expect(today!.cards.find((c) => c.title === 'Dentist')).toMatchObject({
      type: 'event',
      colour: 'blue',
      ends: '2026-11-06T15:00:00Z',
    })
    // Tomorrow's, for midnight: what is left to do from today too.
    expect(tomorrow!.cards.map((c) => c.title)).toEqual(['Tax return', 'Tomorrow', 'Pay rent'])
  })

  it('1: a Reminder fades after its last Alert that day; a Meal never does', () => {
    const [today] = widgetDays(items, '2026-11-06', TZ, alertsOf, NOW)
    const ends = (title: string) => today!.cards.find((c) => c.title === title)!.ends
    expect(ends('Call mum')).toBe('2026-11-06T20:00:00.000Z')
    expect(ends('Lunch')).toBeNull()
    expect(ends('Dinner')).toBeNull()
  })

  it("WRD-026 1: a day's clothes are one card, named as Today names them", () => {
    const worn = (id: string) => item(id, { type: 'outfit_worn', do_on: '2026-11-06' })
    const [today] = widgetDays([worn('a'), worn('b')], '2026-11-06', TZ, () => [], NOW, {
      clothesOf: (d) => (d === '2026-11-06' ? { title: 'Navy work', garments: [] } : undefined),
    })
    expect(today!.cards).toEqual([
      {
        id: 'a',
        type: 'outfit_worn',
        colour: 'orange',
        title: 'Navy work',
        time: null,
        done: false,
        ends: null,
      },
    ])
  })

  const detail = (r: WidgetRow) =>
    r.detail
      .map((b) => (b.red ? `!${b.text}` : b.icon ? `${b.icon} ${b.text}` : b.text))
      .join(' · ')

  it("WID-002 2, 3: today's Home in its sections, each row with Home's detail line", () => {
    const [today] = widgetDays(
      [
        ...items,
        event('Smile', '2026-11-06T13:30:00Z', '2026-11-06T14:00:00Z', { place: 'Smile Clinic' }),
        item('Push', { type: 'workout', do_on: '2026-11-06' }),
      ],
      '2026-11-06',
      TZ,
      alertsOf,
      NOW,
      {
        mealOf: (i) =>
          i.id === 'Dinner' ? { title: 'Chilli', minutes: 45, photo: 'r/chilli.webp' } : undefined,
        workoutOf: () => ['5 exercises', '15 sets'],
      },
    )
    const shown = today!.sections.map((s) => [s.key, s.rows.map((r) => `${r.title}: ${detail(r)}`)])
    expect(shown).toEqual([
      [
        'schedule',
        [
          'Call mum: bell 08:00 · bell 20:00',
          'Smile: 13:30–14:00 · Smile Clinic',
          'Dentist: 14:00–15:00',
        ],
      ],
      ['tasks', ['Tax return: !Due Tue 3 Nov', 'Renew insurance: ', 'Pay rent: 09:00']],
      ['meals', ['Lunch: Lunch', 'Chilli: Dinner · 45 min']],
      ['workout', ['Push: 5 exercises · 15 sets']],
    ])
    const row = (title: string) =>
      today!.sections.flatMap((s) => s.rows).find((r) => r.title === title)!
    expect(row('Tax return')).toMatchObject({ lead: 'ring', late: true, done: false })
    expect(row('Renew insurance')).toMatchObject({ lead: 'ring', done: true })
    expect(row('Chilli')).toMatchObject({
      lead: 'photo',
      photo: 'r/chilli.webp',
      open: '/item/Dinner',
    })
    expect(row('Dentist')).toMatchObject({
      lead: 'tile',
      starts: '2026-11-06T14:00:00Z',
      ends: '2026-11-06T15:00:00Z',
      alerts: [],
    })
    expect(row('Call mum')).toMatchObject({
      starts: null,
      ends: '2026-11-06T20:00:00.000Z',
      alerts: ['2026-11-06T08:00:00.000Z', '2026-11-06T20:00:00.000Z'],
    })
  })

  it("WID-002 3: the day's clothes, each garment with its colour and brand", () => {
    const [today] = widgetDays(
      [item('w', { type: 'outfit_worn', do_on: '2026-11-06' })],
      '2026-11-06',
      TZ,
      () => [],
      NOW,
      {
        clothesOf: () => ({
          title: 'Outfit · 2 garments',
          garments: [
            {
              id: 'g1',
              category: 'Shirt',
              colour: { name: 'Navy', hex: '#1f2a44' },
              brand: 'Uniqlo',
              photo: 'g/1.webp',
            },
            { id: 'g2', category: 'Jeans', colour: { name: 'Blue', hex: '#3355aa' }, brand: '' },
          ],
        }),
      },
    )
    expect(today!.sections).toEqual([
      {
        key: 'outfit',
        aside: '2 garments',
        rows: [
          expect.objectContaining({
            id: 'g1',
            type: 'garment',
            colour: 'orange',
            title: 'Shirt',
            lead: 'photo',
            photo: 'g/1.webp',
            detail: [{ text: 'Navy', swatch: '#1f2a44' }, { text: 'Uniqlo' }],
            open: '/wardrobe?tab=week&day=2026-11-06',
          }),
          expect.objectContaining({
            id: 'g2',
            photo: null,
            detail: [{ text: 'Blue', swatch: '#3355aa' }],
          }),
        ],
      },
    ])
  })

  it("WID-002 11: tomorrow's is said as it will be then, for midnight", () => {
    const [, tomorrow] = widgetDays(items, '2026-11-06', TZ, alertsOf, NOW)
    const tasks = tomorrow!.sections.find((s) => s.key === 'tasks')!
    expect(tasks.rows.map((r) => `${r.title}: ${detail(r)}`)).toEqual([
      'Tax return: !Due Tue 3 Nov',
      'Tomorrow: ',
      'Pay rent: Since yesterday · 09:00',
    ])
  })
})
