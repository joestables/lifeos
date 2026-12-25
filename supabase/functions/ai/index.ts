// ai: the AI service (ADR-0054), as the person signed in. Gemini's free tier
// only; the key is this function's secret. Its tasks: `status` (can the AI
// be used, and how much of today's allowance is left), `recipe.import`
// (RCP-014), `recipe.fill_lines` (RCP-007 5) and `meal.ingredients`
// (MPL-006 2); and Chat's (ADR-0073), `chat` and `chat.confirm`. Routines due are run
// too (ADR-0074), called each minute one is by pg_cron, or by `routine.run`
// from its card. Each use is
// counted against a daily allowance per person (AI_DAILY_ALLOWANCE, 30 to
// start; Chat's own, AI_CHAT_ALLOWANCE, 100),
// and AI_OFF=1 turns it off. The models are configuration: AI_MODEL, then
// AI_FALLBACK_MODEL. Deployed by Claude through the Supabase MCP with
// rules.ts, schema.ts, run.ts and packages/food's files.
import type { ChatOpen } from '../../../packages/chat/src/index.ts'
import type { AiStatus } from '../../../packages/food/src/imported.ts'
import { chat, confirm, type ChatDeps } from './chat.ts'
import { afterFailing, runDue, runOne, type Due } from './routines.ts'
import {
  fillLines,
  importRecipe,
  mealIngredients,
  Refused,
  type Gemini,
  type ImportDeps,
} from './run.ts'
import type { PantryEntry } from './schema.ts'

const url = Deno.env.get('SUPABASE_URL')!
// The project's secret key: the new kind if it has one, else the service role.
const secret =
  Object.values(
    JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}') as Record<string, string>,
  )[0] ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const anon =
  Object.values(
    JSON.parse(Deno.env.get('SUPABASE_PUBLISHABLE_KEYS') ?? '{}') as Record<string, string>,
  )[0] ?? Deno.env.get('SUPABASE_ANON_KEY')!

const gemini: Gemini = {
  key: Deno.env.get('GEMINI_API_KEY') ?? '',
  models: [
    Deno.env.get('AI_MODEL') || 'gemini-flash-lite-latest',
    Deno.env.get('AI_FALLBACK_MODEL') || 'gemini-flash-latest',
  ],
}
const allowance = Number(Deno.env.get('AI_DAILY_ALLOWANCE') ?? '') || 30
/** Chat's messages a day, apart from the recipes' (ADR-0073 9). */
const chatAllowance = Number(Deno.env.get('AI_CHAT_ALLOWANCE') ?? '') || 100
const searchKey = Deno.env.get('TAVILY_API_KEY') ?? ''
const off = Deno.env.get('AI_OFF') === '1'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
const answer = (body: unknown, status = 200) => Response.json(body, { status, headers: cors })

const call = async (path: string, init: RequestInit, profile = 'core') => {
  const res = await fetch(`${url}/rest/v1/${path}`, {
    ...init,
    headers: {
      ...init.headers,
      'Content-Type': 'application/json',
      'Content-Profile': profile,
      'Accept-Profile': profile,
    },
  })
  if (!res.ok) throw new Error(`${path}: ${res.status} ${(await res.text()).slice(0, 300)}`)
  const text = await res.text()
  return text ? JSON.parse(text) : null
}
/** A core function as the service role. */
const rpc = (fn: string, args: Record<string, unknown>) =>
  call(`rpc/${fn}`, {
    method: 'POST',
    headers: {
      apikey: secret,
      ...(secret.startsWith('sb_') ? {} : { Authorization: `Bearer ${secret}` }),
    },
    body: JSON.stringify(args),
  })

/** Who the token is, checked by Auth. */
async function personOf(token: string): Promise<string | null> {
  const res = await fetch(`${url}/auth/v1/user`, {
    headers: { apikey: anon, Authorization: `Bearer ${token}` },
  })
  if (!res.ok) return null
  return ((await res.json()) as { id?: string }).id ?? null
}

/** The Pantry's ingredients and my lists, read as me. */
async function vocabularyOf(me: string, asMe: Record<string, string>) {
  const [pantry, values] = (await Promise.all([
    call('pantry?select=id,name&kind=eq.ingredient&order=name', { headers: asMe }, 'food'),
    call(`values?select=kind,name&person_id=eq.${me}&order=name`, { headers: asMe }, 'food'),
  ])) as [PantryEntry[], { kind: string; name: string }[]]
  const of = (kind: string) => values.filter((v) => v.kind === kind).map((v) => v.name)
  return {
    pantry,
    lists: {
      categories: of('category'),
      cuisines: of('cuisine'),
      proteins: of('protein'),
      carbs: of('carb'),
    },
  }
}

type Head = Record<string, string>

/** What Chat and Routines work with, as the person whose token it is. */
const depsFor = (me: string, asMe: Head, take: ChatDeps['take']): ChatDeps => ({
  person: me,
  fetch,
  gemini,
  now: new Date(),
  read: (query, schema) => call(query, { headers: asMe }, schema),
  rpc: (fn, args, schema) =>
    call(`rpc/${fn}`, { method: 'POST', headers: asMe, body: JSON.stringify(args) }, schema),
  vocabulary: () => vocabularyOf(me, asMe),
  take,
  finishRoutine: (args) => rpc('finish_routine', args),
  searchKey,
})

/**
 * Runs the Routines due (ADR-0074). No one is there, so for each it signs in
 * as its person, a sign-in of its own that ends with the run: row-level
 * security then decides what it sees and does, as when they use the app.
 */
async function runRoutines(): Promise<number> {
  const due = (await rpc('claim_routines', { p_limit: 3 })) as Due[]
  const admin = {
    apikey: secret,
    'Content-Type': 'application/json',
    ...(secret.startsWith('sb_') ? {} : { Authorization: `Bearer ${secret}` }),
  }
  await Promise.all(
    due.map(async (r) => {
      let token: string | undefined
      try {
        const link = await fetch(`${url}/auth/v1/admin/generate_link`, {
          method: 'POST',
          headers: admin,
          body: JSON.stringify({ type: 'magiclink', email: r.email }),
        })
        if (!link.ok) throw new Error(`link: ${link.status}`)
        const { hashed_token } = (await link.json()) as { hashed_token: string }
        const signed = await fetch(`${url}/auth/v1/verify`, {
          method: 'POST',
          headers: { apikey: anon, 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'magiclink', token_hash: hashed_token }),
        })
        if (!signed.ok) throw new Error(`sign-in: ${signed.status}`)
        const session = (await signed.json()) as { access_token: string; user?: { id?: string } }
        token = session.access_token
        // Never anyone else's, whatever Auth says.
        if (session.user?.id !== r.person_id) throw new Error('Not its person')
        const asMe = { apikey: anon, Authorization: `Bearer ${token}` }
        await runDue(
          depsFor(r.person_id, asMe, () => Promise.resolve(1)),
          r,
        )
      } catch (e) {
        const message = String(e).slice(0, 300)
        console.error('routine', message)
        // As any other failure: again in an hour, that day, and told once.
        await rpc('finish_routine', afterFailing(r, new Date())).catch(() => {})
        await rpc('ai_failed', {
          p_person: r.person_id,
          p_task: 'routine',
          p_message: message,
        }).catch(() => {})
      } finally {
        if (token)
          await fetch(`${url}/auth/v1/logout?scope=local`, {
            method: 'POST',
            headers: { apikey: anon, Authorization: `Bearer ${token}` },
          }).catch(() => {})
      }
    }),
  )
  return due.length
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors })
  const routine = req.headers.get('x-routine-secret')
  if (routine !== null) {
    if (off || !(await rpc('routine_secret_ok', { p_secret: routine })))
      return answer({ error: 'No' }, 403)
    return answer({ ran: await runRoutines() })
  }
  const token = req.headers.get('Authorization')?.replace(/^Bearer /, '')
  const me = token ? await personOf(token) : null
  if (!token || !me) return answer({ error: 'Not signed in' }, 401)
  const asked = (await req.json().catch(() => ({}))) as Record<string, unknown>
  const { task, link, steps } = asked as {
    task?: string
    link?: string
    steps?: unknown
  }

  const asMe = { apikey: anon, Authorization: `Bearer ${token}` }

  if (task === 'status') {
    if (off || !gemini.key) return answer({ available: false, reason: 'off' } satisfies AiStatus)
    const left = (await rpc('ai_left', { p_person: me, p_allowance: allowance })) as number
    return answer(
      (left > 0
        ? { available: true, left }
        : { available: false, reason: 'allowance' }) satisfies AiStatus,
    )
  }

  if (task === 'recipe.import' || task === 'recipe.fill_lines' || task === 'meal.ingredients') {
    if (off || !gemini.key) return answer({ ok: false, reason: 'off' })
    if (task !== 'recipe.fill_lines' && typeof link !== 'string')
      return answer({ ok: false, reason: 'bad_link' })
    try {
      const deps: ImportDeps = {
        fetch,
        gemini,
        vocabulary: () => vocabularyOf(me, asMe),
        take: async (name, details) => {
          const taken = (await rpc('ai_take', {
            p_person: me,
            p_allowance: allowance,
            p_task: name,
            p_details: details,
          })) as boolean
          return taken
            ? ((await rpc('ai_left', { p_person: me, p_allowance: allowance })) as number)
            : null
        },
      }
      return answer(
        task === 'recipe.import'
          ? await importRecipe(deps, link!)
          : task === 'meal.ingredients'
            ? await mealIngredients(deps, link!)
            : await fillLines(deps, steps),
      )
    } catch (e) {
      if (e instanceof Refused) return answer({ ok: false, reason: e.reason })
      const message = String(e).slice(0, 500)
      console.error('ai', message)
      await rpc('ai_failed', { p_person: me, p_task: task, p_message: message }).catch(() => {})
      return answer({ ok: false, reason: 'failed' })
    }
  }

  if (task === 'chat' || task === 'chat.confirm' || task === 'routine.run') {
    if (off || !gemini.key) return answer({ ok: false, reason: 'off' })
    const deps = depsFor(me, asMe, async (details) =>
      (await rpc('ai_take', {
        p_person: me,
        p_allowance: chatAllowance,
        p_task: 'chat',
        p_details: details,
      }))
        ? 1
        : null,
    )
    try {
      return answer(
        task === 'routine.run'
          ? await runOne(deps, asked.id)
          : task === 'chat'
            ? await chat(deps, {
                id: String(asked.id ?? ''),
                text: String(asked.text ?? ''),
                open: (asked.open ?? null) as ChatOpen | null,
                photo: asked.photo,
              })
            : await confirm(deps, {
                message: String(asked.message ?? ''),
                ids: Array.isArray(asked.ids) ? asked.ids.map(String) : null,
                card: typeof asked.card === 'number' ? asked.card : null,
              }),
      )
    } catch (e) {
      if (e instanceof Refused) return answer({ ok: false, reason: e.reason })
      // Never what was said: the database's and Gemini's own errors only.
      const message = String(e).slice(0, 300)
      console.error('ai', message)
      await rpc('ai_failed', { p_person: me, p_task: task, p_message: message }).catch(() => {})
      return answer({ ok: false, reason: 'failed' })
    }
  }
  return answer({ error: 'Unknown task' }, 400)
})
