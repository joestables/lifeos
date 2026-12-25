/**
 * Routines (ADR-0074): what a run does, for someone who isn't there. It does
 * by itself only what its card said, to its person's own Items; anything more
 * is left in Chat, waiting for their OK (ROU-002). Keeping fixtures right is
 * done here by code alone, without the AI (ROU-006 2).
 */
import type {
  ChatAnswer,
  ChatCard,
  ChatChoice,
  RoutineDraft,
} from '../../../packages/chat/src/index.ts'
import { nextRun } from '../../../packages/chat/src/index.ts'
import {
  COLUMNS,
  countOf,
  dayWords,
  honest,
  idFrom,
  instant,
  localOf,
  performAll,
  plain,
  think,
  Turn,
  whoIs,
  isId,
  keepRun,
  ROUTINE,
  type Act,
  type ChatDeps,
  type Json,
  type Me,
  type RoutineRow,
  type Row,
  type Staged,
} from './chat.ts'
import { fixtures, type Fixture } from './fixtures.ts'
import { Refused } from './run.ts'

/** The most a run changes by itself (ROU-002 1). */
const MOST = 25

export interface Ran {
  /** What to say of it; "No changes" when there was nothing. */
  text: string
  cards: ChatCard[]
  /** Whether there is anything to tell someone who isn't there (ROU-004). */
  worth: boolean
  /** What it knows for next time; none leaves what it knew. */
  state?: Json
}

const QUIET: Ran = { text: 'No changes.', cards: [], worth: false }

// ---------------------------------------------------------------------------
// Fixtures kept right (ROU-003)

interface Known {
  /** The Event it is on my Calendar as, and when this last had it. */
  item?: string
  starts?: string
  /** I moved or deleted it myself: left alone from then on (ROU-002 4). */
  mine?: boolean
  /** I've been told of it. */
  told?: boolean
}

const moment = (iso: string | null) => (iso ? new Date(iso).toISOString() : '')

async function keepFixtures(deps: ChatDeps, me: Me, r: RoutineRow, state: Json): Promise<Ran> {
  const found = await fixtures(
    deps.fetch,
    {
      team: r.config.team ?? '',
      sport: r.config.sport ?? 'football',
      women: r.config.women === true,
    },
    deps.now,
    me.timezone,
    localOf,
  )
  // Nothing to go by, so nothing is moved (ROU-003 4).
  if (!found) throw new Error('No live list of its matches')
  const seen: Record<string, Known> = { ...((state.seen ?? {}) as Record<string, Known>) }
  const coming = (await deps.read(
    `items?select=${COLUMNS}&type=eq.event&archived_at=is.null&space_id=eq.${me.personal}&starts_at=gte.${encodeURIComponent(new Date(deps.now.getTime() - 86_400_000).toISOString())}&order=starts_at&limit=1000`,
  )) as Row[]
  // One put off is still followed once its old day has gone by.
  const held = Object.values(seen).flatMap((k) => (k.item && !k.mine ? [k.item] : []))
  const gone = held.filter((id) => !coming.some((e) => e.id === id))
  const past = gone.length
    ? ((await deps.read(
        `items?select=${COLUMNS}&archived_at=is.null&id=in.(${gone.join(',')})`,
      )) as Row[])
    : []
  const events = [...coming, ...past]
  const putOff = new Set((state.postponed ?? []) as string[])
  const used = new Set(Object.values(seen).flatMap((k) => (k.item ? [k.item] : [])))
  const run = await idFrom(r.id, deps.now.toISOString())
  const turn = new Turn(deps, me, run, '')
  turn.alone = true

  const eventOf = (id: string, title: string, near: string) => {
    const known = seen[id]?.item ?? right.get(id)
    if (known) return events.find((e) => e.id === known)
    const from = Date.parse(near)
    return events
      .filter((e) => !used.has(e.id) && plain(e.title) === plain(title))
      .sort(
        (a, b) =>
          Math.abs(Date.parse(a.starts_at!) - from) - Math.abs(Date.parse(b.starts_at!) - from),
      )[0]
  }

  // Those already right first, so a cup tie never takes the league match
  // between the same two for its own.
  const right = new Map<string, string>()
  for (const f of found.matches) {
    if (seen[f.id]?.item) continue
    const e = events.find(
      (x) =>
        !used.has(x.id) &&
        plain(x.title) === plain(f.title) &&
        localOf(x.starts_at!, x.all_day ? 'UTC' : me.timezone).day ===
          localOf(f.starts, me.timezone).day,
    )
    if (!e) continue
    used.add(e.id)
    right.set(f.id, e.id)
  }

  const moves: { staged: Staged; was: string }[] = []
  const fresh: Fixture[] = []
  for (const f of found.matches) {
    const known = seen[f.id]
    if (known?.mine) continue
    const event = eventOf(f.id, f.title, f.starts)
    if (!event) {
      if (known?.item) seen[f.id] = { ...known, mine: true }
      else if (!known?.told && typeof f.check !== 'object') fresh.push(f)
      continue
    }
    used.add(event.id)
    const had = moment(event.starts_at)
    if (known?.starts && known.starts !== had) {
      seen[f.id] = { ...known, mine: true }
      continue
    }
    const on = localOf(f.starts, me.timezone).day
    const to = f.timed
      ? {
          starts_at: f.starts,
          ends_at: new Date(Date.parse(f.starts) + f.minutes * 60_000).toISOString(),
          all_day: false,
        }
      : {
          starts_at: `${on}T00:00:00.000Z`,
          ends_at: new Date(Date.parse(`${on}T00:00:00Z`) + 86_400_000).toISOString(),
          all_day: true,
        }
    const same = had === to.starts_at && !!event.all_day === to.all_day
    // The two lists differ: left as it is until they agree (ROU-003 4).
    if (typeof f.check === 'object') continue
    if (same) {
      seen[f.id] = { item: event.id, starts: had, told: true }
      continue
    }
    const act: Act = { op: 'change', id: event.id, patch: to }
    moves.push({
      was: turn.when(event) ?? '',
      staged: {
        ...turn.card({ ...event, ...to } as Row),
        did: 'changed',
        act,
        undo: [
          {
            do: 'update',
            id: event.id,
            patch: { starts_at: event.starts_at, ends_at: event.ends_at, all_day: event.all_day },
          },
        ],
        shared: false,
      },
    })
    seen[f.id] = { item: event.id, starts: to.starts_at, told: true }
  }

  const cards: ChatCard[] = []
  const lines: string[] = []
  const now = moves.slice(0, MOST)
  if (now.length) {
    const { made, failed } = await performAll(
      deps,
      now.map((m) => m.staged),
    )
    if (made.length) cards.push({ kind: 'made', items: made })
    const done = now.filter((m) => made.some((x) => x.id === m.staged.id))
    lines.push(
      ...(done.length > 3
        ? [`${done.length} matches moved.`]
        : done.map((m) => `${m.staged.title} moved from ${m.was} to ${m.staged.when}.`)),
    )
    // One that didn't move is looked at again next time.
    for (const m of now)
      if (failed.includes(m.staged.title))
        for (const [id, k] of Object.entries(seen)) if (k.item === m.staged.id) delete seen[id]
  }
  for (const m of moves.slice(MOST))
    for (const [id, k] of Object.entries(seen)) if (k.item === m.staged.id) delete seen[id]

  if (fresh.length) {
    turn.matches = fresh
    const staged = await turn.addFixtures(
      { numbers: fresh.map((_, n) => n + 1) },
      r.config.alerts ?? null,
    )
    const none = Object.values(seen).every((k) => !k.item)
    if (r.config.add) {
      const { made, failed } = await performAll(deps, staged.slice(0, MOST))
      if (made.length) {
        cards.push({ kind: 'made', items: made })
        lines.push(`Added ${matches(made.length)}.`)
      }
      fresh.forEach((f, n) => {
        const s = staged[n]!
        if (n < MOST && !failed.includes(s.title))
          seen[f.id] = {
            item: s.id,
            starts: moment(String((s.act as { fields: Json }).fields.starts_at)),
            told: true,
          }
      })
    } else {
      cards.push(waiting(staged))
      lines.push(
        none
          ? `None of ${found.team}’s ${matches(fresh.length)} are on your Calendar. Add them?`
          : `${fresh.length === 1 ? `New match: ${fresh[0]!.title}, ${dayWords(localOf(fresh[0]!.starts, me.timezone).day, turn.today)}.` : `${matches(fresh.length)} not on your Calendar.`} Add ${fresh.length === 1 ? 'it' : 'them'}?`,
      )
      for (const f of fresh) seen[f.id] = { told: true }
    }
  }
  for (const p of found.postponed)
    if (!putOff.has(p.id) && eventOf(p.id, p.title, deps.now.toISOString())) {
      putOff.add(p.id)
      lines.push(`${p.title} is postponed, with no new date yet.`)
    }
  // Back on: told again should it be put off again.
  for (const f of found.matches) putOff.delete(f.id)

  const next = { seen, postponed: [...putOff] }
  return lines.length
    ? { text: lines.join(' '), cards, worth: true, state: next }
    : { ...QUIET, state: next }
}

const matches = (n: number) => `${n} match${n === 1 ? '' : 'es'}`

const waiting = (staged: readonly Staged[]): ChatCard => ({
  kind: 'confirm',
  state: 'waiting',
  choices: staged.map((s): ChatChoice => ({
    id: s.id,
    type: s.type,
    title: s.title,
    when: s.when,
    did: s.did,
    act: { act: s.act, undo: s.undo },
    ...(s.doubt ? { doubt: s.doubt } : {}),
    ...(s.why ? { why: s.why } : {}),
    ...(s.garments ? { garments: s.garments } : {}),
  })),
})

// ---------------------------------------------------------------------------
// Any other

/** Which of a Routine's permissions a write needs; none is enough to delete. */
export function needs(s: Pick<Staged, 'act'>): RoutineDraft['allow'][number] | null {
  switch (s.act.op) {
    case 'create':
    case 'meal':
    case 'idea':
    case 'wear':
      return 'make'
    case 'line':
      return 'shop'
    case 'change':
      return 'status' in s.act.patch || s.act.next ? 'done' : 'change'
    default:
      return null
  }
}

async function doChat(deps: ChatDeps, r: RoutineRow, first: boolean): Promise<Ran> {
  const { turn, said } = await think(deps, {
    id: await idFrom(r.id, deps.now.toISOString()),
    text: r.words,
    history: [],
    alone: { last: first ? null : r.last_said },
  })
  await turn.checkDates()
  const alone: Staged[] = []
  const asks: Staged[] = []
  for (const s of turn.staged) {
    const n = needs(s)
    const may =
      n !== null &&
      r.allow.includes(n) &&
      (!s.shared || n === 'shop') &&
      !s.doubt &&
      !s.why &&
      alone.length < MOST
    ;(may ? alone : asks).push(s)
  }
  const cards: ChatCard[] = []
  const lines: string[] = []
  // It only says it did what it did.
  const told = alone.length ? said.words : honest(said.words, r.words, turn.web)
  const words = /^\W*nothing\W*$/i.test(told) ? '' : told
  if (words && !said.gaveUp) lines.push(words)
  if (alone.length) {
    const { made, failed } = await performAll(deps, alone)
    if (made.length) {
      cards.push({ kind: 'made', items: made })
      if (!words) lines.push(`${countOf(made)} done.`)
    }
    if (failed.length) lines.push(`This didn’t work: ${failed.join(', ')}.`)
  }
  if (asks.length) {
    cards.push(waiting(asks))
    lines.push(`${countOf(asks)} waiting for your OK.`)
  }
  cards.push(...turn.recipes)
  if (said.show.length && !turn.staged.length)
    cards.push({ kind: 'found', items: said.show.map((i) => turn.card(i)) })
  if (turn.searched || turn.pages.length)
    cards.unshift({ kind: 'web', searched: turn.searched, pages: turn.pages })
  if (said.gaveUp && !cards.some((c) => c.kind === 'made' || c.kind === 'confirm'))
    throw new Error('It couldn’t be worked out')
  return lines.length ? { text: lines.join(' '), cards, worth: true } : QUIET
}

const doIt = (deps: ChatDeps, me: Me, r: RoutineRow, state: Json, first: boolean) =>
  r.kind === 'fixtures' ? keepFixtures(deps, me, r, state) : doChat(deps, r, first)

const nextOf = (deps: ChatDeps, me: Me, r: Pick<RoutineDraft, 'rule' | 'at_time'>) =>
  nextRun(r, deps.now, localOf(deps.now.toISOString(), me.timezone).day, (d, t) =>
    instant(d, t, me.timezone),
  )

/** Run because I asked, with me here: I'm told, whatever came of it. */
export async function runNow(deps: ChatDeps, me: Me, r: RoutineRow): Promise<Ran> {
  if (!deps.finishRoutine) throw new Error('Routines can’t be run here')
  let ran: Ran
  let ok = true
  try {
    const [held] = await deps.read(`routines?select=state&id=eq.${r.id}`)
    ran = await doIt(deps, me, r, (held?.state ?? {}) as Json, !r.last_at)
  } catch (e) {
    console.error('routine: now', String(e).slice(0, 300))
    ok = false
    ran = {
      text:
        e instanceof Refused && e.reason === 'quota'
          ? 'The AI’s free quota is used up for today. It will try again at its next time.'
          : 'That didn’t work. It will try again at its next time.',
      cards: [],
      worth: true,
    }
  }
  await deps.finishRoutine({
    p_id: r.id,
    p_ok: ok,
    p_said: ran.text,
    p_next: nextOf(deps, me, r),
    ...(ran.state ? { p_state: ran.state } : {}),
  })
  return ran
}

/** Run now, from its card: what came of it is said in Chat (ROU-005 2). */
export async function runOne(deps: ChatDeps, id: unknown): Promise<ChatAnswer> {
  const [r] = isId(id)
    ? ((await deps.read(
        `routines?select=${ROUTINE}&id=eq.${id}&deleted_at=is.null`,
      )) as unknown as RoutineRow[])
    : []
  if (!r) return { ok: false, reason: 'failed' }
  const ran = await runNow(deps, await whoIs(deps), r)
  return { ok: true, message: await keepRun(deps, r, ran, `now ${deps.now.toISOString()}`) }
}

/** A Routine as the database hands it over when it is due. */
export interface Due extends RoutineDraft {
  person_id: string
  email: string
  timezone: string
  state: Json
  failures: number
  first: boolean
  last_said?: string | null
}

/** What is kept of a run that failed: again in an hour, that day only; told once, the third time running. */
export function afterFailing(r: Due, now: Date): Json {
  const dayOf = (d: Date) => localOf(d.toISOString(), r.timezone).day
  const next = nextRun(r, now, dayOf(now), (d, t) => instant(d, t, r.timezone))
  const again = new Date(now.getTime() + 3_600_000)
  const soon = dayOf(again) === dayOf(now) && r.failures < 3
  return {
    p_id: r.id,
    p_ok: false,
    p_said: 'Didn’t work',
    p_next: soon && (!next || again.toISOString() < next) ? again.toISOString() : next,
    ...(r.failures === 3
      ? {
          p_tell: {
            title: r.name,
            body: 'Hasn’t worked three times running. It will keep trying at its usual time.',
          },
        }
      : {}),
  }
}

/** One due, with no one there: kept in their Chat and told of only if it is worth it (ROU-004). */
export async function runDue(deps: ChatDeps, r: Due): Promise<void> {
  const me = await whoIs(deps)
  const row: RoutineRow = {
    ...r,
    paused: false,
    next_at: null,
    last_at: r.first ? null : 'before',
    last_said: r.last_said ?? null,
  }
  const next = nextOf(deps, me, r)
  try {
    const ran = await doIt(deps, me, row, r.state ?? {}, r.first)
    if (ran.worth) await keepRun(deps, r, ran, `run ${deps.now.toISOString()}`)
    await deps.finishRoutine!({
      p_id: r.id,
      p_ok: true,
      p_said: ran.text,
      p_next: next,
      ...(ran.state ? { p_state: ran.state } : {}),
      ...(ran.worth ? { p_tell: { title: r.name, body: ran.text } } : {}),
    })
  } catch (e) {
    console.error('routine: due', r.kind, String(e).slice(0, 300))
    await deps.finishRoutine!(afterFailing(r, deps.now))
  }
}
