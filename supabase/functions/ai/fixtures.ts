/**
 * A team's fixtures as they stand now (CHT-014, ADR-0073 13): ESPN's live
 * schedule, every competition, each match checked against the BBC's own
 * list. Read by code, never by the model, so a date is never misread, and
 * never from an article, whose dates go out of date as matches are moved.
 */
import type { Fetch } from './run.ts'

export interface Fixture {
  /** ESPN's own id: the same match, however often it moves. */
  id: string
  /** "Crystal Palace v Arsenal", the home side first. */
  title: string
  /** When it starts, or only its day while no time is set. */
  starts: string
  timed: boolean
  competition: string | null
  venue: string | null
  minutes: number
  /** What the BBC says: the same, another time, or nothing found. */
  check: 'agrees' | 'unchecked' | { day: string; time: string }
}

export interface Fixtures {
  team: string
  matches: Fixture[]
  /** Put off, with no day to play it yet (ROU-003 2). */
  postponed: { id: string; title: string }[]
  pages: { title: string; url: string }[]
}

type Json = Record<string, unknown>

const BROWSER = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36',
  'Accept-Language': 'en-GB,en;q=0.9',
}

/** The sports it knows, by the name the model gives: ESPN's own, and how long a match takes. */
export const SPORTS: Record<string, { espn: string; minutes: number }> = {
  football: { espn: 'soccer', minutes: 120 },
  rugby: { espn: 'rugby', minutes: 120 },
  american_football: { espn: 'football', minutes: 210 },
  basketball: { espn: 'basketball', minutes: 150 },
  baseball: { espn: 'baseball', minutes: 180 },
  ice_hockey: { espn: 'hockey', minutes: 150 },
}

const plain = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

const FILLER = new Set(['afc', 'fc', 'and', 'the', 'club'])
/**
 * Whether two names are one team's, one the other with more said: "AFC
 * Bournemouth" and "Bournemouth", but never two Manchesters.
 */
export function sameTeam(a: string, b: string): boolean {
  const words = (s: string) =>
    plain(s)
      .split(' ')
      .filter((w) => w && !FILLER.has(w))
  const [x, y] = [words(a), words(b)]
  if (x.length === 0 || y.length === 0) return false
  return x.every((w) => y.includes(w)) || y.every((w) => x.includes(w))
}

async function json(fetch: Fetch, url: string): Promise<Json | null> {
  const res = await fetch(url, { headers: BROWSER, signal: AbortSignal.timeout(12_000) })
  console.log('chat: fixtures', new URL(url).hostname, res.status)
  return res.ok ? ((await res.json()) as Json) : null
}

interface Team {
  id: string
  name: string
  league: string | null
  web: string | null
}

/** The team meant: of the sport, men's or women's, the exact name before a longer one. */
export async function findTeam(
  fetch: Fetch,
  name: string,
  sport: string,
  women: boolean,
): Promise<Team | null> {
  const found = await json(
    fetch,
    `https://site.web.api.espn.com/apis/search/v2?region=gb&lang=en&limit=20&type=team&query=${encodeURIComponent(name)}`,
  )
  const all = ((found?.results ?? []) as Json[]).flatMap((r) => (r.contents ?? []) as Json[])
  const teams = all
    .filter((t) => t.sport === SPORTS[sport]!.espn)
    .filter((t) => {
      const w = /women|\.w\./i.test(
        `${String(t.subtitle)} ${String(t.displayName)} ${String(t.defaultLeagueSlug)}`,
      )
      return w === women
    })
    .filter((t) => !/\bU\d\d\b/.test(String(t.displayName)) || /\bu\d\d\b/i.test(name))
    .map((t) => ({
      id: /~t:(\w+)/.exec(String(t.uid))?.[1] ?? '',
      name: String(t.displayName),
      league: t.defaultLeagueSlug ? String(t.defaultLeagueSlug) : null,
      web: ((t.link as Json | undefined)?.web as string | undefined) ?? null,
    }))
    .filter((t) => t.id)
  const bare = plain(name.replace(/\bwomen('?s)?\b/i, ''))
  return teams.find((t) => plain(t.name) === bare) ?? teams[0] ?? null
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

export interface Listed {
  day: string
  time: string
  home: string
  away: string
}

/** A month of the BBC's page for a team: "Sunday 27th December … A versus B kick off 19:00". */
export function readBbc(html: string, year: number): Listed[] {
  const text = html
    .replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ')
    .replace(/<[^>]+>/g, '\n')
    .replace(/&amp;/g, '&')
    .replace(/&#x27;|&#39;/g, "'")
  const out: Listed[] = []
  let day: string | null = null
  for (const line of text.split('\n').map((l) => l.replace(/\s+/g, ' ').trim())) {
    const d = new RegExp(
      `(?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day (\\d{1,2})(?:st|nd|rd|th) (${MONTHS.join('|')})`,
    ).exec(line)
    if (d)
      day = `${year}-${String(MONTHS.indexOf(d[2]!) + 1).padStart(2, '0')}-${d[1]!.padStart(2, '0')}`
    const m = /^(.*?) versus (.*?),? kick[ -]?off (\d\d:\d\d)/.exec(line)
    if (m && day) out.push({ day, time: m[3]!, home: m[1]!, away: m[2]! })
  }
  return out
}

/** What the BBC says of a match, by who plays at whose ground. */
export function checkOne(
  match: { home: string; away: string; day: string; time: string | null },
  listed: readonly Listed[],
): Fixture['check'] {
  const same = listed.filter((l) => sameTeam(l.home, match.home) && sameTeam(l.away, match.away))
  if (same.length === 0) return 'unchecked'
  if (same.some((l) => l.day === match.day && (match.time === null || l.time === match.time)))
    return 'agrees'
  // The nearest, should they meet twice.
  const from = Date.parse(match.day)
  const near = [...same].sort(
    (a, b) => Math.abs(Date.parse(a.day) - from) - Math.abs(Date.parse(b.day) - from),
  )[0]!
  return { day: near.day, time: near.time }
}

/**
 * A team's matches still to come, soonest first. `local` is a moment's day
 * and time where I am; the BBC's times are the UK's, so another timezone's
 * are left unchecked. Null when there is no such team, or no list of it.
 */
export async function fixtures(
  fetch: Fetch,
  ask: { team: string; sport: string; women: boolean },
  now: Date,
  timezone: string,
  local: (iso: string, timezone: string) => { day: string; time: string },
): Promise<Fixtures | null> {
  const sport = SPORTS[ask.sport] ? ask.sport : 'football'
  const team = await findTeam(fetch, ask.team, sport, ask.women)
  if (!team) return null
  const { espn, minutes } = SPORTS[sport]!
  const league = espn === 'soccer' ? 'all' : team.league
  if (!league) return null
  const list = await json(
    fetch,
    `https://site.api.espn.com/apis/site/v2/sports/${espn}/${league}/teams/${team.id}/schedule${espn === 'soccer' ? '?fixture=true' : ''}`,
  )
  const postponed: { id: string; title: string }[] = []
  const coming = ((list?.events ?? []) as Json[]).flatMap((e) => {
    const starts = new Date(String(e.date))
    const status = String(
      (
        ((e.competitions as Json[] | undefined)?.[0]?.status as Json | undefined)?.type as
          Json | undefined
      )?.name ?? '',
    )
    const [away, home] = String(e.name).split(' at ')
    const title = home && away ? `${home} v ${away}` : String(e.name)
    // Postponed or called off: there is no date to give.
    if (/POSTPONED|CANCEL|SUSPENDED/.test(status)) postponed.push({ id: String(e.id), title })
    if (Number.isNaN(starts.getTime()) || !/SCHEDULED/.test(status || 'SCHEDULED')) return []
    if (starts.getTime() < now.getTime()) return []
    const venue = ((e.competitions as Json[] | undefined)?.[0]?.venue as Json | undefined)?.fullName
    const iso = starts.toISOString()
    return [
      {
        id: String(e.id),
        title,
        home: home ?? '',
        away: away ?? '',
        starts: iso,
        timed: e.timeValid !== false,
        competition: ((e.league as Json | undefined)?.name as string | undefined) ?? null,
        venue: typeof venue === 'string' ? venue : null,
      },
    ]
  })
  coming.sort((a, b) => a.starts.localeCompare(b.starts))
  if (coming.length === 0 && postponed.length === 0) return null

  const pages = [{ title: `ESPN: ${team.name}`, url: team.web ?? 'https://www.espn.co.uk/' }]
  const listed: Listed[] = []
  const slug = team.web?.split('/').pop()
  if (espn === 'soccer' && slug && timezone === 'Europe/London') {
    const months = [...new Set(coming.map((m) => local(m.starts, timezone).day.slice(0, 7)))].slice(
      0,
      8,
    )
    const base = `https://www.bbc.co.uk/sport/football/teams/${slug}${ask.women ? '-women' : ''}/scores-fixtures`
    const read = await Promise.all(
      months.map(async (m) => {
        try {
          const res = await fetch(`${base}/${m}`, {
            headers: BROWSER,
            signal: AbortSignal.timeout(12_000),
          })
          return res.ok ? readBbc(await res.text(), Number(m.slice(0, 4))) : []
        } catch {
          return []
        }
      }),
    )
    listed.push(...read.flat())
    if (listed.length) pages.push({ title: `BBC Sport: ${team.name}`, url: base })
  }
  return {
    team: team.name,
    postponed,
    pages,
    matches: coming.map(({ home, away, ...m }) => {
      const at = local(m.starts, timezone)
      return {
        ...m,
        minutes,
        check: listed.length
          ? checkOne({ home, away, day: at.day, time: m.timed ? at.time : null }, listed)
          : 'unchecked',
      }
    }),
  }
}
