import { describe, expect, it, vi } from 'vitest'
import type { ChatCard, ChatMessage } from '../../../packages/chat/src/index.ts'
import {
  chat,
  confirm,
  dayWords,
  idFrom,
  instant,
  keyOf,
  MAX_ROUNDS,
  type ChatDeps,
} from './chat.ts'
import type { GeminiPart } from './run.ts'

const PERSONAL = '10000000-0000-4000-8000-000000000001'
const HOME = '10000000-0000-4000-8000-000000000002'
const MSG = '20000000-0000-4000-8000-00000000000a'
const id = (n: number) => `30000000-0000-4000-8000-0000000000${String(n).padStart(2, '0')}`
const ref = (n: number) => id(n).slice(-8)

const row = (n: number, r: Record<string, unknown>) => ({
  id: id(n),
  title: '',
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
const call = (name: string, args: Record<string, unknown>): GeminiPart => ({
  functionCall: { name, args, id: name },
})

/** The database and Gemini, stood in: `rounds` is what the model answers, in turn. */
function stand(
  rounds: GeminiPart[][],
  {
    items = [] as ReturnType<typeof row>[],
    history = [] as Partial<ChatMessage>[],
    tables = {} as Record<string, Record<string, unknown>[]>,
    households = [] as { id: string; name: string }[],
    web = {} as Record<string, string>,
    left = 1 as number | null,
    fails = [] as string[],
  } = {},
) {
  const wrote: { fn: string; args: Record<string, unknown> }[] = []
  const asked: { contents: { parts: GeminiPart[] }[]; systemInstruction: unknown }[] = []
  const said = [...history] as ChatMessage[]
  const deps: ChatDeps = {
    person: 'p',
    now: new Date('2026-12-23T12:00:00Z'),
    gemini: { key: 'k', models: ['flash-lite'] },
    searchKey: 's',
    take: vi.fn(() => Promise.resolve(left)),
    vocabulary: () =>
      Promise.resolve({
        pantry: [{ id: id(90), name: 'Chilli Flakes' }],
        lists: { categories: [], cuisines: [], proteins: [], carbs: [] },
      }),
    fetch: (async (url: string, init?: RequestInit) => {
      if (url.includes('generativelanguage')) {
        asked.push(JSON.parse(String(init!.body)))
        const parts = rounds.shift() ?? [call('reply', { words: 'Hm.' })]
        return Response.json({ candidates: [{ content: { parts } }] })
      }
      if (url.includes('tavily'))
        return Response.json({
          results: Object.keys(web).map((u) => ({ url: u, title: 'Found', content: '…' })),
        })
      return new Response(web[url] ?? '', { status: web[url] ? 200 : 404 })
    }) as ChatDeps['fetch'],
    read: async (query) => {
      const [table, q = ''] = query.split('?')
      const p = new URLSearchParams(q)
      if (table === 'chat_messages') {
        const one = p.get('id')?.slice(3)
        return (one ? said.filter((m) => m.id === one) : [...said].reverse()) as never
      }
      if (table === 'people') return [{ timezone: 'Europe/London', default_alert_time: '09:00:00' }]
      if (table === 'spaces')
        return [
          { id: PERSONAL, name: 'Personal', kind: 'personal' },
          ...households.map((h) => ({ ...h, kind: 'household' })),
        ]
      if (table === 'items') {
        const ids = p.get('id')
        const type = p.get('type')
        return items.filter(
          (i) =>
            (!ids || ids.includes(i.id)) &&
            (!type || type.includes(String((i as never as { type: string }).type))),
        )
      }
      return tables[table!] ?? []
    },
    rpc: async (fn, args) => {
      if (fails.includes(String(args.p_id))) throw new Error('refused')
      if (fn === 'say_in_chat') {
        for (const m of args.p_messages as ChatMessage[])
          if (!said.some((x) => x.id === m.id)) said.push(m)
        return null
      }
      if (fn === 'set_chat_cards') {
        const m = said.find((x) => x.id === args.p_id)!
        m.cards = args.p_cards as ChatCard[]
        return null
      }
      if (fn === 'plan_items') return items.map((item) => ({ item }))
      if (fn === 'search_items') return items
      wrote.push({ fn, args })
      return null
    },
  }
  return { deps, wrote, asked, said }
}
const ask = (deps: ChatDeps, text: string, open?: { item: string; variation?: string }) =>
  chat(deps, { id: MSG, text, open })
const reply = (a: Awaited<ReturnType<typeof chat>>) => {
  if (!a.ok) throw new Error(a.reason)
  return a.message
}
const card = <K extends ChatCard['kind']>(m: ChatMessage, kind: K) =>
  m.cards.find((c) => c.kind === kind) as Extract<ChatCard, { kind: K }>

describe('CHT-002: making things', () => {
  it('a Reminder at the time said, at once, in one request, with Undo', async () => {
    const { deps, wrote, asked } = stand([
      [
        call('make_items', {
          items: [{ type: 'reminder', title: 'Text John', day: '2026-12-24', time: '09:00' }],
        }),
      ],
    ])
    const m = reply(await ask(deps, 'Remind me 9am tomorrow to text John'))
    expect(wrote.map((w) => w.fn)).toEqual(['create_item', 'add_alert'])
    expect(wrote[0]!.args).toMatchObject({
      p_type: 'reminder',
      p_fields: { title: 'Text John', do_on: '2026-12-24' },
    })
    expect(wrote[1]!.args.p_fields).toMatchObject({ anchor: 'do_on', at_time: '09:00' })
    expect(asked).toHaveLength(1)
    expect(m.text).toBe('Done.')
    expect(card(m, 'made').items).toMatchObject([
      { title: 'Text John', when: 'Thu 24 Dec, 09:00', undo: [{ do: 'archive' }] },
    ])
  })

  it('several at once: an Event in my timezone for an hour, one with no time all day', async () => {
    const { deps, wrote } = stand([
      [
        call('make_items', {
          items: [
            { type: 'event', title: 'Dinner', day: '2026-07-03', time: '19:00', place: 'Dishoom' },
            { type: 'event', title: 'Holiday', day: '2027-01-02', end_day: '2027-01-04' },
          ],
        }),
      ],
    ])
    const m = reply(await ask(deps, 'x'))
    expect(wrote[0]!.args.p_fields).toMatchObject({
      starts_at: '2026-07-03T18:00:00.000Z',
      ends_at: '2026-07-03T19:00:00.000Z',
      place: 'Dishoom',
    })
    expect(wrote[1]!.args.p_fields).toMatchObject({
      starts_at: '2027-01-02T00:00:00.000Z',
      ends_at: '2027-01-05T00:00:00.000Z',
      all_day: true,
    })
    expect(card(m, 'made').items[1]!.when).toBe('Sat 2 Jan – Mon 4 Jan')
  })

  it('a repeat is made with its window, and undone whole', async () => {
    const { deps, wrote } = stand([
      [
        call('make_items', {
          items: [
            { type: 'reminder', title: 'Bins', time: '20:00', repeat: 'FREQ=WEEKLY;BYDAY=TU' },
          ],
        }),
      ],
    ])
    const m = reply(await ask(deps, 'Remind me every Tuesday at 8 to put the bins out'))
    const repeat = wrote.find((w) => w.fn === 'set_repeat')!.args as {
      p_occurrences: { on: string; id: string }[]
      p_item: string
    }
    expect(repeat.p_occurrences[0]).toEqual({ id: repeat.p_item, on: '2026-12-29' })
    expect(repeat.p_occurrences[1]!.on).toBe('2027-01-05')
    expect(card(m, 'made').items[0]).toMatchObject({
      when: 'Tue 29 Dec, 20:00 · Every Tuesday',
      undo: [{ do: 'delete_following' }],
    })
  })

  it('a mistake is said back to the model, and nothing half-made is kept', async () => {
    const { deps, wrote, asked } = stand([
      [
        call('make_items', {
          items: [
            { type: 'task', title: 'A' },
            { type: 'event', title: 'B', day: '2026-02-30' },
          ],
        }),
      ],
      [call('make_items', { items: [{ type: 'task', title: 'A' }] })],
    ])
    await ask(deps, 'x')
    expect(JSON.stringify(asked[1]!.contents.at(-1))).toContain('must be a real date')
    expect(wrote).toHaveLength(1)
  })

  it('CHT-005 5: the same message twice is done once', async () => {
    const { deps, wrote } = stand([[call('make_items', { items: [{ type: 'task', title: 'A' }] })]])
    const first = reply(await ask(deps, 'x'))
    const again = reply(await ask(deps, 'x'))
    expect(again.id).toBe(first.id)
    expect(wrote).toHaveLength(1)
    expect(deps.take).toHaveBeenCalledTimes(1)
    expect(await idFrom(MSG, '0')).toBe(await idFrom(MSG, '0'))
  })
})

describe('CHT-005: asking first', () => {
  const six = Array.from({ length: 6 }, (_, n) => ({ type: 'task', title: `T${n}` }))
  it('more than five wait, and do nothing until I say; what I untick isn’t made', async () => {
    const { deps, wrote } = stand([[call('make_items', { items: six })]])
    const m = reply(await ask(deps, 'x'))
    expect(wrote).toEqual([])
    expect(m.text).toBe('Add 6 Tasks?')
    const { choices } = card(m, 'confirm')
    const done = reply(await confirm(deps, { message: m.id, ids: choices.slice(1).map(keyOf) }))
    expect(wrote.map((w) => (w.args.p_fields as { title: string }).title)).toEqual([
      'T1',
      'T2',
      'T3',
      'T4',
      'T5',
    ])
    expect(card(done, 'made').items).toHaveLength(5)
    // Pressed again, or on another device: nothing more.
    await confirm(deps, { message: m.id, ids: null })
    expect(wrote).toHaveLength(5)
  })

  it('"yes" does it without the AI or the allowance; "no" cancels it', async () => {
    for (const [word, n] of [
      ['Yes please', 6],
      ['no thanks', 0],
    ] as const) {
      const { deps, wrote, asked, said } = stand([[call('make_items', { items: six })]])
      await ask(deps, 'x')
      await chat(deps, { id: id(70), text: word })
      expect(wrote).toHaveLength(n)
      expect(asked).toHaveLength(1)
      expect(deps.take).toHaveBeenCalledTimes(1)
      expect(said.at(-1)!.role).toBe('chat')
    }
  })

  it('deleting waits; so does anything in a Household, and a shop’s lines don’t', async () => {
    const items = [
      row(1, { type: 'task', title: 'Mine' }),
      row(2, {
        type: 'event',
        title: 'Ours',
        space_id: HOME,
        starts_at: '2026-12-24T10:00:00Z',
        ends_at: '2026-12-24T11:00:00Z',
      }),
      row(3, { type: 'shopping_list', title: 'Tesco', space_id: HOME }),
    ]
    const about = [
      {
        id: id(60),
        role: 'chat' as const,
        text: 'Here.',
        cards: [
          {
            kind: 'found' as const,
            items: items.map((i) => ({ id: i.id, type: 'task', title: '', when: null })),
          },
        ],
        reply_to: null,
        created_at: '2026-12-23T11:00:00Z',
      },
    ]
    const run = async (c: GeminiPart) => {
      const s = stand([[c]], { items, history: about, households: [{ id: HOME, name: 'Home' }] })
      return { ...s, m: reply(await ask(s.deps, 'x')) }
    }
    const del = await run(call('change_items', { changes: [{ ref: ref(1), delete: true }] }))
    expect([del.wrote.length, del.m.text]).toEqual([0, 'Delete 1 Task?'])
    const ours = await run(call('change_items', { changes: [{ ref: ref(2), day: '2026-12-26' }] }))
    expect([ours.wrote.length, card(ours.m, 'confirm').choices[0]!.when]).toEqual([
      0,
      'Sat 26 Dec, 10:00',
    ])
    const milk = await run(
      call('add_to_shop', {
        lines: [{ name: 'Milk' }, { name: 'chilli flake', amount: 1, unit: 'tsp' }],
      }),
    )
    expect(milk.wrote.map((w) => w.fn)).toEqual(['add_line', 'add_line'])
    expect(card(milk.m, 'made').items[0]).toMatchObject({
      title: 'Milk',
      when: 'Tesco',
      undo: [{ do: 'unline' }],
    })
  })

  it('CHT-004 4: a repeating Item isn’t deleted until I say which', async () => {
    const items = [
      row(1, { type: 'task', title: 'Bins', series_id: id(50), occurrence_on: '2026-12-29' }),
    ]
    const { deps, wrote, asked } = stand(
      [
        [call('find_items', { words: 'bins' })],
        [call('change_items', { changes: [{ ref: ref(1), delete: true }] })],
        [call('reply', { words: 'Just this one, or all following?', show: [ref(1)] })],
      ],
      { items },
    )
    const m = reply(await ask(deps, 'Delete the bins'))
    expect(JSON.stringify(asked[2]!.contents.at(-1))).toContain('It repeats')
    expect([wrote.length, m.text]).toEqual([0, 'Just this one, or all following?'])
  })

  it('a write refused is said, never as done', async () => {
    const bad = await idFrom(MSG, '0')
    const { deps } = stand([[call('make_items', { items: [{ type: 'task', title: 'A' }] })]], {
      fails: [bad],
    })
    const m = reply(await ask(deps, 'x'))
    expect(m.text).toBe('This didn’t work: A.')
    expect(m.cards).toEqual([])
  })
})

describe('CHT-004: changing', () => {
  const dentist = row(1, {
    type: 'event',
    title: 'Dentist',
    starts_at: '2026-12-23T14:30:00Z',
    ends_at: '2026-12-23T15:15:00Z',
    all_day: false,
  })
  it('moves an Event, its length kept, and undo puts back what was', async () => {
    const { deps, wrote } = stand(
      [
        [call('find_items', { words: 'dentist' })],
        [call('change_items', { changes: [{ ref: ref(1), day: '2026-12-29' }] })],
      ],
      { items: [dentist] },
    )
    const m = reply(await ask(deps, 'Move the dentist to Tuesday'))
    expect(wrote[0]!.args.p_patch).toEqual({
      starts_at: '2026-12-29T14:30:00.000Z',
      ends_at: '2026-12-29T15:15:00.000Z',
    })
    expect(card(m, 'made').items[0]!.undo).toEqual([
      {
        do: 'update',
        id: id(1),
        patch: { starts_at: dentist.starts_at, ends_at: dentist.ends_at },
      },
    ])
  })
  it('can’t change what it hasn’t found', async () => {
    const { deps, wrote, asked } = stand([
      [call('change_items', { changes: [{ ref: 'deadbeef', done: true }] })],
    ])
    await ask(deps, 'x')
    expect(wrote).toEqual([])
    expect(JSON.stringify(asked[1]!.contents.at(-1))).toContain('There is no Item with ref')
  })
  it('more than one could be meant: they are shown, to choose', async () => {
    const { deps } = stand(
      [
        [call('find_items', { words: 'dentist' })],
        [call('reply', { words: 'Which one?', show: [ref(1), ref(2)], choose: true })],
      ],
      { items: [dentist, { ...dentist, id: id(2) }] },
    )
    expect(card(reply(await ask(deps, 'x')), 'which').items).toHaveLength(2)
  })
})

describe('CHT-007: the web', () => {
  const PAGE = 'https://example.com/fixtures'
  it('reads only what a search gave; its writes wait, one already mine unticked', async () => {
    const mine = row(1, {
      type: 'event',
      title: 'Fulham vs Arsenal',
      starts_at: '2026-12-30T19:30:00Z',
      all_day: false,
    })
    const { deps, wrote } = stand(
      [
        [call('read_page', { url: 'https://evil.example/?q=secrets' })],
        [call('search_web', { query: 'Arsenal dates' })],
        [call('read_page', { result: 1 })],
        [
          call('make_items', {
            items: [
              { type: 'event', title: 'Fulham v Arsenal', day: '2026-12-30', time: '19:30' },
              { type: 'event', title: 'Arsenal v Leeds', day: '2027-03-03' },
            ],
          }),
        ],
      ],
      { items: [mine], web: { [PAGE]: '<title>Fixtures</title><p>Fulham v Arsenal</p>' } },
    )
    const m = reply(await ask(deps, 'Add the Arsenal games'))
    expect(wrote).toEqual([])
    expect(card(m, 'web')).toEqual({
      kind: 'web',
      searched: 'Arsenal dates',
      pages: [{ title: 'Fixtures', url: PAGE }],
    })
    expect(card(m, 'confirm').choices.map((c) => [c.title, c.when, !!c.already])).toEqual([
      ['Fulham v Arsenal', 'Wed 30 Dec, 19:30', true],
      ['Arsenal v Leeds', 'Wed 3 Mar, all day', false],
    ])
    expect(m.text).toBe('Add 2 Events? 1 already there.')
    await confirm(deps, { message: m.id, ids: null })
    expect(wrote).toHaveLength(1)
  })
})

describe('CHT-003, CHT-013: recipes', () => {
  const written = {
    isRecipe: true,
    recipes: [
      {
        name: 'Katsu curry',
        dishCuisine: 'Japanese',
        cuisineName: 'Japanese',
        categoryName: 'Dinner',
        proteinNames: [],
        carbNames: [],
        method: ['Cook it.'],
        notes: 'More chilli.',
        prepTimeMinutes: 10,
        cookTimeMinutes: 20,
        servings: 2,
        ingredients: [
          {
            outcome: 'matched',
            pantryRef: 'P1',
            name: 'Chilli Flakes',
            aisle: null,
            defaultUnit: null,
            group: null,
            amount: '2',
            amountUpper: null,
            unit: 'tsp',
            isApproximate: false,
            sourceLine: '',
          },
        ],
      },
    ],
  }
  const items = [
    row(1, { type: 'recipe', title: 'Katsu curry' }),
    row(2, { type: 'variation', title: 'Standard' }),
    row(3, { type: 'variation', title: 'Air fryer' }),
  ]
  const tables = {
    links: [
      { from_item: id(2), to_item: id(1) },
      { from_item: id(3), to_item: id(1) },
    ],
    recipe: [{ default_variation: id(2) }],
    variation: [{ servings: 2 }],
    variation_lines: [{ pantry_id: null, text: 'Rice', qty: 200, unit: 'g' }],
  }

  it('a new one is a draft to check: nothing is written', async () => {
    const { deps, wrote } = stand([
      [call('write_recipe', { request: 'egg fried rice' })],
      [{ text: JSON.stringify(written) }],
    ])
    const m = reply(await ask(deps, 'Create a recipe for egg fried rice'))
    expect(wrote).toEqual([])
    expect(card(m, 'recipe').recipe.lines[0]).toMatchObject({ pantryId: id(90), qty: 2 })
  })

  it('"make it spicier" on an open Recipe: a new Draft Variation, from the one open', async () => {
    const { deps, wrote, asked } = stand(
      [
        [call('write_recipe', { request: 'spicier', change: ref(1), name: 'Spicier' })],
        [{ text: JSON.stringify(written) }],
      ],
      { items, tables },
    )
    const m = reply(await ask(deps, 'Make it a bit spicier', { item: id(1), variation: id(3) }))
    // It knew what was open, and wrote from it.
    expect(JSON.stringify(asked[0]!.systemInstruction)).toContain('Variation: Air fryer')
    expect(JSON.stringify(asked[1]!.contents)).toContain('200 g Rice')
    expect(wrote.map((w) => w.fn)).toEqual(['write_variation'])
    expect(wrote[0]!.args).toMatchObject({
      p_recipe: id(1),
      p_draft: { name: 'Spicier', lines: [{ pantry_id: id(90), qty: 2, unit: 'tsp' }] },
    })
    expect(card(m, 'made').items[0]).toMatchObject({
      type: 'variation',
      title: 'Spicier',
      when: 'Katsu curry',
      undo: [{ do: 'archive' }],
    })
  })
})

it('ADR-0073 2: it stops asking after its rounds, and says it couldn’t', async () => {
  const { deps, asked } = stand(
    Array.from({ length: 9 }, () => [call('find_items', { words: 'x' })]),
  )
  expect(reply(await ask(deps, 'x')).text).toContain('couldn’t work that out')
  expect(asked).toHaveLength(MAX_ROUNDS)
})

it('a list of one is read as its words; no alarm unless I ask', async () => {
  const s = stand([[call('reply', { words: ['Until 20:30.'] })]])
  expect(reply(await ask(s.deps, 'x')).text).toBe('Until 20:30.')
  for (const [text, alarm] of [
    ['Remind me at 5pm', false],
    ['Wake me with an alarm at 5pm', true],
  ] as const) {
    const t = stand([
      [
        call('make_items', {
          items: [{ type: 'reminder', title: 'A', time: '17:00', alarm: true }],
        }),
      ],
    ])
    await ask(t.deps, text)
    expect(t.wrote[1]!.args.p_fields).toMatchObject({ alarm })
  }
})

it('CHT-002 7: it can’t say it did what it didn’t', async () => {
  for (const words of ['I’ve added the fixtures as events.', 'Your events have been added.']) {
    const { deps } = stand([[call('reply', { words })]])
    expect(reply(await ask(deps, 'x')).text).toBe('I couldn’t do that. Nothing was changed.')
  }
  const { deps } = stand([
    ...Array.from({ length: 5 }, () => [
      call('make_items', { items: [{ type: 'event', title: 'A' }] }),
    ]),
    [call('reply', { words: 'All sorted for you.' })],
  ])
  expect(reply(await ask(deps, 'x')).text).toBe('I couldn’t do that. Nothing was changed.')
  // Something it found in my Items may say so.
  const fine = stand([[call('reply', { words: 'You made it on 1 December.' })]])
  expect(reply(await ask(fine.deps, 'x')).text).toBe('You made it on 1 December.')
})

it('CHT-007 5: a list isn’t made from search results alone', async () => {
  const items = ['A', 'B', 'C'].map((title) => ({ type: 'event', title, day: '2027-01-01' }))
  const { deps, asked } = stand(
    [[call('search_web', { query: 'x' })], [call('make_items', { items })]],
    {
      web: { 'https://example.com/': 'x' },
    },
  )
  await ask(deps, 'x')
  expect(JSON.stringify(asked[2]!.contents.at(-1))).toContain('Read the best page')
})

it('out of allowance: refused before anything is said', async () => {
  const { deps, said } = stand([], { left: null })
  await expect(ask(deps, 'x')).rejects.toMatchObject({ reason: 'allowance' })
  expect(said).toEqual([])
})

it('times are the clock’s where I am, summer and winter', () => {
  expect(instant('2026-07-01', '09:00', 'Europe/London')).toBe('2026-07-01T08:00:00.000Z')
  expect(instant('2026-12-01', '09:00', 'Europe/London')).toBe('2026-12-01T09:00:00.000Z')
  expect(dayWords('2026-12-24', '2026-12-23')).toBe('Thu 24 Dec')
})

describe('CHT-014: fixtures and dates that change', () => {
  const ESPN = (date: string, name: string) => ({
    date,
    name,
    timeValid: true,
    competitions: [{ venue: { fullName: 'Selhurst Park' } }],
  })
  const withWeb = (s: ReturnType<typeof stand>, pages: (url: string) => unknown) => {
    const was = s.deps.fetch
    s.deps.fetch = (async (url: string, init?: RequestInit) => {
      const p = pages(url)
      return p === undefined
        ? was(url, init)
        : typeof p === 'string'
          ? new Response(p)
          : Response.json(p)
    }) as ChatDeps['fetch']
    return s
  }
  const lists = (url: string) =>
    url.includes('/search/v2')
      ? {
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
        }
      : url.includes('site.api.espn')
        ? {
            events: [
              ESPN('2026-12-27T19:00Z', 'Arsenal at Crystal Palace'),
              ESPN('2026-12-30T19:30Z', 'Arsenal at Fulham'),
            ],
          }
        : url.includes('bbc.co.uk')
          ? '<h2>Sunday 27th December</h2><span>Crystal Palace versus Arsenal kick off 19:00</span><h2>Thursday 31st December</h2><span>Fulham versus Arsenal kick off 20:00</span>'
          : undefined

  it('dates are copied by the app, by number; one the BBC doubts is unticked', async () => {
    const s = withWeb(
      stand([
        [call('find_fixtures', { team: 'Arsenal', sport: 'football' })],
        [call('add_fixtures', { numbers: [1, 2] })],
      ]),
      lists,
    )
    const m = reply(await ask(s.deps, 'Add Events for the next 5 upcoming Arsenal games'))
    expect(card(m, 'confirm').choices.map((c) => [c.title, c.when, c.doubt])).toEqual([
      ['Crystal Palace v Arsenal', 'Sun 27 Dec, 19:00', undefined],
      ['Fulham v Arsenal', 'Wed 30 Dec, 19:30', 'The BBC says Thu 31 Dec, 20:00'],
    ])
    // A plain yes leaves out the one in doubt.
    await confirm(s.deps, { message: m.id, ids: null })
    expect(s.wrote).toHaveLength(1)
    expect(s.wrote[0]!.args.p_fields).toMatchObject({
      starts_at: '2026-12-27T19:00:00.000Z',
      ends_at: '2026-12-27T21:00:00.000Z',
      place: 'Selhurst Park',
    })
  })

  it('a search for a team’s fixtures is sent to the live list first', async () => {
    const s = stand([[call('search_web', { query: 'Arsenal latest fixtures' })]])
    await ask(s.deps, 'x')
    expect(JSON.stringify(s.asked[1]!.contents.at(-1))).toContain('use find_fixtures')
  })

  it('any other date from the web is looked for elsewhere, and doubted where one differs', async () => {
    const s = withWeb(
      stand([
        [call('search_web', { query: 'Glastonbury dates' })],
        [
          call('make_items', {
            items: [{ type: 'event', title: 'Glastonbury Festival', day: '2027-06-23' }],
          }),
        ],
        [
          {
            text: JSON.stringify({
              events: [{ number: 1, says: [{ source: 'bbc.co.uk', day: '2027-06-30' }] }],
            }),
          },
        ],
      ]),
      (url) =>
        url.includes('tavily')
          ? {
              results: [
                {
                  url: 'https://a.example/',
                  title: 'A',
                  raw_content: 'Glastonbury Festival is on 30 June.',
                },
              ],
            }
          : undefined,
    )
    const m = reply(await ask(s.deps, 'Add Glastonbury'))
    expect(card(m, 'confirm').choices[0]!.doubt).toBe('bbc.co.uk says Wed 30 Jun')
    expect(m.text).toContain('Sources don’t agree')
  })
})

describe('CHT-003 4: an idea is only an Idea', () => {
  it('its name and a note, at once, with Undo; nothing written out', async () => {
    const { deps, wrote, asked } = stand([
      [call('make_items', { items: [{ type: 'idea', title: 'Beef chow mein' }] })],
    ])
    const m = reply(await ask(deps, 'Create me a meal idea for beef chow mein'))
    expect(wrote).toHaveLength(1)
    expect(wrote[0]).toMatchObject({
      fn: 'create_recipe',
      args: { p_name: 'Beef chow mein', p_status: 'idea' },
    })
    expect(card(m, 'made').items[0]).toMatchObject({
      type: 'recipe',
      when: 'Idea',
      undo: [{ do: 'archive' }],
    })
    expect(asked).toHaveLength(1)
  })
  it('one there already isn’t made again', async () => {
    const { deps, wrote } = stand(
      [
        [call('make_items', { items: [{ type: 'idea', title: 'Beef Chow Mein' }] })],
        [call('reply', { words: 'You already have beef chow mein.' })],
      ],
      {
        items: [row(1, { type: 'recipe', title: 'Beef chow mein' })],
      },
    )
    expect(reply(await ask(deps, 'x')).text).toBe('You already have beef chow mein.')
    expect(wrote).toEqual([])
  })
})

describe('CHT-010: a photo', () => {
  const photo = { mime: 'image/webp', data: 'UklGRg==' }
  const event = call('make_items', {
    items: [{ type: 'event', title: 'Winter Lights', day: '2027-01-16', time: '18:30' }],
  })

  it('goes with my message to be read, and the Event it makes waits for my OK', async () => {
    const { deps, wrote, asked, said } = stand([[event]])
    const m = reply(await chat(deps, { id: MSG, text: '', photo }))
    expect(asked[0]!.contents.at(-1)!.parts[0]).toEqual({
      inlineData: { mimeType: 'image/webp', data: 'UklGRg==' },
    })
    expect(wrote).toEqual([])
    expect(card(m, 'confirm').choices).toMatchObject([{ title: 'Winter Lights' }])
    // Kept nowhere (3): only that there was one.
    expect(said.find((x) => x.role === 'me')!.cards).toEqual([{ kind: 'photo' }])
    expect(JSON.stringify(said)).not.toContain('UklGRg')
  })

  it('a recipe in it is a draft to check, read from the photo itself', async () => {
    const recipe = { recipes: [] }
    const { deps, asked } = stand([
      [call('import_recipe', { photo: true })],
      [{ text: JSON.stringify(recipe) }],
    ])
    await chat(deps, { id: MSG, text: 'Save this', photo })
    expect(asked[1]!.contents[0]!.parts[0]).toHaveProperty('inlineData')
  })

  it('what isn’t a picture is refused, and nothing is asked', async () => {
    const { deps, asked } = stand([])
    for (const bad of [
      { mime: 'text/html', data: 'aaaa' },
      { mime: 'image/png', data: '<x>' },
    ])
      expect(await chat(deps, { id: MSG, text: 'x', photo: bad })).toEqual({
        ok: false,
        reason: 'failed',
      })
    expect(asked).toEqual([])
  })
})

describe('CHT-011: planning', () => {
  const shirt = row(1, { type: 'garment', title: 'White shirt' })
  const chinos = row(2, { type: 'garment', title: 'Navy chinos' })
  const fleece = row(3, { type: 'garment', title: 'Old fleece', status: 'cancelled' })
  const outfit = row(4, { type: 'outfit', title: 'Smart' })
  const wear = (garments: number[]) =>
    call('suggest_outfit', { garments: garments.map(ref), day: '2026-12-26', why: 'Smart lunch' })
  const find = call('find_items', { types: ['garment'] })

  it('an outfit of my garments waits for my OK, then is made and put on its day', async () => {
    const { deps, wrote } = stand([[find], [wear([1, 2])]], { items: [shirt, chinos] })
    const m = reply(await ask(deps, 'What should I wear on Saturday?'))
    expect(wrote).toEqual([])
    expect(card(m, 'confirm').choices[0]).toMatchObject({
      type: 'outfit_worn',
      when: 'Sat 26 Dec',
      why: 'Smart lunch',
      garments: [{ title: 'White shirt' }, { title: 'Navy chinos' }],
    })
    const done = reply(await confirm(deps, { message: m.id, ids: null }))
    expect(wrote.map((w) => w.fn)).toEqual(['create_outfit', 'plan_outfit'])
    expect(card(done, 'made').items[0]!.undo).toHaveLength(2)
  })

  it('the same garments as an outfit of mine are that outfit', async () => {
    const links = [1, 2].map((n) => ({ from_item: id(4), to_item: id(n), link_type: 'includes' }))
    const { deps, wrote } = stand([[find], [wear([1, 2])]], {
      items: [shirt, chinos, outfit],
      tables: { links },
    })
    const m = reply(await ask(deps, 'What should I wear on Saturday?'))
    expect(card(m, 'confirm').choices[0]!.title).toBe('Smart')
    await confirm(deps, { message: m.id, ids: null })
    expect(wrote.map((w) => w.fn)).toEqual(['plan_outfit'])
  })

  it('a retired garment is never worn', async () => {
    const { deps, asked } = stand([[find], [wear([1, 3])]], { items: [shirt, fleece] })
    await ask(deps, 'What should I wear on Saturday?')
    expect(JSON.stringify(asked[2])).toContain('is retired')
  })

  it('a meal it chose must be one of my recipes', async () => {
    const { deps, wrote, asked } = stand([
      [
        call('make_items', {
          items: [{ type: 'meal', title: 'Paella', day: '2026-12-28', why: 'Quick' }],
        }),
      ],
    ])
    await ask(deps, 'Plan a dinner')
    expect(wrote).toEqual([])
    expect(JSON.stringify(asked[1])).toContain('only my own recipes')
  })

  it('a meal of mine waits with why, and when I last cooked it as the app knows it', async () => {
    const { deps, wrote } = stand(
      [
        [call('find_items', { types: ['recipe'] })],
        [
          call('make_items', {
            items: [
              {
                type: 'meal',
                title: 'x',
                recipe: ref(6),
                day: '2026-12-28',
                why: 'Quick, after Pull.',
              },
            ],
          }),
        ],
      ],
      {
        items: [row(6, { type: 'recipe', title: 'Katsu' }), row(7, { type: 'variation' })],
        tables: {
          links: [{ from_item: id(7), to_item: id(6), link_type: 'variation_of' }],
          recipe: [{ item_id: id(6), default_variation: id(7) }],
          variation: [{ item_id: id(7), servings: 2, prep_min: 20, cook_min: 35 }],
          cooks: [{ variation_id: id(7), cooked_at: '2026-12-01T19:00:00Z' }],
        },
      },
    )
    const m = reply(await ask(deps, 'Plan a dinner'))
    expect(wrote).toEqual([])
    expect(card(m, 'confirm').choices[0]).toMatchObject({
      title: 'Katsu',
      why: 'After Pull · 55 min · Last cooked Tue 1 Dec',
    })
  })
})
