/**
 * When to be reminded of what Chat makes (CHT-002 13, CHT-004 6). On 25
 * December Joe asked for fixtures with "reminders 1 hour before and at kick
 * off time": every match got the usual 30 minutes, and nothing was said.
 */
import { describe, expect, it, vi } from 'vitest'
import type { ChatCard, ChatMessage } from '../../../packages/chat/src/index.ts'
import { ASKS_ALERTS, chat, confirm, type ChatDeps } from './chat.ts'
import type { GeminiPart } from './run.ts'

const ME = '00000000-0000-4000-8000-0000000000aa'
const PERSONAL = '00000000-0000-4000-8000-0000000000f0'
const HOME = '00000000-0000-4000-8000-0000000000f1'
const MSG = '01990000-0000-7000-8000-0000000000aa'
const id = (n: number) => `00000000-0000-4000-8000-0000000000${String(n).padStart(2, '0')}`
const ref = (n: number) => id(n).slice(-8)
const HOUR_AND_START = [{ minutes_before: 60 }, { minutes_before: 0 }]
const row = (n: number, r: Record<string, unknown>) => ({
  id: id(n),
  body: null,
  place: null,
  space_id: PERSONAL,
  status: 'active',
  starts_at: null,
  ends_at: null,
  all_day: null,
  do_on: null,
  do_at: null,
  due_on: null,
  slot: null,
  series_id: null,
  occurrence_on: null,
  archived_at: null,
  ...r,
})
const match = (n: number, title: string, starts: string) =>
  row(n, { type: 'event', title, starts_at: starts, ends_at: starts, all_day: false })
const call = (name: string, args: Record<string, unknown>): GeminiPart => ({
  functionCall: { name, args, id: name },
})
const make = (...items: Record<string, unknown>[]) => call('make_items', { items })

const espn = (date: string, name: string, timeValid = true) => ({
  date,
  name,
  timeValid,
  competitions: [{ venue: { fullName: 'Selhurst Park' } }],
})
const MATCHES = [
  espn('2026-12-27T19:00Z', 'Arsenal at Crystal Palace'),
  espn('2026-12-30T19:30Z', 'Arsenal at Fulham'),
]

function stand(
  rounds: GeminiPart[][],
  {
    items = [] as ReturnType<typeof row>[],
    alerts = [] as Record<string, unknown>[],
    matches = MATCHES,
    home = false,
  } = {},
) {
  const wrote: { fn: string; args: Record<string, unknown> }[] = []
  const asked: string[] = []
  const said: ChatMessage[] = []
  const deps: ChatDeps = {
    person: ME,
    now: new Date('2026-12-23T12:00:00Z'),
    gemini: { key: 'k', models: ['lite'] },
    searchKey: 's',
    take: vi.fn(() => Promise.resolve(1)),
    finishRoutine: () => Promise.resolve(null),
    vocabulary: () => Promise.reject(new Error('not needed')),
    fetch: (async (url: string, init?: RequestInit) => {
      if (url.includes('generativelanguage')) {
        asked.push(String(init!.body))
        const parts = rounds.shift() ?? [call('reply', { words: 'Hm.' })]
        return Response.json({ candidates: [{ content: { parts } }] })
      }
      if (url.includes('/search/v2'))
        return Response.json({
          results: [
            {
              contents: [
                {
                  displayName: 'Arsenal',
                  subtitle: 'Premier League',
                  uid: 's:600~t:359',
                  sport: 'soccer',
                  defaultLeagueSlug: 'eng.1',
                  link: { web: 'https://www.espn.co.uk/x/arsenal' },
                },
              ],
            },
          ],
        })
      if (url.includes('site.api.espn')) return Response.json({ events: matches })
      return new Response('', { status: 404 })
    }) as ChatDeps['fetch'],
    read: async (query) => {
      const [table, q = ''] = query.split('?')
      const p = new URLSearchParams(q)
      if (table === 'chat_messages')
        return (
          p.get('id') ? said.filter((m) => `eq.${m.id}` === p.get('id')) : [...said].reverse()
        ) as never
      if (table === 'people')
        return [{ id: ME, timezone: 'Europe/London', default_alert_time: '09:00:00' }]
      if (table === 'spaces')
        return [
          { id: PERSONAL, name: 'Personal', kind: 'personal' },
          ...(home ? [{ id: HOME, name: 'Home', kind: 'household' }] : []),
        ]
      if (table === 'items') return items.filter((i) => !p.get('id') || p.get('id')!.includes(i.id))
      if (table === 'alerts')
        return alerts
          .filter((a) => p.get('item_id')!.includes(String(a.item_id)))
          .map((a) => Object.fromEntries(Object.entries(a).filter(([k]) => k !== 'item_id')))
      return []
    },
    rpc: async (fn, args) => {
      if (fn === 'say_in_chat') said.push(...(args.p_messages as ChatMessage[]))
      else if (fn === 'set_chat_cards')
        said.find((x) => x.id === args.p_id)!.cards = args.p_cards as ChatCard[]
      else if (fn === 'plan_items') return items.map((item) => ({ item }))
      else if (fn === 'search_items') return items
      else wrote.push({ fn, args })
      return null
    },
  }
  return { deps, wrote, asked }
}
const say = async (s: ReturnType<typeof stand>, text: string) => {
  const a = await chat(s.deps, { id: MSG, text })
  if (!a.ok) throw new Error(a.reason)
  return a.message
}
const cardOf = <K extends ChatCard['kind']>(m: ChatMessage, kind: K) =>
  m.cards.find((c) => c.kind === kind) as Extract<ChatCard, { kind: K }>
const yes = async (s: ReturnType<typeof stand>, m: ChatMessage) => {
  const a = await confirm(s.deps, { message: m.id, ids: null })
  if (!a.ok) throw new Error(a.reason)
  return a.message
}
/** Each Item's Alerts as they were written, in minutes from its start. */
const added = (s: ReturnType<typeof stand>) =>
  s.wrote.filter((w) => w.fn === 'add_alert').map((w) => w.args.p_fields as Record<string, unknown>)
const JOE =
  'Add all upcoming Arsenal fixtures as events in my calendar. Give me reminders 1 hour before and at kick off time'
const find = [call('find_fixtures', { team: 'Arsenal', sport: 'football' })]

describe('fixtures', () => {
  it('Joe’s own words: each match an hour before and at kick-off, and not the usual 30 minutes', async () => {
    const s = stand([find, [call('add_fixtures', { numbers: [1, 2], alerts: HOUR_AND_START })]])
    const m = await say(s, JOE)
    expect(m.text).toBe('Add 2 Events? Alerts: 1 hour before and at the start.')
    await yes(s, m)
    expect(s.wrote.map((w) => w.fn)).toEqual([
      ...['create_item', 'remove_default_alert', 'add_alert', 'add_alert'],
      ...['create_item', 'remove_default_alert', 'add_alert', 'add_alert'],
    ])
    expect(added(s).map((f) => [f.anchor, f.offset_minutes, f.at_time, f.alarm])).toEqual([
      ['starts_at', -60, null, false],
      ['starts_at', 0, null, false],
      ['starts_at', -60, null, false],
      ['starts_at', 0, null, false],
    ])
    expect(s.wrote[2]!.args.p_item).toBe(s.wrote[0]!.args.p_id)
    expect(new Set(s.wrote.filter((w) => w.fn === 'add_alert').map((w) => w.args.p_id)).size).toBe(
      4,
    )
  })

  it('left out by the model, as it was, it is told to put them in', async () => {
    const s = stand([
      find,
      [call('add_fixtures', { numbers: [1, 2] })],
      [call('add_fixtures', { numbers: [1, 2], alerts: HOUR_AND_START })],
    ])
    const m = await say(s, JOE)
    expect(s.asked[2]).toContain('every time I asked for')
    expect(cardOf(m, 'confirm').choices).toHaveLength(2)
    await yes(s, m)
    expect(added(s)).toHaveLength(4)
  })

  it('already on my Calendar, they are given the Alerts, not added again', async () => {
    const s = stand([find, [call('add_fixtures', { numbers: [1, 2], alerts: HOUR_AND_START })]], {
      items: [
        match(1, 'Crystal Palace v Arsenal', '2026-12-27T19:00:00+00:00'),
        match(2, 'Fulham v Arsenal', '2026-12-30T19:30:00+00:00'),
      ],
      alerts: [1, 2].map((n) => ({
        id: id(50 + n),
        item_id: id(n),
        anchor: 'starts_at',
        offset_days: 0,
        at_time: null,
        offset_minutes: -30,
        fixed_at: null,
        alarm: false,
      })),
    })
    const m = await say(s, JOE)
    expect(m.text).toBe('Change 2 Events? Alerts: 1 hour before and at the start.')
    const done = await yes(s, m)
    expect(s.wrote.map((w) => w.fn)).toEqual([
      ...['add_alert', 'add_alert', 'remove_alert'],
      ...['add_alert', 'add_alert', 'remove_alert'],
    ])
    expect(s.wrote[2]!.args.p_id).toBe(id(51))
    // Undo puts the 30 minutes back and takes these away.
    const [undo] = cardOf(done, 'made').items[0]!.undo
    expect(undo).toMatchObject({
      do: 'alerts',
      id: id(1),
      remove: s.wrote.slice(0, 2).map((w) => w.args.p_id),
      add: [{ anchor: 'starts_at', offset_minutes: -30 }],
    })
    expect((undo as { add: object[] }).add[0]).not.toHaveProperty('id')
  })

  it('some there and some new is said as both', async () => {
    const s = stand([find, [call('add_fixtures', { numbers: [1, 2], alerts: HOUR_AND_START })]], {
      items: [match(1, 'Crystal Palace v Arsenal', '2026-12-27T19:00:00+00:00')],
    })
    expect((await say(s, JOE)).text).toContain('Add or change 2 Events?')
  })

  it('there with those Alerts already, it is only there already', async () => {
    const s = stand([find, [call('add_fixtures', { numbers: [1], alerts: HOUR_AND_START })]], {
      items: [match(1, 'Crystal Palace v Arsenal', '2026-12-27T19:00:00+00:00')],
      alerts: [0, -60].map((offset_minutes, n) => ({
        ...{ id: id(50 + n), item_id: id(1), anchor: 'starts_at', offset_days: 0 },
        ...{ at_time: null, offset_minutes, fixed_at: null, alarm: false },
      })),
    })
    const m = await say(s, JOE)
    expect(cardOf(m, 'confirm').choices[0]).toMatchObject({ already: true, did: 'made' })
  })

  it('one with no kick-off yet has them for when it does, and says so', async () => {
    const s = stand([find, [call('add_fixtures', { numbers: [1], alerts: HOUR_AND_START })]], {
      matches: [espn('2027-05-30T00:00Z', 'Arsenal at Crystal Palace', false)],
    })
    const m = await say(s, JOE)
    expect(m.text).toContain('1 has no kick-off time yet: its Alerts follow once it is set.')
    await yes(s, m)
    expect(added(s)).toHaveLength(2)
  })

  it('a routine that adds new matches keeps what was asked for on them', async () => {
    const s = stand([
      [
        call('make_routine', {
          ...{ name: 'Arsenal fixtures', does: 'Check', repeat: 'FREQ=DAILY', may: ['make'] },
          fixtures: { team: 'Arsenal', sport: 'football', add_new: true, alerts: HOUR_AND_START },
        }),
      ],
    ])
    const m = await say(
      s,
      'Every day add new Arsenal games, with reminders an hour before and at kick-off',
    )
    expect(cardOf(m, 'routine').routine.config.alerts!.map((a) => a.offset_minutes)).toEqual([
      -60, 0,
    ])
  })
})

describe('anything else', () => {
  const event = (alerts: unknown, more = {}) =>
    make({ type: 'event', title: 'Dentist', day: '2026-12-29', time: '14:30', alerts, ...more })

  it.each([
    [[{ minutes_before: 1440 }], 'Alerts: 1 day before.', { offset_minutes: -1440, at_time: null }],
    [[{ days_before: 1 }], 'Alerts: 1 day before.', { offset_minutes: -1440 }],
    [
      [{ days_before: 1, time: '18:00' }],
      'Alerts: 1 day before at 18:00.',
      { offset_days: -1, at_time: '18:00', offset_minutes: 0 },
    ],
    [[{ time: '08:00' }], 'Alerts: on the day at 08:00.', { offset_days: 0, at_time: '08:00' }],
  ])('an Event: %j', async (alerts, words, fields) => {
    const s = stand([[event(alerts)]])
    expect((await say(s, 'Dentist Tuesday at 2:30, remind me')).text).toBe(`Done. ${words}`)
    expect(added(s)).toEqual([expect.objectContaining({ anchor: 'starts_at', ...fields })])
  })

  it('the same time twice is once; none is none', async () => {
    const s = stand([[event([{ minutes_before: 60 }, { minutes_before: 60 }])]])
    await say(s, 'x')
    expect(added(s)).toHaveLength(1)
    const t = stand([[event([])]])
    expect((await say(t, 'Dentist Tuesday 2:30, no reminder')).text).toBe('Done. With no Alert.')
    expect(t.wrote.map((w) => w.fn)).toEqual(['create_item', 'remove_default_alert'])
  })

  it('nothing said of it, the usual one is left as it is', async () => {
    const s = stand([[make({ type: 'event', title: 'Dentist', day: '2026-12-29', time: '14:30' })]])
    expect((await say(s, 'Dentist Tuesday 2:30')).text).toBe('Done.')
    expect(s.wrote.map((w) => w.fn)).toEqual(['create_item'])
  })

  it('all day, it is asked for a time rather than guessed at', async () => {
    const all = { type: 'event', title: 'Trip', day: '2026-12-29' }
    const s = stand([
      [make({ ...all, alerts: [{ minutes_before: 60 }] })],
      [make({ ...all, alerts: [{ days_before: 1, time: '18:00' }] })],
    ])
    await say(s, 'Trip on Tuesday')
    expect(s.asked[1]).toContain('It is all day')
    expect(added(s)).toHaveLength(1)
  })

  it('a Task’s are worked out from its time, over midnight too', async () => {
    const task = { type: 'task', title: 'Bake', day: '2026-12-29', time: '00:30' }
    const s = stand([[make({ ...task, alerts: [{ minutes_before: 60 }, { minutes_before: 0 }] })]])
    await say(s, 'x')
    expect(added(s).map((f) => [f.anchor, f.offset_days, f.at_time])).toEqual([
      ['do_on', -1, '23:30'],
      ['do_on', 0, '00:30'],
    ])
    const t = stand([
      [
        make({
          type: 'task',
          title: 'Tax',
          due: '2027-01-31',
          alerts: [{ days_before: 7, time: '09:00' }],
        }),
      ],
    ])
    expect((await say(t, 'Tax is due 31 January, remind me a week before')).text).toBe(
      'Done. Alerts: 7 days before it’s due at 09:00.',
    )
    expect(added(t)[0]).toMatchObject({ anchor: 'due_on', offset_days: -7 })
  })

  it('a repeat gives them to each to come, without the usual one', async () => {
    const s = stand([[event(HOUR_AND_START, { repeat: 'FREQ=WEEKLY' })]])
    await say(s, 'x')
    const { p_template } = s.wrote.find((w) => w.fn === 'set_repeat')!.args as {
      p_template: { alerts: object[]; default_alert: boolean }
    }
    expect(p_template.default_alert).toBe(false)
    expect(p_template.alerts).toMatchObject([{ offset_minutes: -60 }, { offset_minutes: 0 }])
  })

  it('an alarm only when I ask for one', async () => {
    for (const [text, alarm] of [
      ['Dentist, remind me an hour before', false],
      ['Dentist, with an alarm an hour before', true],
    ] as const) {
      const s = stand([[event([{ minutes_before: 60 }], { alarm: true })]])
      await say(s, text)
      expect(added(s)[0]!.alarm).toBe(alarm)
    }
  })

  it('several at once changed the same way; a Household’s need no OK, as Alerts are mine', async () => {
    const s = stand(
      [
        [call('find_items', { words: 'arsenal' })],
        [
          call('change_items', {
            changes: [{ ref: ref(1), also: [ref(2)], alerts: HOUR_AND_START }],
          }),
        ],
      ],
      {
        home: true,
        items: [
          { ...match(1, 'A', '2026-12-27T19:00:00+00:00'), space_id: HOME },
          match(2, 'B', '2026-12-30T19:30:00+00:00'),
        ],
      },
    )
    const m = await say(s, 'Give my Arsenal games reminders an hour before and at kick-off')
    expect(m.text).toBe('Done. Alerts: 1 hour before and at the start.')
    expect(added(s)).toHaveLength(4)
    expect(s.wrote.some((w) => w.fn === 'update_item')).toBe(false)
  })

  it('“too” adds to those it has, and Undo takes only that away', async () => {
    const s = stand(
      [
        [call('find_items', { words: 'dentist' })],
        [
          call('change_items', {
            changes: [{ ref: ref(1), alerts: [{ minutes_before: 60 }], keep_alerts: true }],
          }),
        ],
      ],
      {
        items: [match(1, 'Dentist', '2026-12-29T14:30:00+00:00')],
        alerts: [
          {
            ...{ id: id(51), item_id: id(1), anchor: 'starts_at', offset_days: 0, at_time: null },
            ...{ offset_minutes: -30, fixed_at: null, alarm: false },
          },
        ],
      },
    )
    const m = await say(s, 'Remind me an hour before the dentist too')
    expect(m.text).toBe('Done. Alerts: 30 minutes before and 1 hour before.')
    expect(s.wrote.map((w) => w.fn)).toEqual(['add_alert'])
    expect(cardOf(m, 'made').items[0]!.undo).toEqual([
      { do: 'alerts', id: id(1), remove: [s.wrote[0]!.args.p_id], add: [] },
    ])
  })

  it('a Task for tomorrow is to do tomorrow; by tomorrow is its deadline', async () => {
    for (const [text, fields] of [
      ['Add a task to post the cards tomorrow', { do_on: '2026-12-24' }],
      ['Add a task to post the cards by tomorrow', { due_on: '2026-12-24' }],
    ] as const) {
      const s = stand([[make({ type: 'task', title: 'Post the cards', due: '2026-12-24' })]])
      await say(s, text)
      expect(s.wrote[0]!.args.p_fields).toEqual({ title: 'Post the cards', ...fields })
    }
  })

  it('what can’t be done is said beside what was, never dropped', async () => {
    const s = stand([
      [call('make_items', { items: [{ type: 'task', title: 'Post' }], left_out: 'invite Sam.' })],
    ])
    expect((await say(s, 'Task to post, and invite Sam')).text).toBe(
      'Done. I can’t do this part: invite Sam.',
    )
  })
})

describe('a day by its name', () => {
  // 23 December 2026 is a Wednesday.
  const dentist = (on: string) => make({ type: 'event', title: 'Dentist', day: on, time: '16:00' })

  it('said on that day, it is a week today; the model is put right', async () => {
    const s = stand([[dentist('2026-12-23')], [dentist('2026-12-30')]])
    await say(s, 'Dentist on Wednesday at 4')
    expect(s.asked[0]).toContain('Wed 30 Dec is 2026-12-30')
    expect(s.asked[1]).toContain('I mean 2026-12-30')
    expect(s.wrote[0]!.args.p_fields).toMatchObject({ starts_at: '2026-12-30T16:00:00.000Z' })
  })

  it.each(['Dentist today at 4', 'Dentist this Wednesday at 4', 'Dentist at 4'])(
    '%s is today',
    async (text) => {
      const s = stand([[dentist('2026-12-23')]])
      await say(s, text)
      expect(s.wrote[0]!.args.p_fields).toMatchObject({ starts_at: '2026-12-23T16:00:00.000Z' })
    },
  )
})

it('hears when I say when to be reminded', () => {
  for (const t of [
    JOE,
    'add the match with an alert 30 minutes before',
    'an hour before the game, send me a reminder',
    'notify me when it starts',
  ])
    expect(ASKS_ALERTS.test(t), t).toBe(true)
  for (const t of ['Remind me at 9 to ring Bob', 'Dinner before the match', 'Add my fixtures'])
    expect(ASKS_ALERTS.test(t), t).toBe(false)
})
