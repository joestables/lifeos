import { describe, expect, it, vi } from 'vitest'
import type { ChatCard, ChatMessage } from '../../../packages/chat/src/index.ts'
import { chat, confirm, type ChatDeps, type RoutineRow } from './chat.ts'
import { afterFailing, needs, runDue, runOne, type Due } from './routines.ts'
import type { GeminiPart } from './run.ts'

const PERSONAL = '10000000-0000-4000-8000-000000000001'
const HOME = '10000000-0000-4000-8000-000000000002'
const MSG = '20000000-0000-4000-8000-00000000000a'
const ROUTINE = '40000000-0000-4000-8000-000000000001'
const id = (n: number) => `3000000${n}-0000-4000-8000-000000000000`
const NOW = new Date('2026-12-24T07:00:30Z')

const call = (name: string, args: Record<string, unknown>): GeminiPart => ({
  functionCall: { name, args, id: name },
})
const event = (n: number, title: string, starts: string, more = {}) => ({
  id: id(n),
  type: 'event',
  title,
  body: null,
  place: null,
  space_id: PERSONAL,
  status: 'active',
  starts_at: starts,
  ends_at: new Date(Date.parse(starts) + 7_200_000).toISOString(),
  all_day: false,
  do_on: null,
  do_at: null,
  due_on: null,
  slot: null,
  series_id: null,
  occurrence_on: null,
  archived_at: null,
  ...more,
})
const match = (n: number, date: string, name: string, status = 'SCHEDULED') => ({
  id: `m${n}`,
  date,
  name,
  timeValid: true,
  league: { name: 'Premier League' },
  competitions: [{ status: { type: { name: `STATUS_${status}` } } }],
})
const due = (more: Partial<Due> = {}): Due => ({
  id: ROUTINE,
  person_id: 'p',
  email: 'ann@example.com',
  name: 'Arsenal fixtures',
  words: 'Keep them right',
  kind: 'fixtures',
  config: { team: 'Arsenal', sport: 'football' },
  allow: [],
  rule: 'FREQ=DAILY',
  at_time: '07:00',
  timezone: 'Europe/London',
  state: {},
  failures: 1,
  first: false,
  ...more,
})

/** The database, Gemini, ESPN and the BBC, stood in. */
function stand({
  matches = [] as ReturnType<typeof match>[] | null,
  bbc = '',
  items = [] as ReturnType<typeof event>[],
  rounds = [] as GeminiPart[][],
  routines = [] as Partial<RoutineRow>[],
} = {}) {
  const wrote: { fn: string; args: Record<string, unknown> }[] = []
  const said: ChatMessage[] = []
  const finished: Record<string, unknown>[] = []
  const asked: string[] = []
  const deps: ChatDeps = {
    person: 'p',
    now: NOW,
    gemini: { key: 'k', models: ['lite'] },
    searchKey: 's',
    take: vi.fn(() => Promise.resolve(1)),
    vocabulary: () => Promise.resolve({ pantry: [], lists: {} as never }),
    finishRoutine: async (args) => void finished.push(args),
    fetch: (async (url: string, init?: RequestInit) => {
      if (url.includes('generativelanguage')) {
        asked.push(String(init!.body))
        const parts = rounds.shift() ?? [call('reply', { words: 'NOTHING' })]
        return Response.json({ candidates: [{ content: { parts } }] })
      }
      if (url.includes('/search/'))
        return Response.json({
          results: [
            {
              contents: matches && [
                {
                  displayName: 'Arsenal',
                  subtitle: 'Premier League',
                  uid: 's:600~t:359',
                  sport: 'soccer',
                  defaultLeagueSlug: 'eng.1',
                  link: { web: 'https://www.espn.co.uk/football/club/_/id/359/arsenal' },
                },
              ],
            },
          ],
        })
      if (url.includes('site.api.espn')) return Response.json({ events: matches })
      if (url.includes('bbc') && bbc) return new Response(bbc)
      return new Response('', { status: 404 })
    }) as ChatDeps['fetch'],
    read: async (query) => {
      const [table, q = ''] = query.split('?')
      const p = new URLSearchParams(q)
      if (table === 'people') return [{ timezone: 'Europe/London', default_alert_time: '09:00' }]
      if (table === 'spaces')
        return [
          { id: PERSONAL, name: 'Personal', kind: 'personal' },
          { id: HOME, name: 'Home', kind: 'household' },
        ]
      if (table === 'routines') return routines as never
      if (table === 'chat_messages') {
        const one = p.get('id')?.slice(3)
        return (one ? said.filter((m) => m.id === one) : [...said].reverse()) as never
      }
      if (table === 'items') {
        const ids = p.get('id')
        const from = p.get('starts_at')?.slice(4)
        return items.filter(
          (i) =>
            !i.archived_at &&
            (!ids || ids.includes(i.id)) &&
            (!from || Date.parse(i.starts_at) >= Date.parse(from)),
        ) as never
      }
      return []
    },
    rpc: async (fn, args) => {
      if (fn === 'say_in_chat') said.push(...(args.p_messages as ChatMessage[]))
      else if (fn === 'set_chat_cards')
        said.find((m) => m.id === args.p_id)!.cards = args.p_cards as ChatCard[]
      else wrote.push({ fn, args })
      return null
    },
  }
  return { deps, wrote, said, finished, asked }
}
const card = <K extends ChatCard['kind']>(m: ChatMessage, kind: K) =>
  m.cards.find((c) => c.kind === kind) as Extract<ChatCard, { kind: K }>
const PALACE = 'Arsenal at Crystal Palace'

describe('ROU-003: fixtures kept right, without the AI', () => {
  it('a match moved for television moves the same Event, and says from what to what', async () => {
    const s = stand({
      matches: [match(1, '2026-12-27T19:00Z', PALACE)],
      items: [event(1, 'Crystal Palace v Arsenal', '2026-12-26T15:00:00.000Z')],
    })
    await runDue(s.deps, due())
    expect(s.wrote).toHaveLength(1)
    expect(JSON.stringify(s.wrote[0])).toContain('2026-12-27T19:00:00.000Z')
    expect(JSON.stringify(s.wrote[0])).toContain(id(1))
    expect(s.said[0]!.text).toMatch(/moved from Sat 26 Dec.*15:00.* to Sun 27 Dec.*19:00/)
    expect(card(s.said[0]!, 'made').items[0]!.undo).toMatchObject([
      { do: 'update', patch: { starts_at: '2026-12-26T15:00:00.000Z' } },
    ])
    expect(s.finished[0]).toMatchObject({
      p_ok: true,
      p_next: '2026-12-25T07:00:00.000Z',
      p_tell: { title: 'Arsenal fixtures' },
    })
    expect(s.asked).toEqual([])
  })

  it('ROU-004 2: nothing changed: nothing is said or sent', async () => {
    const s = stand({
      matches: [match(1, '2026-12-27T19:00Z', PALACE)],
      items: [event(1, 'Crystal Palace v Arsenal', '2026-12-27T19:00:00.000Z')],
    })
    await runDue(s.deps, due())
    expect([s.wrote, s.said]).toEqual([[], []])
    expect(s.finished[0]).toMatchObject({ p_ok: true, p_said: 'No changes.' })
    expect(s.finished[0]).not.toHaveProperty('p_tell')
  })

  it('ROU-002 4: one I moved, or deleted, is left alone', async () => {
    const state = {
      seen: {
        m1: { item: id(1), starts: '2026-12-27T19:00:00.000Z' },
        m2: { item: id(2), starts: '2026-12-30T19:30:00.000Z' },
      },
    }
    const s = stand({
      matches: [
        match(1, '2026-12-28T19:00Z', PALACE),
        match(2, '2026-12-31T19:30Z', 'Arsenal at Fulham'),
      ],
      items: [
        event(1, 'Crystal Palace v Arsenal', '2026-12-27T12:00:00.000Z'),
        event(2, 'Fulham v Arsenal', '2026-12-30T19:30:00.000Z', { archived_at: 'x' }),
      ],
    })
    await runDue(s.deps, due({ state }))
    expect([s.wrote, s.said]).toEqual([[], []])
    expect(s.finished[0]!.p_state).toMatchObject({
      seen: { m1: { mine: true }, m2: { mine: true } },
    })
  })

  it('a match put off, its old day gone by, still moves when its new day is known', async () => {
    const s = stand({
      matches: [match(1, '2027-02-10T19:45Z', PALACE)],
      items: [event(1, 'Crystal Palace v Arsenal', '2026-12-12T15:00:00.000Z')],
    })
    await runDue(
      s.deps,
      due({ state: { seen: { m1: { item: id(1), starts: '2026-12-12T15:00:00.000Z' } } } }),
    )
    expect(JSON.stringify(s.wrote)).toContain('2027-02-10T19:45:00.000Z')
  })

  it('a cup tie between the same two is new, and never takes the league match for its own', async () => {
    const s = stand({
      matches: [match(1, '2027-01-08T19:45Z', PALACE), match(2, '2027-02-20T15:00Z', PALACE)],
      items: [event(1, 'Crystal Palace v Arsenal', '2027-02-20T15:00:00.000Z')],
    })
    await runDue(s.deps, due())
    expect(s.wrote).toEqual([])
    expect(s.said[0]!.text).toMatch(/New match: Crystal Palace v Arsenal.*Add it\?/)
    expect(card(s.said[0]!, 'confirm').choices).toHaveLength(1)
    // Told once.
    const again = stand({ matches: [match(1, '2027-01-08T19:45Z', PALACE)] })
    await runDue(again.deps, due({ state: s.finished[0]!.p_state as never }))
    expect(again.said).toEqual([])
  })

  it('new matches are added by themselves only when I asked for that', async () => {
    const s = stand({ matches: [match(1, '2026-12-27T19:00Z', PALACE)] })
    await runDue(s.deps, due({ config: { team: 'Arsenal', sport: 'football', add: true } }))
    expect(s.wrote[0]!.fn).toBe('create_item')
    expect(s.said[0]!.text).toContain('Added 1 match')
  })

  it('postponed with no new day: told once, the Event stays', async () => {
    const make = () =>
      stand({
        matches: [match(1, '2026-12-27T19:00Z', PALACE, 'POSTPONED')],
        items: [event(1, 'Crystal Palace v Arsenal', '2026-12-27T19:00:00.000Z')],
      })
    const s = make()
    await runDue(s.deps, due())
    expect(s.wrote).toEqual([])
    expect(s.said[0]!.text).toContain('Crystal Palace v Arsenal is postponed')
    const again = make()
    await runDue(again.deps, due({ state: s.finished[0]!.p_state as never }))
    expect(again.said).toEqual([])
  })

  it('the BBC has another day: nothing moves', async () => {
    const s = stand({
      matches: [match(1, '2026-12-28T19:00Z', PALACE)],
      bbc: '<h2>Sunday 27th December</h2><h3>Premier League</h3><ul><li><span>Crystal Palace versus Arsenal kick off 19:00</span><time>19:00</time></li></ul>',
      items: [event(1, 'Crystal Palace v Arsenal', '2026-12-26T15:00:00.000Z')],
    })
    await runDue(s.deps, due())
    expect(s.wrote).toEqual([])
  })

  it('ROU-004 4: no list to read moves nothing; tried again in an hour, told the third time', async () => {
    const item = event(1, 'Crystal Palace v Arsenal', '2026-12-26T15:00:00.000Z')
    const s = stand({ matches: null, items: [item] })
    await runDue(s.deps, due({ failures: 1 }))
    await runDue(s.deps, due({ failures: 3 }))
    await runDue(s.deps, due({ failures: 4 }))
    expect([s.wrote, s.said]).toEqual([[], []])
    expect(s.finished.map((f) => [f.p_ok, f.p_next, !!f.p_tell])).toEqual([
      [false, '2026-12-24T08:00:30.000Z', false],
      [false, '2026-12-25T07:00:00.000Z', true],
      [false, '2026-12-25T07:00:00.000Z', false],
    ])
  })
})

describe('ROU-006 3: a run that couldn’t even begin', () => {
  it('is tried again as any other failure, never every hour for ever', () => {
    const next = (failures: number, now = NOW) => afterFailing(due({ failures }), now)
    expect(next(1)).toMatchObject({ p_ok: false, p_next: '2026-12-24T08:00:30.000Z' })
    expect(next(3)).toHaveProperty('p_tell')
    expect(next(4)).toMatchObject({ p_next: '2026-12-25T07:00:00.000Z' })
    expect(next(4)).not.toHaveProperty('p_tell')
    // Late at night, an hour on is another day: its usual time instead.
    expect(next(1, new Date('2026-12-24T23:30:00Z'))).toMatchObject({
      p_next: '2026-12-25T07:00:00.000Z',
    })
  })
})

describe('ROU-002: it does alone only what its card said', () => {
  const chatty = (allow: Due['allow']) =>
    due({ kind: 'chat', name: 'Post', words: 'Do it', config: {}, allow })
  const make = [
    call('make_items', { items: [{ type: 'task', title: 'Post cards', day: '2026-12-24' }] }),
  ]

  it('makes what it may, and none of my Chat messages are used', async () => {
    const s = stand({ rounds: [make] })
    await runDue(s.deps, chatty(['make']))
    expect(s.wrote.map((w) => w.fn)).toEqual(['create_item'])
    expect(s.deps.take).not.toHaveBeenCalled()
  })

  it('what it may not waits for my OK', async () => {
    const s = stand({ rounds: [make] })
    await runDue(s.deps, chatty([]))
    expect(s.wrote).toEqual([])
    expect(card(s.said[0]!, 'confirm')).toMatchObject({ state: 'waiting' })
    expect(s.finished[0]!.p_tell).toBeTruthy()
  })

  it('a Household’s Items always wait', async () => {
    const s = stand({
      rounds: [
        [
          call('make_items', {
            items: [{ type: 'task', title: 'Bins', household: 'Home', day: '2026-12-24' }],
          }),
        ],
      ],
    })
    await runDue(s.deps, chatty(['make', 'change', 'done', 'shop']))
    expect(s.wrote).toEqual([])
    expect(card(s.said[0]!, 'confirm').choices).toHaveLength(1)
  })

  it('nothing lets it delete', () => {
    expect(needs({ act: { op: 'delete', id: 'x', following: false } })).toBeNull()
    expect(needs({ act: { op: 'change', id: 'x', patch: { status: 'done' } } })).toBe('done')
    expect(needs({ act: { op: 'change', id: 'x', patch: { do_on: 'x' } } })).toBe('change')
  })

  it('never says it did what is only waiting', async () => {
    const s = stand({
      rounds: [
        [
          call('make_items', { items: [{ type: 'task', title: 'Post cards', day: '2026-12-24' }] }),
          call('reply', { words: 'I’ve added a task to post cards.' }),
        ],
      ],
    })
    await runDue(s.deps, chatty([]))
    expect(s.said[0]!.text).toBe('Post: 1 Task waiting for your OK.')
  })

  it('ROU-004 3: what it has to tell is said each time; NOTHING says nothing', async () => {
    const s = stand({ rounds: [[call('reply', { words: 'Three dinners: a, b, c.' })]] })
    await runDue(s.deps, chatty([]))
    expect(s.said[0]!.text).toBe('Post: Three dinners: a, b, c.')
    await runDue(s.deps, chatty([]))
    expect(s.said).toHaveLength(1)
  })
})

describe('ROU-001, ROU-005: in Chat', () => {
  const make = [
    call('make_routine', {
      name: 'Arsenal fixtures',
      does: 'Check the Arsenal fixtures',
      repeat: 'FREQ=DAILY',
      may: ['change'],
      fixtures: { team: 'Arsenal', sport: 'football' },
    }),
  ]
  const text = 'Create a routine to check the Arsenal fixtures daily and update my calendar'

  it('waits for my yes, then is kept and run once', async () => {
    const s = stand({ rounds: [make], matches: [match(1, '2026-12-27T19:00Z', PALACE)] })
    const a = await chat(s.deps, { id: MSG, text })
    if (!a.ok) throw new Error(a.reason)
    expect(s.wrote).toEqual([])
    const { routine } = card(a.message, 'routine')
    expect(routine).toMatchObject({ kind: 'fixtures', at_time: '07:00', rule: 'FREQ=DAILY' })
    expect(routine.config.add).toBe(false)
    const done = await confirm(s.deps, { message: a.message.id, ids: null })
    if (!done.ok) throw new Error(done.reason)
    expect(s.wrote.map((w) => w.fn)).toEqual(['save_routine'])
    expect(s.wrote[0]!.args.p_fields).toMatchObject({ next_at: '2026-12-25T07:00:00.000Z' })
    expect(card(done.message, 'routine').state).toBe('done')
    expect(s.said.at(-1)!.text).toContain('Arsenal fixtures: None of Arsenal’s 1 match')
    expect(s.finished).toHaveLength(1)
  })

  it.each([
    [text, false],
    ['Every day add any new Arsenal games to my calendar', true],
  ])('new matches are added alone only when my own words ask: “%s”', async (say, add) => {
    const eager = call('make_routine', {
      name: 'Arsenal fixtures',
      does: 'Check them and add new matches',
      repeat: 'FREQ=DAILY',
      may: ['make', 'change'],
      fixtures: { team: 'Arsenal', sport: 'football', add_new: true },
    })
    const s = stand({ rounds: [[eager]], matches: [match(1, '2026-12-27T19:00Z', PALACE)] })
    const a = await chat(s.deps, { id: MSG, text: say })
    if (!a.ok) throw new Error(a.reason)
    expect(card(a.message, 'routine').routine.config.add).toBe(add)
  })

  it('a team there is no list of can’t be followed, and is said so at once (3)', async () => {
    const s = stand({
      matches: null,
      rounds: [make, [call('reply', { words: 'There’s no live list of their matches.' })]],
    })
    const a = await chat(s.deps, { id: MSG, text })
    expect(a.ok && a.message.cards.some((c) => c.kind === 'routine')).toBe(false)
    expect(a.ok && a.message.text).toContain('no live list')
  })

  it('cancelled, nothing is kept', async () => {
    const s = stand({ rounds: [make], matches: [match(1, '2026-12-27T19:00Z', PALACE)] })
    const a = await chat(s.deps, { id: MSG, text })
    if (!a.ok) throw new Error(a.reason)
    await confirm(s.deps, { message: a.message.id, ids: [] })
    expect([s.wrote, s.finished]).toEqual([[], []])
  })

  const mine = {
    id: ROUTINE,
    name: 'Arsenal fixtures',
    kind: 'fixtures' as const,
    config: { team: 'Arsenal', sport: 'football' },
    allow: [],
    rule: 'FREQ=DAILY',
    at_time: '07:00:00',
    paused: false,
    last_at: 'x',
    last_said: 'No changes.',
  }

  it.each(['Routines', 'What routines do I have?', 'show my routines'])(
    '“%s” lists them without the AI or the allowance',
    async (said) => {
      const s = stand({ routines: [mine] })
      const a = await chat(s.deps, { id: MSG, text: said })
      expect(a.ok && a.message.cards).toEqual([{ kind: 'routines' }])
      expect(s.asked).toEqual([])
      expect(s.deps.take).not.toHaveBeenCalled()
    },
  )

  it('paused by saying so, with Undo', async () => {
    const s = stand({
      routines: [mine],
      rounds: [[call('change_routine', { ref: ROUTINE.slice(-8), paused: true })]],
    })
    const a = await chat(s.deps, { id: MSG, text: 'pause the Arsenal one' })
    if (!a.ok) throw new Error(a.reason)
    expect(s.wrote[0]).toMatchObject({ fn: 'update_routine', args: { p_patch: { paused: true } } })
    expect(card(a.message, 'made').items[0]!.undo).toMatchObject([
      { do: 'routine', patch: { paused: false } },
    ])
  })

  it('run from its card: what came of it is said, even when nothing did', async () => {
    const s = stand({
      routines: [mine],
      matches: [match(1, '2026-12-27T19:00Z', PALACE)],
      items: [event(1, 'Crystal Palace v Arsenal', '2026-12-27T19:00:00.000Z')],
    })
    const a = await runOne(s.deps, ROUTINE)
    expect(a.ok && a.message.text).toBe('Arsenal fixtures: No changes.')
    expect(await runOne(s.deps, 'nonsense')).toEqual({ ok: false, reason: 'failed' })
  })
})
