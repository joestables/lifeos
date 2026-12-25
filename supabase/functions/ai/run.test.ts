import { describe, expect, it, vi } from 'vitest'
import {
  askGemini,
  fillLines,
  importRecipe,
  mealIngredients,
  linkKind,
  ideaName,
  fetchPublic,
  linkPicture,
  linkPreview,
  publicUrl,
  readPage,
  readSource,
  Refused,
  youtubeId,
  type Fetch,
  type ImportDeps,
} from './run.ts'
import { importInput, pantryList } from './rules.ts'
import type { ImportedLine } from '../../../packages/food/src/imported.ts'
import { cuisineOf, mergeRepeats, parseRecipes, RESPONSE_SCHEMA } from './schema.ts'

const PANTRY = [
  { id: 'p-salt', name: 'Salt' },
  { id: 'p-onion', name: 'Onion' },
  { id: 'p-chorizo', name: 'Chorizo' },
]

const ingredient = (fields: Record<string, unknown>) => ({
  outcome: 'new',
  pantryRef: null,
  name: null,
  aisle: null,
  defaultUnit: null,
  group: null,
  amount: null,
  amountUpper: null,
  unit: null,
  isApproximate: false,
  sourceLine: '',
  ...fields,
})

const answer = (ingredients: unknown[], extra: Record<string, unknown> = {}) =>
  JSON.stringify({
    isRecipe: true,
    recipes: [
      {
        name: 'Chicken and chorizo paella',
        ingredients,
        method: ['1. Dice 1 onion.', 'Fry it for 5 minutes.'],
        notes: 'Bomba rice is best.',
        prepTimeMinutes: 15,
        cookTimeMinutes: 40,
        servings: 4,
        categoryName: 'Dinner',
        dishCuisine: 'Spanish',
        cuisineName: 'Spanish',
        proteinNames: ['Chicken', 'Pork'],
        carbNames: ['Rice'],
        ...extra,
      },
    ],
  })

describe('links (ADR-0054)', () => {
  it('reads only public web addresses', () => {
    expect(publicUrl('https://www.bbcgoodfood.com/recipes/paella')).not.toBeNull()
    for (const bad of [
      'ftp://example.com/x',
      'http://localhost:8080',
      'http://10.0.0.4/recipe',
      'http://192.168.1.2',
      'http://169.254.169.254/latest',
      'http://intranet/recipe',
      'not a link',
    ])
      expect(publicUrl(bad), bad).toBeNull()
  })

  it('knows YouTube, TikTok and Instagram from a page', () => {
    const kind = (s: string) => linkKind(new URL(s))
    expect(kind('https://youtu.be/abc123')).toBe('youtube')
    expect(kind('https://m.youtube.com/watch?v=abc123')).toBe('youtube')
    expect(kind('https://www.tiktok.com/@cook/video/1')).toBe('tiktok')
    expect(kind('https://www.instagram.com/reel/x/')).toBe('instagram')
    expect(kind('https://www.bbcgoodfood.com/recipes/paella')).toBe('page')
    expect(youtubeId(new URL('https://youtu.be/abc123?t=4'))).toBe('abc123')
    expect(youtubeId(new URL('https://www.youtube.com/shorts/xyz_9'))).toBe('xyz_9')
    expect(youtubeId(new URL('https://www.youtube.com/watch?v=v1d'))).toBe('v1d')
  })
})

describe('reading a page (RCP-014 1)', () => {
  const html = `<html><head><title>Paella | Food site</title>
    <meta property="og:image" content="https://example.com/og.jpg">
    <script type="application/ld+json">{"@context":"https://schema.org","@graph":[
      {"@type":"WebPage","name":"x"},
      {"@type":["Recipe"],"name":"Paella","image":["https://example.com/paella.jpg"],
       "recipeIngredient":["200g chorizo"],"review":[{"reviewBody":"Lovely!"}]}]}</script>
    <script>var tracking = 1</script><style>.x{}</style></head>
    <body><nav>Home · Recipes</nav><h1>Paella</h1><p>Heat the oil &amp; fry the chorizo for 5&nbsp;minutes.</p>
    <footer>© Food site</footer></body></html>`

  it('takes the structured recipe, the readable text and the picture, not the clutter', () => {
    const page = readPage(html)
    expect(page.hasRecipe).toBe(true)
    expect(page.image).toBe('https://example.com/paella.jpg')
    expect(page.text).toContain('"recipeIngredient":["200g chorizo"]')
    expect(page.text).toContain('Heat the oil & fry the chorizo for 5 minutes.')
    expect(page.text).not.toMatch(/tracking|Lovely|Home · Recipes|© Food site/)
  })

  it('says a page with too little on it is too little', async () => {
    const fetch: Fetch = async () => new Response('<html><body><p>Not found</p></body></html>')
    await expect(readSource(fetch, 'https://example.com/gone')).rejects.toEqual(
      new Refused('too_little'),
    )
  })

  it('a YouTube link is given as video', async () => {
    const fetch: Fetch = async () => Response.json({ title: 'Easy paella', author_name: 'Cook' })
    const source = await readSource(fetch, 'https://youtu.be/abc123')
    expect(source.video).toBe('https://www.youtube.com/watch?v=abc123')
    expect(source.text).toContain('Easy paella')
  })
})

describe('the prompt (ADR-0054)', () => {
  it('names the Pantry by reference, never by id, and carries my lists', () => {
    expect(pantryList(['Salt', 'Onion'])).toContain('- P1 Salt\n- P2 Onion')
    const input = importInput(
      { pantry: ['Salt'], categories: ['Dinner'], cuisines: [], proteins: [], carbs: [] },
      'THE PAGE',
    )
    expect(input).toContain('Categories:\n- Dinner')
    expect(input).toContain('Cuisines: (none yet — suggest one)')
    expect(input.endsWith('THE PAGE')).toBe(true)
  })

  it('requires every property, as v1 learned', () => {
    const recipe = RESPONSE_SCHEMA.properties.recipes.items
    expect(recipe.required.sort()).toEqual(Object.keys(recipe.properties).sort())
    const line = recipe.properties.ingredients.items
    expect(line.required.sort()).toEqual(Object.keys(line.properties).sort())
  })
})

describe('checking the answer (RCP-014 1, 8)', () => {
  it('matches lines to the Pantry, suggests new ones, and drops omitted ones', () => {
    const [recipe] = parseRecipes(
      answer([
        ingredient({ outcome: 'matched', pantryRef: 'P2', name: 'Onion', amount: '1' }),
        // A reference that isn't one: found by name.
        ingredient({ outcome: 'matched', pantryRef: 'P99', name: 'salt' }),
        // "New", but the Pantry has it.
        ingredient({ name: 'chorizo', aisle: 'chilled', amount: '200', unit: 'g' }),
        ingredient({
          name: 'Bomba Rice',
          aisle: 'cupboard',
          amount: '300',
          unit: 'g',
          group: 'For the rice',
        }),
        ingredient({ name: 'Saffron', aisle: null, amount: '1', amountUpper: '0.5', unit: 'tsp' }),
        ingredient({ outcome: 'omitted', sourceLine: 'oil, for greasing' }),
        ingredient({ name: null, sourceLine: '1 1/2 Tbsp' }),
      ]),
      PANTRY,
    )
    expect(recipe!.lines).toEqual([
      expect.objectContaining({ name: 'Onion', pantryId: 'p-onion', qty: 1, aisle: null }),
      expect.objectContaining({ name: 'Salt', pantryId: 'p-salt', qty: null }),
      expect.objectContaining({ name: 'Chorizo', pantryId: 'p-chorizo', qty: 200, unit: 'g' }),
      expect.objectContaining({
        name: 'Bomba Rice',
        pantryId: null,
        aisle: 'cupboard',
        group: 'For the rice',
      }),
      // No aisle given: Cupboard; a range's top below its bottom: dropped.
      expect.objectContaining({ name: 'Saffron', aisle: 'cupboard', qty: 1, qtyMax: null }),
    ])
    expect(recipe!.steps).toEqual(['Dice 1 onion.', 'Fry it for 5 minutes.'])
    expect(recipe).toMatchObject({
      category: 'Dinner',
      cuisine: 'Spanish',
      servings: 4,
      prepMin: 15,
    })
  })

  it('keeps the cuisine the dish is from, never a nearer one from my list (Joe, 26 October)', () => {
    const mine = ['Chinese', 'Italian', 'Jamaican']
    // BBC Good Food's easy chicken curry came in as Chinese.
    expect(cuisineOf('Indian', 'Chinese', mine)).toBe('Indian')
    expect(cuisineOf('chinese', 'Chinese', mine)).toBe('Chinese')
    expect(cuisineOf('middle eastern', null, mine)).toBe('Middle Eastern')
    expect(cuisineOf(null, 'Italian', mine)).toBe('Italian')
  })

  it('is nothing when the source isn’t a recipe', () => {
    expect(parseRecipes(JSON.stringify({ isRecipe: false, recipes: [] }), PANTRY)).toEqual([])
    expect(() => parseRecipes('not json', PANTRY)).toThrow()
  })
})

describe('asking Gemini (ADR-0054)', () => {
  it('falls back to the second model when the first is out of quota, then says so', async () => {
    const asked: string[] = []
    const fetch: Fetch = async (url) => {
      asked.push(url)
      return url.includes('lite')
        ? Response.json({ candidates: [{ content: { parts: [{ text: '{"ok":1}' }] } }] })
        : new Response('quota', { status: 429 })
    }
    const gemini = { key: 'k', models: ['flash', 'flash-lite'] }
    expect(await askGemini(fetch, gemini, { generationConfig: {} })).toBe('{"ok":1}')
    expect(asked).toHaveLength(2)
    const none: Fetch = async () => new Response('quota', { status: 429 })
    await expect(askGemini(none, gemini, { generationConfig: {} })).rejects.toEqual(
      new Refused('quota'),
    )
  })
})

describe('a busy model (ADR-0054)', () => {
  it('the other is asked, then the first once more; all busy is “slow”', async () => {
    const asked: string[] = []
    let free = 2
    const fetch: Fetch = async (url) => {
      asked.push(/models\/([^:]+)/.exec(url)![1]!)
      return free-- > 0
        ? new Response('busy', { status: 503 })
        : Response.json({ candidates: [{ content: { parts: [{ text: 'ok' }] } }] })
    }
    const gemini = { key: 'k', models: ['lite', 'flash'] }
    expect(await askGemini(fetch, gemini, { generationConfig: {} })).toBe('ok')
    expect(asked).toEqual(['lite', 'flash', 'lite'])
    const busy: Fetch = async () => new Response('busy', { status: 503 })
    const waited: number[] = []
    const pause = (ms: number) => Promise.resolve(void waited.push(ms))
    await expect(askGemini(busy, { ...gemini, pause }, { generationConfig: {} })).rejects.toEqual(
      new Refused('slow'),
    )
    expect(waited).toEqual([2000, 5000, 10_000])
  })

  /** What Google says of its free limits, a minute's and a day's. */
  const limit = (per: 'Minute' | 'Day', seconds: number) =>
    JSON.stringify({
      error: {
        code: 429,
        details: [
          { violations: [{ quotaId: `GenerateRequestsPer${per}PerProjectPerModel-FreeTier` }] },
          { retryDelay: `${seconds}s` },
        ],
      },
    })

  it('past its number a minute, it is asked again when Google says, not given up on', async () => {
    const waited: number[] = []
    const pause = (ms: number) => Promise.resolve(void waited.push(ms))
    let limited = 1
    const fetch: Fetch = async (url) =>
      url.includes('flash')
        ? new Response('busy', { status: 503 })
        : limited-- > 0
          ? new Response(limit('Minute', 12), { status: 429 })
          : Response.json({ candidates: [{ content: { parts: [{ text: 'ok' }] } }] })
    const gemini = { key: 'k', models: ['lite', 'flash'], pause }
    expect(await askGemini(fetch, gemini, { generationConfig: {} })).toBe('ok')
    // The other may be free sooner, so it isn't waited for in full at first.
    expect(waited[0]).toBe(2000)
  })

  it('a minute’s limit is never said to be the day’s; the day’s isn’t waited for', async () => {
    const pause = vi.fn(() => Promise.resolve())
    const gemini = { key: 'k', models: ['lite'], pause }
    const all =
      (said: string): Fetch =>
      async () =>
        new Response(said, { status: 429 })
    await expect(
      askGemini(all(limit('Minute', 12)), gemini, { generationConfig: {} }),
    ).rejects.toEqual(new Refused('slow'))
    expect(pause).toHaveBeenCalledWith(12_500)
    pause.mockClear()
    await expect(
      askGemini(all(limit('Day', 40)), gemini, { generationConfig: {} }),
    ).rejects.toEqual(new Refused('quota'))
    expect(pause).not.toHaveBeenCalled()
  })

  it('isn’t waited for past the time there is', async () => {
    const pause = vi.fn(() => Promise.resolve())
    const busy: Fetch = async () => new Response('busy', { status: 503 })
    await expect(
      askGemini(busy, { key: 'k', models: ['lite'], pause }, { generationConfig: {} }, 4000),
    ).rejects.toEqual(new Refused('slow'))
    expect(pause).not.toHaveBeenCalled()
  })
})

describe('thinking little, and not too long (ADR-0054)', () => {
  it('asks for little thinking in whichever words the model takes', async () => {
    const sent: unknown[] = []
    const fetch: Fetch = async (_url, init) => {
      const body = JSON.parse(String(init?.body)) as { generationConfig: Record<string, unknown> }
      sent.push(body.generationConfig.thinkingConfig)
      return 'thinkingLevel' in (body.generationConfig.thinkingConfig as object)
        ? new Response('thinking_level is not supported by this model', { status: 400 })
        : Response.json({
            candidates: [
              { content: { parts: [{ text: 'thought', thought: true }, { text: '{}' }] } },
            ],
          })
    }
    expect(await askGemini(fetch, { key: 'k', models: ['flash'] }, { generationConfig: {} })).toBe(
      '{}',
    )
    expect(sent).toEqual([{ thinkingLevel: 'low' }, { thinkingBudget: 0 }])
  })

  it('says it was too slow rather than waiting past the function’s limit', async () => {
    const fetch: Fetch = (_url, init) =>
      new Promise((_resolve, reject) =>
        init?.signal?.addEventListener('abort', () => reject(init.signal!.reason)),
      )
    await expect(
      askGemini(fetch, { key: 'k', models: ['flash'] }, { generationConfig: {} }, 20),
    ).rejects.toEqual(new Refused('slow'))
  })
})

describe('recipe.import (RCP-014)', () => {
  const page = `<html><body><h1>Paella</h1><p>${'Fry the chorizo and onion, add the rice. '.repeat(12)}</p></body></html>`
  const deps = (over: Partial<ImportDeps> = {}): ImportDeps => ({
    fetch: async (url) =>
      url.includes('generativelanguage')
        ? Response.json({
            candidates: [
              {
                content: {
                  parts: [
                    {
                      text: answer([
                        ingredient({ outcome: 'matched', pantryRef: 'P3', name: 'Chorizo' }),
                      ]),
                    },
                  ],
                },
              },
            ],
          })
        : new Response(page),
    gemini: { key: 'k', models: ['flash'] },
    vocabulary: async () => ({
      pantry: PANTRY,
      lists: { categories: [], cuisines: [], proteins: [], carbs: [] },
    }),
    take: async () => 29,
    ...over,
  })

  it('reads the page, takes a use, and answers the recipe', async () => {
    const result = await importRecipe(deps(), 'https://example.com/paella')
    expect(result).toMatchObject({ ok: true, left: 29, photo: null })
    expect(result.ok && result.recipes[0]!.lines[0]!.pantryId).toBe('p-chorizo')
  })

  it('takes no use when the page can’t be read, and none is left to take', async () => {
    let taken = 0
    const take = async () => (taken++, null)
    await expect(importRecipe(deps({ take }), 'http://localhost/x')).rejects.toEqual(
      new Refused('bad_link'),
    )
    expect(taken).toBe(0)
    await expect(importRecipe(deps({ take }), 'https://example.com/paella')).rejects.toEqual(
      new Refused('allowance'),
    )
  })
})

describe('recipe.fill_lines (RCP-007 5)', () => {
  it('sends the method, references as their names, and answers its lines', async () => {
    const sent: string[] = []
    const fetch: Fetch = async (_url, init) => {
      sent.push(String(init?.body))
      return Response.json({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    ingredients: [
                      ingredient({
                        outcome: 'matched',
                        pantryRef: 'P2',
                        name: 'Onion',
                        amount: '1',
                      }),
                      ingredient({ name: 'Katsu Sauce', aisle: 'cupboard' }),
                    ],
                  }),
                },
              ],
            },
          },
        ],
      })
    }
    const result = await fillLines(
      {
        fetch,
        gemini: { key: 'k', models: ['flash'] },
        vocabulary: async () => ({
          pantry: PANTRY,
          lists: { categories: [], cuisines: [], proteins: [], carbs: [] },
        }),
        take: async () => 28,
      },
      ['Fry 1 onion.', 'Pour over the @[Katsu sauce](01990000-0000-7000-8000-000000000411).'],
    )
    expect(sent[0]).toContain('1. Fry 1 onion.\\n2. Pour over the Katsu sauce.')
    expect(sent[0]).not.toContain('01990000')
    expect(result).toMatchObject({ ok: true, left: 28 })
    expect(result.ok && result.lines.map((l) => [l.name, l.pantryId])).toEqual([
      ['Onion', 'p-onion'],
      ['Katsu Sauce', null],
    ])
  })

  it('an empty method asks nothing', async () => {
    let taken = 0
    const result = await fillLines(
      {
        fetch: async () => new Response(''),
        gemini: { key: 'k', models: ['flash'] },
        vocabulary: async () => ({
          pantry: [],
          lists: { categories: [], cuisines: [], proteins: [], carbs: [] },
        }),
        take: async () => (taken++, 1),
      },
      ['  '],
    )
    expect(result).toEqual({ ok: false, reason: 'not_recipe' })
    expect(taken).toBe(0)
  })
})

describe('meal.ingredients (MPL-006 2)', () => {
  const page = `<html><body><h1>Pancakes</h1><p>${'Whisk the flour, eggs and milk. '.repeat(12)}</p></body></html>`
  const answering =
    (body: unknown): Fetch =>
    async (url) =>
      url.includes('generativelanguage')
        ? Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify(body) }] } }] })
        : new Response(page)
  const deps = (fetch: Fetch): ImportDeps => ({
    fetch,
    gemini: { key: 'k', models: ['flash'] },
    vocabulary: async () => ({
      pantry: PANTRY,
      lists: { categories: [], cuisines: [], proteins: [], carbs: [] },
    }),
    take: async () => 27,
  })

  it('answers the first recipe’s lines and servings only', async () => {
    const result = await mealIngredients(
      deps(
        answering({
          isRecipe: true,
          recipes: [
            {
              name: 'Pancakes',
              servings: 4,
              ingredients: [
                ingredient({ name: 'Plain Flour', aisle: 'cupboard', amount: '100', unit: 'g' }),
              ],
            },
            { name: 'Syrup', servings: 2, ingredients: [ingredient({ name: 'Sugar' })] },
          ],
        }),
      ),
      'https://example.com/pancakes',
    )
    expect(result).toMatchObject({ ok: true, servings: 4, left: 27 })
    expect(result.ok && result.lines.map((l) => l.name)).toEqual(['Plain Flour'])
  })

  it('a page that isn’t a recipe gives nothing', async () => {
    expect(
      await mealIngredients(
        deps(answering({ isRecipe: false, recipes: [] })),
        'https://example.com/x',
      ),
    ).toEqual({ ok: false, reason: 'not_recipe' })
  })
})

describe('link previews (MPL-006 6)', () => {
  const png = new Uint8Array([137, 80, 78, 71])
  const site =
    (html: string): Fetch =>
    async (url) =>
      url.endsWith('.png')
        ? new Response(png, { headers: { 'content-type': 'image/png' } })
        : new Response(html)

  it('a page’s picture, as a data URL', async () => {
    const html = '<html><head><meta property="og:image" content="/pancakes.png"></head></html>'
    expect(await linkPicture(site(html), 'https://example.com/pancakes')).toBe(
      'data:image/png;base64,iVBORw==',
    )
  })

  it('nothing for a page without one, or a link that isn’t public', async () => {
    expect(await linkPicture(site('<html></html>'), 'https://example.com/x')).toBeNull()
    expect(await linkPicture(site(''), 'http://localhost/x')).toBeNull()
  })
})

describe('following a link’s redirects', () => {
  const redirect = (to: string) => new Response(null, { status: 302, headers: { location: to } })

  it('follows a public redirect, checking each address', async () => {
    const asked: string[] = []
    const fetch: Fetch = async (url) => {
      asked.push(url)
      return url.includes('/old') ? redirect('/new') : new Response('<html>ok</html>')
    }
    const res = await fetchPublic(fetch, 'https://example.com/old', {})
    expect(await res.text()).toBe('<html>ok</html>')
    expect(asked).toEqual(['https://example.com/old', 'https://example.com/new'])
  })

  it('never on to an address inside a network or this machine', async () => {
    const asked: string[] = []
    const fetch: Fetch = async (url) => {
      asked.push(url)
      return redirect('http://169.254.169.254/latest/meta-data')
    }
    await expect(fetchPublic(fetch, 'https://example.com/x', {})).rejects.toThrow('unreachable')
    expect(asked).toEqual(['https://example.com/x'])
    expect(await linkPreview(fetch, 'https://example.com/x')).toEqual({ name: null, photo: null })
  })

  it('gives up after five redirects', async () => {
    let n = 0
    const fetch: Fetch = async () => redirect(`https://example.com/${++n}`)
    await expect(fetchPublic(fetch, 'https://example.com/0', {})).rejects.toThrow('unreachable')
    expect(n).toBe(6)
  })
})

describe('RCP-003 1: a shared link’s name', () => {
  it('a caption’s first line, its hashtags and mentions dropped', () => {
    expect(ideaName('Crispy chilli beef noodles 🔥 #recipe #fyp @chefjack\nIngredients: …')).toBe(
      'Crispy chilli beef noodles 🔥',
    )
    expect(ideaName('Best pancakes | BBC Good Food')).toBe('Best pancakes')
    expect(ideaName('Fish &amp; chips')).toBe('Fish & chips')
    expect(ideaName('#fyp #food')).toBeNull()
    expect(ideaName(`${'word '.repeat(30)}`)!.length).toBeLessThanOrEqual(80)
  })

  it('a page’s Open Graph title with its picture', async () => {
    const html =
      '<html><head><meta property="og:title" content="Pancakes | Site"><meta property="og:image" content="/p.png"></head></html>'
    const fetch: Fetch = async (url) =>
      url.endsWith('.png')
        ? new Response(new Uint8Array([137, 80, 78, 71]), {
            headers: { 'content-type': 'image/png' },
          })
        : new Response(html)
    expect(await linkPreview(fetch, 'https://example.com/pancakes')).toEqual({
      name: 'Pancakes',
      photo: 'data:image/png;base64,iVBORw==',
    })
  })
})

describe('Fill from method adds up an ingredient named again (Joe, 16 November)', () => {
  const line = (over: Partial<ImportedLine>): ImportedLine => ({
    group: null,
    name: 'Olive Oil',
    pantryId: 'p-oil',
    aisle: null,
    defaultUnit: null,
    qty: null,
    qtyMax: null,
    approx: false,
    unit: null,
    ...over,
  })

  it('adds up the same unit, and units of one kind', () => {
    expect(
      mergeRepeats([
        line({ qty: 1, unit: 'tsp' }),
        line({ name: 'Onion', pantryId: 'p-onion', qty: 1 }),
        line({ qty: 2, unit: 'tbsp' }),
      ]).map((l) => [l.name, l.qty, l.unit]),
    ).toEqual([
      ['Olive Oil', 7, 'tsp'],
      ['Onion', 1, null],
    ])
    expect(
      mergeRepeats([line({ qty: 1, unit: 'tbsp' }), line({ qty: 1.5, unit: 'tbsp' })])[0],
    ).toMatchObject({ qty: 2.5, unit: 'tbsp' })
    expect(
      mergeRepeats([
        line({ pantryId: null, name: 'Rice', qty: 500, unit: 'g' }),
        line({ pantryId: null, name: 'rice', qty: 1, unit: 'kg' }),
      ])[0],
    ).toMatchObject({ qty: 1.5, unit: 'kg' })
    expect(
      mergeRepeats([line({ qty: 1, qtyMax: 2, unit: 'tsp' }), line({ qty: 1, unit: 'tsp' })])[0],
    ).toMatchObject({ qty: 2, qtyMax: 3 })
  })

  it('keeps a part made separately, and amounts that cannot be added, apart', () => {
    expect(
      mergeRepeats([
        line({ group: 'For the marinade', qty: 1, unit: 'tbsp' }),
        line({ group: 'For the sauce', qty: 2, unit: 'tbsp' }),
      ]),
    ).toHaveLength(2)
    expect(mergeRepeats([line({ qty: 2 }), line({ qty: 200, unit: 'g' })])).toHaveLength(2)
  })

  it('an unmeasured mention makes a measured one approximate', () => {
    expect(mergeRepeats([line({}), line({ qty: 1, unit: 'tsp' })])).toEqual([
      line({ qty: 1, unit: 'tsp', approx: true }),
    ])
    expect(mergeRepeats([line({}), line({})])).toEqual([line({})])
  })
})
