import { describe, expect, it } from 'vitest'
import type { Item } from '@/data'
import { recurringTasks } from './tasks'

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

// Monday 12 October 2026.
const MON = new Date(2026, 9, 12, 9, 0)

describe('Recurring', () => {
  it('TSK-008, TSK-009: each repeating Task once, on a schedule first, soonest first', () => {
    const occ = (id: string, series: string, on: string, fields: Partial<Item> = {}) =>
      item(id, { series_id: series, occurrence_on: on, do_on: on, ...fields })
    const series = new Map(
      (
        [
          ['bins', 'schedule', null],
          ['gym', 'schedule', null],
          ['kettle', 'after_completion', null],
          ['stopped', 'schedule', '2026-10-12'],
        ] as const
      ).map(([id, mode, ended_on]) => [
        id,
        {
          id,
          mode,
          rule: 'FREQ=WEEKLY',
          starts_on: '2026-10-01',
          timezone: 'Europe/London',
          ended_on,
        },
      ]),
    )
    const items = [
      occ('bins-1', 'bins', '2026-10-19'),
      occ('bins-2', 'bins', '2026-10-26'),
      occ('gym-1', 'gym', '2026-10-14'),
      occ('kettle-1', 'kettle', '2027-01-10'),
      occ('stopped-1', 'stopped', '2026-10-12'),
      item('plain', { do_on: '2026-10-13' }),
    ]
    expect(
      recurringTasks(items, series, MON).map((g) => [g.label, g.tasks.map((t) => t.task.id)]),
    ).toEqual([
      ['On a schedule', ['gym-1', 'bins-1']],
      ["After it's done", ['kettle-1']],
    ])
  })
})
