import { describe, expect, it } from 'vitest'
import type { Item } from '@/data'
import {
  agendaDays,
  calendarDays,
  calendarTaskWhen,
  dayMarks,
  monthWeeks,
  otherMonth,
  overdueTasks,
  taskDays,
  unscheduledTasks,
} from './calendar'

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

// Friday 11 December 2026, 12:40.
const NOW = new Date(2026, 11, 11, 12, 40)
const TZ = 'Europe/London'

describe('A Task on Calendar (CAL-004 2)', () => {
  it('starts on its do-on date and is due on its due date', () => {
    expect(
      taskDays(item('t', { do_on: '2026-12-12', do_at: '18:00:00', due_on: '2026-12-18' })),
    ).toEqual([
      { day: '2026-12-12', role: 'start', time: '18:00' },
      { day: '2026-12-18', role: 'due', time: '' },
    ])
  })
  it('is due once, with its time, when both are the same day', () => {
    expect(
      taskDays(item('t', { do_on: '2026-12-11', do_at: '09:00:00', due_on: '2026-12-11' })),
    ).toEqual([{ day: '2026-12-11', role: 'due', time: '09:00' }])
  })
  it('is on no day in Someday, cancelled or deleted', () => {
    for (const fields of [
      { status: 'idea' as const },
      { status: 'cancelled' as const },
      { archived_at: '2026-12-01T00:00:00Z' },
    ])
      expect(taskDays(item('t', { do_on: '2026-12-11', ...fields }))).toEqual([])
  })
  it('says "Task start", its time and when it is due; "Task due", red once late', () => {
    const t = item('t', { do_on: '2026-12-12', do_at: '18:00:00', due_on: '2026-12-18' })
    expect(calendarTaskWhen(t, 'start', NOW).map((w) => w.text)).toEqual([
      'Task start',
      '18:00',
      'Due Fri 18 Dec',
    ])
    const late = item('l', { due_on: '2026-12-08' })
    expect(calendarTaskWhen(late, 'due', NOW)).toEqual([
      { text: 'Task due', label: 'due', red: true },
    ])
    expect(calendarTaskWhen(late, undefined, NOW)).toEqual([
      { text: 'Due on Tue 8 Dec', red: true },
    ])
  })
})

describe('A day on Calendar (CAL-004)', () => {
  it('has Tasks, Events and Reminders only; an all-day Event, then untimed, then by time', () => {
    const items = [
      item('call', { do_on: '2026-12-11', do_at: '18:00:00' }),
      item('tax', { due_on: '2026-12-11' }),
      item('standup', {
        type: 'event',
        starts_at: '2026-12-11T09:30:00Z',
        ends_at: '2026-12-11T09:45:00Z',
        all_day: false,
      }),
      item('jumper', {
        type: 'event',
        starts_at: '2026-12-11T00:00:00Z',
        ends_at: '2026-12-12T00:00:00Z',
        all_day: true,
      }),
      item('meal', { type: 'meal', do_on: '2026-12-11', slot: 'dinner' }),
      item('note', { type: 'note' }),
    ]
    const days = calendarDays(items, '2026-12-11', '2026-12-11', TZ)
    expect(days.get('2026-12-11')!.map((p) => [p.item.id, p.role])).toEqual([
      ['jumper', undefined],
      ['tax', 'due'],
      ['standup', undefined],
      ['call', 'start'],
    ])
  })
})

describe('Overdue and Unscheduled (CAL-003, CAL-006)', () => {
  const items = [
    item('b', { due_on: '2026-12-09' }),
    item('a', { due_on: '2026-12-08' }),
    item('today', { due_on: '2026-12-11' }),
    item('done', { due_on: '2026-12-01', status: 'done' }),
    item('none', {}),
    item('someday', { status: 'idea' }),
    item('dated', { do_on: '2026-12-20' }),
  ]
  it('Overdue: open Tasks due before today, oldest first', () => {
    expect(overdueTasks(items, '2026-12-11').map((t) => t.id)).toEqual(['a', 'b'])
  })
  it('Unscheduled: open Tasks with no date, Someday too', () => {
    expect(unscheduledTasks(items).map((t) => t.id)).toEqual(['none', 'someday'])
  })
})

describe('The month (CAL-005, CAL-002)', () => {
  it('runs Monday to Sunday, from the week the 1st is in to the week the last day is in', () => {
    const weeks = monthWeeks('2026-12-11')
    expect(weeks).toHaveLength(5)
    expect(weeks[0]![0]).toBe('2026-11-30')
    expect(weeks.at(-1)!.at(-1)).toBe('2027-01-03')
  })
  it('marks up to three dots, the last red on a day an open Task was due', () => {
    const items = [
      item('late', { due_on: '2026-12-08' }),
      ...['a', 'b', 'c', 'd'].map((id) => item(id, { do_on: '2026-12-11' })),
      item('done', { due_on: '2026-12-09', status: 'done' }),
    ]
    const marks = dayMarks(calendarDays(items, '2026-12-07', '2026-12-13', TZ), '2026-12-11')
    expect(marks.get('2026-12-08')).toEqual({ dots: 1, late: true })
    expect(marks.get('2026-12-09')).toEqual({ dots: 1, late: false })
    expect(marks.get('2026-12-11')).toEqual({ dots: 3, late: false })
    expect(marks.has('2026-12-10')).toBe(false)
  })
  it('moves a month to its 1st, across a year', () => {
    expect(otherMonth('2026-12-11', 1)).toBe('2027-01-01')
    expect(otherMonth('2027-01-31', -1)).toBe('2026-12-01')
  })
})

describe('The agenda (CAL-003 3)', () => {
  it('lists the day chosen and the days after it with something on, two weeks of them', () => {
    const items = [
      item('a', { do_on: '2026-12-12' }),
      item('b', { do_on: '2026-12-24' }),
      item('c', { do_on: '2026-12-25' }),
    ]
    const days = calendarDays(items, '2026-12-11', '2026-12-31', TZ)
    expect(agendaDays(days, '2026-12-11')).toEqual(['2026-12-11', '2026-12-12', '2026-12-24'])
  })
})
