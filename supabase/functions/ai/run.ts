/**
 * The AI service's work (ADR-0054), apart from Deno so it can be tested:
 * reading a link, asking Gemini, and checking what comes back.
 */
import type {
  AiRefusal,
  FillAnswer,
  ImportAnswer,
  MealAnswer,
  ImportedRecipe,
} from '../../../packages/food/src/imported.ts'
import {
  fillInput,
  importInput,
  mealInput,
  PROMPT_VERSION,
  SYSTEM_INSTRUCTION,
  type Vocabulary,
} from './rules.ts'
import {
  LINES_SCHEMA,
  MEAL_SCHEMA,
  mergeRepeats,
  parseLines,
  parseMealLines,
  parseRecipes,
  RESPONSE_SCHEMA,
  ValidationError,
  type PantryEntry,
} from './schema.ts'

export type Fetch = (input: string, init?: RequestInit) => Promise<Response>

/** A refusal said back to the app, rather than a failure. */
export class Refused extends Error {
  readonly reason: AiRefusal
  constructor(reason: AiRefusal) {
    super(reason)
    this.reason = reason
  }
}

// ---------------------------------------------------------------------------
// Links

export type LinkKind = 'youtube' | 'tiktok' | 'instagram' | 'page'

/** A public web address, never one inside a network or this machine. */
export function publicUrl(link: string): URL | null {
  let url: URL
  try {
    url = new URL(link.trim())
  } catch {
    return null
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
  const host = url.hostname.toLowerCase()
  if (
    host === 'localhost' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    !host.includes('.') ||
    /^\[/.test(host) ||
    /^(0|10|127|169\.254|192\.168|172\.(1[6-9]|2\d|3[01]))\./.test(host)
  ) {
    return null
  }
  return url
}

export function linkKind(url: URL): LinkKind {
  const host = url.hostname.replace(/^(www|m)\./, '')
  if (host === 'youtu.be' || host === 'youtube.com' || host.endsWith('.youtube.com'))
    return 'youtube'
  if (host === 'tiktok.com' || host.endsWith('.tiktok.com')) return 'tiktok'
  if (host === 'instagram.com') return 'instagram'
  return 'page'
}

/** A YouTube link's video id, from watch, youtu.be, shorts or embed links. */
export function youtubeId(url: URL): string | null {
  if (url.hostname.endsWith('youtu.be')) return url.pathname.slice(1).split('/')[0] || null
  return (
    url.searchParams.get('v') ?? /^\/(shorts|embed|live)\/([\w-]+)/.exec(url.pathname)?.[2] ?? null
  )
}

// ---------------------------------------------------------------------------
// Pages

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  frac12: '½',
  frac14: '¼',
  frac34: '¾',
  deg: '°',
  ndash: '–',
  mdash: '—',
  rsquo: '’',
  lsquo: '‘',
  rdquo: '”',
  ldquo: '“',
  hellip: '…',
}

export function decodeEntities(text: string): string {
  return text.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (whole, code: string) => {
    if (code[0] === '#') {
      const n = code[1]?.toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : Number(code.slice(1))
      return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : whole
    }
    return ENTITIES[code.toLowerCase()] ?? whole
  })
}

function meta(html: string, name: string): string | null {
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
    const key = /\b(?:property|name)\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1]
    if (key?.toLowerCase() !== name) continue
    const content = /\bcontent\s*=\s*["']([^"']*)["']/i.exec(tag)?.[1]
    if (content) return decodeEntities(content).trim()
  }
  return null
}

function isRecipeNode(node: unknown): node is Record<string, unknown> {
  if (!node || typeof node !== 'object') return false
  const type = (node as Record<string, unknown>)['@type']
  return type === 'Recipe' || (Array.isArray(type) && type.includes('Recipe'))
}

/** Every schema.org Recipe in a page's JSON-LD, however it is nested. */
export function jsonLdRecipes(html: string): Record<string, unknown>[] {
  const found: Record<string, unknown>[] = []
  const visit = (node: unknown) => {
    if (Array.isArray(node)) node.forEach(visit)
    else if (isRecipeNode(node)) found.push(node)
    else if (node && typeof node === 'object') {
      const graph = (node as Record<string, unknown>)['@graph']
      if (graph) visit(graph)
    }
  }
  const scripts = html.matchAll(
    /<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
  )
  for (const [, body] of scripts) {
    try {
      visit(JSON.parse(body!.trim()))
    } catch {
      // A broken block is skipped; the page's text still goes.
    }
  }
  // Reviews and ratings are long and say nothing about cooking.
  return found.map(
    ({ review, aggregateRating, ...rest }) => (void review, void aggregateRating, rest),
  )
}

function imageOf(recipe: Record<string, unknown> | undefined): string | null {
  const image = recipe?.image
  const first = Array.isArray(image) ? image[0] : image
  if (typeof first === 'string') return first
  if (first && typeof first === 'object' && typeof (first as { url?: unknown }).url === 'string')
    return (first as { url: string }).url
  return null
}

/** A page's readable text: no scripts, styles, menus or footers; blocks on lines of their own. */
export function readableText(html: string): string {
  const text = html
    .replace(
      /<(script|style|noscript|svg|template|iframe|head|nav|footer|form)\b[\s\S]*?<\/\1>/gi,
      ' ',
    )
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(br|\/p|\/div|\/li|\/h\d|\/tr|\/section|\/article|li|h\d)\b[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
  return decodeEntities(text)
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n')
}

/** What a page says about a recipe, for the model, and its picture. */
export function readPage(html: string): { text: string; image: string | null; hasRecipe: boolean } {
  const recipes = jsonLdRecipes(html)
  const title = meta(html, 'og:title') ?? /<title[^>]*>([^<]*)<\/title>/i.exec(html)?.[1]?.trim()
  const parts = [
    title ? `Title: ${decodeEntities(title)}` : '',
    recipes.length > 0
      ? `Structured recipe data:\n${JSON.stringify(recipes).slice(0, 20_000)}`
      : '',
    // With structured data the text only adds notes and tips: less of it,
    // so the model answers sooner.
    `The page's text:\n${readableText(html).slice(0, recipes.length > 0 ? 12_000 : 30_000)}`,
  ]
  return {
    text: parts.filter(Boolean).join('\n\n'),
    image: imageOf(recipes[0]) ?? meta(html, 'og:image'),
    hasRecipe: recipes.length > 0,
  }
}

const BROWSER = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36',
  'Accept-Language': 'en-GB,en;q=0.9',
}

/** The most redirects followed for one link. */
const MAX_REDIRECTS = 5

/**
 * Fetches a public address, following redirects one at a time so each one
 * is checked too: a public page mustn't send the request on to an address
 * inside a network or this machine.
 */
export async function fetchPublic(
  fetch: Fetch,
  link: string,
  init: RequestInit,
): Promise<Response> {
  let url = publicUrl(link)
  for (let hop = 0; url; hop++) {
    const res = await fetch(url.href, { ...init, redirect: 'manual' })
    const to = res.status >= 300 && res.status < 400 ? res.headers.get('location') : null
    if (!to) return res
    if (hop >= MAX_REDIRECTS) break
    try {
      url = publicUrl(new URL(to, url).href)
    } catch {
      url = null
    }
  }
  throw new Refused('unreachable')
}

export async function fetchText(fetch: Fetch, url: string, accept = 'text/html'): Promise<string> {
  const res = await fetchPublic(fetch, url, {
    headers: { ...BROWSER, Accept: accept },
    signal: AbortSignal.timeout(15_000),
  })
  if (!res.ok) throw new Refused('unreachable')
  return (await res.text()).slice(0, 3_000_000)
}

/** What the model is given to read: text, and for YouTube the video itself. */
export interface Source {
  text: string
  video: string | null
  image: string | null
}

/** Reads a link (ADR-0054): a page, a YouTube video, or a TikTok or Instagram post. */
export async function readSource(fetch: Fetch, link: string): Promise<Source> {
  const url = publicUrl(link)
  if (!url) throw new Refused('bad_link')
  const kind = linkKind(url)

  if (kind === 'youtube') {
    const id = youtubeId(url)
    if (!id) throw new Refused('bad_link')
    const watch = `https://www.youtube.com/watch?v=${id}`
    const embed = await fetchText(
      fetch,
      `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(watch)}`,
      'application/json',
    )
      .then((t) => JSON.parse(t) as { title?: string; author_name?: string })
      .catch(() => ({}) as { title?: string; author_name?: string })
    return {
      text: `A YouTube video${embed.title ? `: "${embed.title}"` : ''}${embed.author_name ? ` by ${embed.author_name}` : ''}. Watch it, and listen to it, for the recipe.`,
      video: watch,
      image: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    }
  }

  if (kind === 'tiktok') {
    const embed = (await fetchText(
      fetch,
      `https://www.tiktok.com/oembed?url=${encodeURIComponent(url.href)}`,
      'application/json',
    )
      .then((t) => JSON.parse(t))
      .catch(() => ({}))) as { title?: string; author_name?: string; thumbnail_url?: string }
    const text = (embed.title ?? '').trim()
    if (text.length < 80) throw new Refused('too_little')
    return {
      text: `A TikTok video's caption${embed.author_name ? ` by ${embed.author_name}` : ''}:\n${text}`,
      video: null,
      image: embed.thumbnail_url ?? null,
    }
  }

  const html = await fetchText(fetch, url.href).catch((e) => {
    throw e instanceof Refused ? e : new Refused('unreachable')
  })
  if (kind === 'instagram') {
    const text = meta(html, 'og:description') ?? meta(html, 'description') ?? ''
    if (text.length < 80) throw new Refused('too_little')
    return {
      text: `An Instagram post's caption:\n${text}`,
      video: null,
      image: meta(html, 'og:image'),
    }
  }
  const page = readPage(html)
  if (!page.hasRecipe && page.text.length < 300) throw new Refused('too_little')
  return { text: page.text, video: null, image: page.image }
}

/** A picture as a data URL, for the device to make small, or nothing. */
export async function pictureOf(
  fetch: Fetch,
  link: string | null,
  base: string,
): Promise<string | null> {
  if (!link) return null
  try {
    const res = await fetchPublic(fetch, new URL(link, base).href, {
      headers: BROWSER,
      signal: AbortSignal.timeout(10_000),
    })
    const type = res.headers.get('content-type') ?? ''
    if (!res.ok || !type.startsWith('image/')) return null
    const bytes = new Uint8Array(await res.arrayBuffer())
    if (bytes.length > 4_000_000) return null
    let binary = ''
    for (let i = 0; i < bytes.length; i += 0x8000)
      binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
    return `data:${type.split(';')[0]};base64,${btoa(binary)}`
  } catch {
    return null
  }
}

// ---------------------------------------------------------------------------
// Gemini

export interface Gemini {
  key: string
  /** The free Flash-Lite model, then its fallback when the first is busy or out of quota. */
  models: readonly string[]
  /** Waits between goes; tests don't. */
  pause?: (ms: number) => Promise<void>
}

/** The request for one task: the system instruction, the input, the video, JSON to the schema. */
export function geminiBody(input: string, video: string | null, schema: unknown) {
  return {
    systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
    contents: [
      {
        role: 'user',
        parts: [...(video ? [{ fileData: { fileUri: video } }] : []), { text: input }],
      },
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      responseJsonSchema: schema,
      temperature: 0.2,
    },
  }
}

/**
 * How little to think, in each model family's words: Gemini 3's level, then
 * 2.5's budget, then the model's own default. A model refusing one (400,
 * naming thinking) is asked with the next. Thinking is most of the wait.
 */
const THINKING: readonly (Record<string, unknown> | null)[] = [
  { thinkingLevel: 'low' },
  { thinkingBudget: 0 },
  null,
]

/** The longest one answer may take: the function must reply before its own limit. */
export const GEMINI_TIMEOUT = 100_000
/** The longest one model is waited for while another may still be asked. */
const ONE_TRY = 40_000

/** A part of what Gemini answers: words, or a function it calls (Chat, ADR-0073). */
export interface GeminiPart {
  text?: string
  thought?: boolean
  functionCall?: { name: string; args?: Record<string, unknown>; id?: string }
  [more: string]: unknown
}

/** The answer as text: JSON for the recipe tasks. */
export async function askGemini(
  fetch: Fetch,
  gemini: Gemini,
  body: { generationConfig: Record<string, unknown> },
  timeout = GEMINI_TIMEOUT,
): Promise<string> {
  const parts = await askGeminiParts(fetch, gemini, body, timeout)
  const text = parts
    .filter((p) => !p.thought)
    .map((p) => p.text ?? '')
    .join('')
  if (!text) throw new ValidationError('The AI gave no answer')
  return text
}

/** Between goes at models that were all busy, in ms. */
const PAUSES = [2000, 5000, 10_000]
/** The longest Google is waited for when it says when to ask again. */
const LONGEST_PAUSE = 35_000

/**
 * What a 429 means: so many a minute, and how long to wait, or the day's all
 * used. Google says which in its details; saying nothing, it is the day's.
 */
export function pauseOf(said: string): number | null {
  if (/PerDay/i.test(said) || !/PerMinute|retryDelay/i.test(said)) return null
  const seconds = Number(/"retryDelay":\s*"([\d.]+)s"/.exec(said)?.[1] ?? 10)
  return Math.ceil(seconds * 1000) + 500
}

/**
 * Asks each model in turn until one answers: out of quota (429) or busy
 * (503) or slow, the next is tried, and then the first once more. All busy, or
 * past their number a minute, they are waited for and asked again while there
 * is time. All out of the day's quota is `quota`; anything else is `slow`.
 */
export async function askGeminiParts(
  fetch: Fetch,
  gemini: Gemini,
  body: { generationConfig: Record<string, unknown> },
  timeout = GEMINI_TIMEOUT,
): Promise<GeminiPart[]> {
  const until = Date.now() + timeout
  const pause = gemini.pause ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)))
  let busy = false
  let lastStatus = 0
  const spent = new Set<string>()
  /** How long each must be left, this time round. */
  const rest = new Map<string, number>()
  for (let round = 0; ; round++) {
    const tries =
      round === 0 && gemini.models.length > 1
        ? [...gemini.models, gemini.models[0]!]
        : gemini.models
    rest.clear()
    for (const [n, model] of tries.entries()) {
      if (spent.has(model) || rest.has(model)) continue
      const last = n === tries.length - 1
      for (const thinking of THINKING) {
        const started = Date.now()
        const generationConfig = thinking
          ? { ...body.generationConfig, thinkingConfig: thinking }
          : body.generationConfig
        let res: Response
        try {
          res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'x-goog-api-key': gemini.key },
              body: JSON.stringify({ ...body, generationConfig }),
              signal: AbortSignal.timeout(
                Math.max(1, last ? until - Date.now() : Math.min(ONE_TRY, until - Date.now())),
              ),
            },
          )
        } catch (e) {
          if (e instanceof Error && (e.name === 'TimeoutError' || e.name === 'AbortError')) {
            if (last || Date.now() >= until) throw new Refused('slow')
            console.log('ai: gemini', model, 'slow')
            busy = true
            break
          }
          throw e
        }
        console.log(
          'ai: gemini',
          model,
          JSON.stringify(thinking),
          res.status,
          Date.now() - started,
          'ms',
        )
        if (res.ok) {
          const data = (await res.json()) as {
            candidates?: { content?: { parts?: GeminiPart[] } }[]
          }
          return data.candidates?.[0]?.content?.parts ?? []
        }
        lastStatus = res.status
        const said = await res.text()
        if (res.status === 400 && /think/i.test(said)) continue
        if (res.status === 429) {
          const wait = pauseOf(said)
          if (wait === null) spent.add(model)
          else {
            busy = true
            rest.set(model, wait)
          }
        } else if (res.status === 404) spent.add(model)
        else if (res.status === 503) busy = true
        else throw new Error(`Gemini ${model}: ${res.status} ${said.slice(0, 300)}`)
        break
      }
    }
    const left = gemini.models.filter((m) => !spent.has(m))
    const wait = Math.max(PAUSES[round] ?? Infinity, Math.min(...left.map((m) => rest.get(m) ?? 0)))
    if (left.length === 0 || wait > LONGEST_PAUSE || Date.now() + wait + 5000 > until) break
    console.log('ai: gemini busy, waiting', wait, 'ms')
    await pause(wait)
  }
  if (busy) throw new Refused('slow')
  if (lastStatus === 429) throw new Refused('quota')
  throw new Error(`Gemini: ${lastStatus}`)
}

// ---------------------------------------------------------------------------
// Tasks

export interface ImportDeps {
  fetch: Fetch
  gemini: Gemini
  /** The Pantry's ingredients and my lists, read as me. */
  vocabulary: () => Promise<{ pantry: PantryEntry[]; lists: Omit<Vocabulary, 'pantry'> }>
  /** Takes one of today's uses: what's left after, or null when none was. */
  take: (task: string, details: Record<string, unknown>) => Promise<number | null>
}

/** `recipe.import` (RCP-014): a link read, written up in Joe's style, checked. */
export async function importRecipe(deps: ImportDeps, link: string): Promise<ImportAnswer> {
  const source = await readSource(deps.fetch, link)
  const { pantry, lists } = await deps.vocabulary()
  const left = await deps.take('recipe.import', { prompt: PROMPT_VERSION })
  if (left === null) throw new Refused('allowance')
  const input = importInput({ ...lists, pantry: pantry.map((p) => p.name) }, source.text)
  const [text, photo] = await Promise.all([
    askGemini(deps.fetch, deps.gemini, geminiBody(input, source.video, RESPONSE_SCHEMA)),
    pictureOf(deps.fetch, source.image, link),
  ])
  const recipes: ImportedRecipe[] = parseRecipes(text, pantry, lists.cuisines)
  if (recipes.length === 0) return { ok: false, reason: 'not_recipe' }
  return { ok: true, recipes, photo, left }
}

/**
 * `recipe.fill_lines` (RCP-007 5): the ingredients a method uses. The
 * method is sent, and only when I ask (ADR-0054, Joe, 23 October); "@"
 * references go as the names they show.
 */
export async function fillLines(deps: ImportDeps, steps: unknown): Promise<FillAnswer> {
  const method = (Array.isArray(steps) ? steps : [])
    .filter((s): s is string => typeof s === 'string')
    .map((s) => s.replace(/@\[([^\]]+)\]\([^)]*\)/g, '$1').trim())
    .filter(Boolean)
    .slice(0, 100)
  if (method.length === 0) return { ok: false, reason: 'not_recipe' }
  const { pantry } = await deps.vocabulary()
  const left = await deps.take('recipe.fill_lines', { prompt: PROMPT_VERSION })
  if (left === null) throw new Refused('allowance')
  const text = await askGemini(
    deps.fetch,
    deps.gemini,
    geminiBody(
      fillInput(
        pantry.map((p) => p.name),
        method,
      ),
      null,
      LINES_SCHEMA,
    ),
  )
  return { ok: true, lines: mergeRepeats(parseLines(text, pantry)), left }
}

/**
 * `meal.ingredients` (MPL-006 2): a link's ingredients and servings for a
 * typed Meal, nothing else; of a page of several recipes, the first.
 */
export async function mealIngredients(deps: ImportDeps, link: string): Promise<MealAnswer> {
  const source = await readSource(deps.fetch, link)
  const { pantry } = await deps.vocabulary()
  const left = await deps.take('meal.ingredients', { prompt: PROMPT_VERSION })
  if (left === null) throw new Refused('allowance')
  const text = await askGemini(
    deps.fetch,
    deps.gemini,
    geminiBody(
      mealInput(
        pantry.map((p) => p.name),
        source.text,
      ),
      source.video,
      MEAL_SCHEMA,
    ),
  )
  const read = parseMealLines(text, pantry)
  return read ? { ok: true, ...read, left } : { ok: false, reason: 'not_recipe' }
}

// ---------------------------------------------------------------------------
// Link previews (ADR-0054's link-preview): no AI, nothing counted

/**
 * A shared post's or page's title as an Idea's name (RCP-003 1): its first
 * line, its hashtags and mentions dropped, a site's name after " | " too,
 * cut at a word to 80 characters. Nothing when nothing is left.
 */
export function ideaName(raw: string | null | undefined): string | null {
  if (!raw) return null
  const first =
    decodeEntities(raw)
      .split(/\n/)
      .map((l) => l.replace(/[#@][\p{L}\p{N}_.]+/gu, '').trim())
      .find(Boolean) ?? ''
  const name = first.split(' | ')[0]!.replace(/\s+/g, ' ').trim()
  if (!name) return null
  if (name.length <= 80) return name
  const cut = name.slice(0, 80)
  return cut.slice(0, cut.lastIndexOf(' ') > 40 ? cut.lastIndexOf(' ') : 80).trim()
}

/**
 * A link's name and picture (MPL-006 6, RCP-003 1; a Note's link by its
 * name, NTE-013): a YouTube video's title
 * and thumbnail, a TikTok's caption and thumbnail, or a page's Open Graph
 * title and recipe or Open Graph picture, the picture as a data URL.
 * Nothing of either when there is none or it can't be read.
 */
export async function linkPreview(
  fetch: Fetch,
  link: string,
  /** Without its picture: a link in a Note, shown by its name (NTE-013). */
  picture = true,
): Promise<{ name: string | null; photo: string | null }> {
  const none = { name: null, photo: null }
  const url = publicUrl(link)
  if (!url) return none
  const kind = linkKind(url)
  let image: string | null
  let title: string | null | undefined
  try {
    if (kind === 'youtube') {
      const id = youtubeId(url)
      image = id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null
      if (id)
        title = await fetchText(
          fetch,
          `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`,
          'application/json',
        )
          .then((t) => (JSON.parse(t) as { title?: string }).title)
          .catch(() => null)
    } else if (kind === 'tiktok') {
      const embed = JSON.parse(
        await fetchText(
          fetch,
          `https://www.tiktok.com/oembed?url=${encodeURIComponent(url.href)}`,
          'application/json',
        ),
      ) as { thumbnail_url?: string; title?: string }
      image = embed.thumbnail_url ?? null
      title = embed.title
    } else {
      const html = await fetchText(fetch, url.href)
      image = kind === 'instagram' ? meta(html, 'og:image') : readPage(html).image
      title =
        kind === 'instagram'
          ? null
          : (meta(html, 'og:title') ?? /<title[^>]*>([^<]*)<\/title>/i.exec(html)?.[1])
    }
  } catch {
    return none
  }
  return {
    name: ideaName(title),
    photo: picture ? await pictureOf(fetch, image, url.href) : null,
  }
}

/**
 * A link's picture, as a data URL, for a typed Meal (MPL-006 6), as
 * `linkPreview` finds it.
 */
export async function linkPicture(fetch: Fetch, link: string): Promise<string | null> {
  return (await linkPreview(fetch, link)).photo
}
