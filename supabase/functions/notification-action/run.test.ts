import { describe, expect, it } from 'vitest'
import { act, type Rpc } from './run.ts'

function database(found: object | undefined) {
  const calls: [string, Record<string, unknown>][] = []
  const rpc: Rpc = async (fn, args) => {
    calls.push([fn, args])
    if (fn === 'delivery_for_action' || fn === 'alert_for_action' || fn === 'item_for_tick')
      return found ? [found] : []
    return true
  }
  return { rpc, calls }
}

// 09:00 UTC on Saturday 10 October 2026.
const NOW = new Date('2026-10-10T09:00:00Z')
const PLAIN = { mode: null, rule: null, timezone: null }

describe('REM-005: Done and Snooze from a notification', () => {
  it('1: Done ticks the Task', async () => {
    const db = database(PLAIN)
    expect(await act(db.rpc, { delivery: 7, token: 't', action: 'done' }, NOW)).toBe(true)
    expect(db.calls[1]).toEqual([
      'act_on_delivery',
      { p_delivery: 7, p_token: 't', p_action: 'done', p_next: null, p_next_on: null },
    ])
  })

  it('TSK-009: Done on a Task repeated after completion makes its next', async () => {
    const db = database({
      mode: 'after_completion',
      rule: 'FREQ=MONTHLY;INTERVAL=3',
      timezone: 'Europe/London',
    })
    await act(db.rpc, { delivery: 7, token: 't', action: 'done' }, NOW)
    expect(db.calls[1]![1].p_next_on).toBe('2027-01-10')
  })

  it('2: Snooze', async () => {
    const db = database(PLAIN)
    expect(await act(db.rpc, { delivery: 7, token: 't', action: 'snooze' }, NOW)).toBe(true)
    expect(db.calls[1]![1].p_action).toBe('snooze')
  })

  it('does nothing without its delivery and token, or for anything else', async () => {
    expect(await act(database(undefined).rpc, { delivery: 7, token: 't', action: 'done' })).toBe(
      false,
    )
    const db = database(PLAIN)
    expect(await act(db.rpc, { delivery: 7, token: 't', action: 'delete' })).toBe(false)
    expect(await act(db.rpc, { delivery: '7', token: 't', action: 'done' })).toBe(false)
    expect(db.calls).toEqual([])
  })
})

describe('REM-010: Done and Snooze on an Alert the Android app set', () => {
  const press = { device: 'd1', secret: 's', alert: 'r1' }

  it("proved by the device's secret, acts on the Alert", async () => {
    const db = database(PLAIN)
    expect(await act(db.rpc, { ...press, action: 'snooze' }, NOW)).toBe(true)
    expect(db.calls).toEqual([
      ['alert_for_action', { p_device: 'd1', p_secret: 's', p_alert: 'r1' }],
      [
        'act_on_alert',
        {
          p_device: 'd1',
          p_secret: 's',
          p_alert: 'r1',
          p_action: 'snooze',
          p_next: null,
          p_next_on: null,
        },
      ],
    ])
  })

  it('TSK-009: Done makes the next of a Task repeated after completion', async () => {
    const db = database({
      mode: 'after_completion',
      rule: 'FREQ=MONTHLY;INTERVAL=3',
      timezone: 'Europe/London',
    })
    await act(db.rpc, { ...press, action: 'done' }, NOW)
    expect(db.calls[1]![1].p_next_on).toBe('2027-01-10')
  })

  it("does nothing when the device or Reminder isn't found", async () => {
    expect(await act(database(undefined).rpc, { ...press, action: 'done' }, NOW)).toBe(false)
    const db = database(PLAIN)
    expect(await act(db.rpc, { ...press, device: 7, action: 'done' }, NOW)).toBe(false)
    expect(db.calls).toEqual([])
  })
})

describe('WID-002 6: a Task ticked on the Today widget', () => {
  it("proved by the device's secret, ticks it done, or unticks it", async () => {
    const db = database(PLAIN)
    expect(await act(db.rpc, { device: 'd', secret: 's', item: 'i', done: true }, NOW)).toBe(true)
    expect(await act(db.rpc, { device: 'd', secret: 's', item: 'i', done: false }, NOW)).toBe(true)
    expect(db.calls).toEqual([
      ['item_for_tick', { p_device: 'd', p_secret: 's', p_item: 'i' }],
      [
        'tick_item',
        { p_device: 'd', p_secret: 's', p_item: 'i', p_done: true, p_next: null, p_next_on: null },
      ],
      ['item_for_tick', { p_device: 'd', p_secret: 's', p_item: 'i' }],
      [
        'tick_item',
        { p_device: 'd', p_secret: 's', p_item: 'i', p_done: false, p_next: null, p_next_on: null },
      ],
    ])
  })

  it('TSK-009: ticked done, a Task repeated after completion makes its next', async () => {
    const db = database({
      mode: 'after_completion',
      rule: 'FREQ=WEEKLY',
      timezone: 'Europe/London',
    })
    await act(db.rpc, { device: 'd', secret: 's', item: 'i', done: true }, NOW)
    expect(db.calls[1]![1].p_next_on).toBe('2026-10-17')
  })

  it("does nothing for a Task the device's person can't change, or without saying which way", async () => {
    const db = database(undefined)
    expect(await act(db.rpc, { device: 'd', secret: 's', item: 'i', done: true }, NOW)).toBe(false)
    expect(await act(db.rpc, { device: 'd', secret: 's', item: 'i' }, NOW)).toBe(false)
    expect(db.calls.map((c) => c[0])).toEqual(['item_for_tick'])
  })
})
