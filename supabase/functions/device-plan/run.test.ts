import { describe, expect, it } from 'vitest'
import { plan, type Rpc, type Sign } from './run.ts'

describe("WID-002: the Today widget's days", () => {
  it('asks the database as the device, and hands over each day', async () => {
    const calls: [string, Record<string, unknown>][] = []
    const rpc: Rpc = async (fn, args) => {
      calls.push([fn, args])
      return [
        { day: '2026-11-06', cards: [{ id: 'i1', title: 'Pay rent' }], sections: [], place: null },
        { day: '2026-11-07', cards: null, sections: null, place: null },
      ]
    }
    expect(await plan(rpc, { device: 'd1', secret: 's' })).toEqual({
      days: [
        { day: '2026-11-06', cards: [{ id: 'i1', title: 'Pay rent' }], sections: [] },
        { day: '2026-11-07', cards: [], sections: [] },
      ],
      photos: {},
      place: null,
    })
    expect(calls).toEqual([['device_plan', { p_device: 'd1', p_secret: 's' }]])
  })

  it('without a device and its secret, nothing is asked', async () => {
    const rpc: Rpc = async () => {
      throw new Error('should not ask')
    }
    expect(await plan(rpc, { secret: 's' })).toBeNull()
  })

  it("WID-002 3: links to the rows' photos, the small copy first, and the place", async () => {
    const place = { latitude: 51.5, longitude: -0.1 }
    const rpc: Rpc = async () => [
      {
        day: '2026-11-06',
        cards: [],
        sections: [{ key: 'meals', rows: [{ photo: 'r/a.webp' }, { photo: 'r/b.webp' }] }],
        place,
      },
      {
        day: '2026-11-07',
        cards: [],
        sections: [{ key: 'outfit', rows: [{ photo: 'r/a.webp' }, { photo: null }] }],
        place,
      },
    ]
    const asked: string[][] = []
    const sign: Sign = async (paths) => {
      asked.push(paths)
      return Object.fromEntries(
        paths.map((p) => [p, p === 'r/b.small.webp' ? null : `https://x/${p}?token=t`]),
      )
    }
    const answer = await plan(rpc, { device: 'd1', secret: 's' }, sign)
    expect(answer!.photos).toEqual({
      'r/a.webp': 'https://x/r/a.small.webp?token=t',
      'r/b.webp': 'https://x/r/b.webp?token=t',
    })
    expect(asked).toEqual([['r/a.small.webp', 'r/b.small.webp'], ['r/b.webp']])
    expect(answer!.place).toEqual(place)
  })
})
