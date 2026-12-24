import { describe, expect, it } from 'vitest'
import { localOf } from './chat.ts'
import { checkOne, findTeam, fixtures, readBbc, sameTeam } from './fixtures.ts'

const NOW = new Date('2026-12-24T09:00:00Z')
const bbc = (day: string, match: string) =>
  `<div><h2>${day}</h2></div><h3>FA Cup - 3rd Round</h3><ul><li><span>${match}</span><time>19:45</time></li></ul>`
const team = (
  id: string,
  displayName: string,
  subtitle: string,
  slug: string,
  sport = 'soccer',
) => ({
  displayName,
  subtitle,
  uid: `s:600~t:${id}`,
  sport,
  defaultLeagueSlug: slug,
  link: {
    web: `https://www.espn.co.uk/football/club/_/id/${id}/${displayName.toLowerCase().replace(/ /g, '-')}`,
  },
})
const event = (date: string, name: string, more = {}) => ({
  date,
  name,
  timeValid: true,
  league: { name: 'English Premier League' },
  competitions: [
    { venue: { fullName: 'Selhurst Park' }, status: { type: { name: 'STATUS_SCHEDULED' } } },
  ],
  ...more,
})

function web(
  events: unknown[],
  months: Record<string, string>,
  teams = [team('359', 'Arsenal', 'Premier League', 'eng.1')],
) {
  const asked: string[] = []
  return {
    asked,
    fetch: async (url: string) => {
      asked.push(url)
      if (url.includes('/search/')) return Response.json({ results: [{ contents: teams }] })
      if (url.includes('site.api.espn')) return Response.json({ events })
      const month = url.slice(-7)
      return months[month] ? new Response(months[month]) : new Response('', { status: 404 })
    },
  }
}
const ask = { team: 'Arsenal', sport: 'football', women: false }

describe('CHT-014: a team’s matches, live and checked', () => {
  it('every competition, soonest first, the BBC agreeing; gone and postponed ones left out', async () => {
    const { fetch } = web(
      [
        event('2027-01-08T19:45Z', 'Arsenal at Bradford City', {
          league: { name: 'English FA Cup' },
        }),
        event('2026-12-27T19:00Z', 'Arsenal at Crystal Palace'),
        event('2026-12-20T16:30Z', 'Manchester United at Arsenal'),
        event('2027-01-02T15:00Z', 'Ipswich Town at Arsenal', {
          competitions: [{ status: { type: { name: 'STATUS_POSTPONED' } } }],
        }),
      ],
      {
        '2026-12': bbc('Sunday 27th December', 'Crystal Palace versus Arsenal kick off 19:00'),
        '2027-01': bbc('Friday 8th January', 'Bradford City versus Arsenal kick off 19:45'),
      },
    )
    const found = (await fixtures(fetch, ask, NOW, 'Europe/London', localOf))!
    expect(found.matches.map((m) => [m.title, m.starts, m.competition, m.check])).toEqual([
      ['Crystal Palace v Arsenal', '2026-12-27T19:00:00.000Z', 'English Premier League', 'agrees'],
      ['Bradford City v Arsenal', '2027-01-08T19:45:00.000Z', 'English FA Cup', 'agrees'],
    ])
    expect(found.pages).toHaveLength(2)
  })

  it('says what the BBC has when it differs; unchecked when the BBC can’t be read', async () => {
    const events = [event('2026-12-26T15:00Z', 'Arsenal at Crystal Palace')]
    const differs = web(events, {
      '2026-12': bbc('Sunday 27th December', 'Crystal Palace versus Arsenal kick off 19:00'),
    })
    const found = await fixtures(differs.fetch, ask, NOW, 'Europe/London', localOf)
    expect(found!.matches[0]!.check).toEqual({ day: '2026-12-27', time: '19:00' })
    const alone = await fixtures(web(events, {}).fetch, ask, NOW, 'Europe/London', localOf)
    expect(alone!.matches[0]!.check).toBe('unchecked')
  })

  it('no such team, or no list: nothing, so the web is searched instead', async () => {
    expect(await fixtures(web([], {}, []).fetch, ask, NOW, 'Europe/London', localOf)).toBeNull()
    expect(await fixtures(web([], {}).fetch, ask, NOW, 'Europe/London', localOf)).toBeNull()
  })

  it('the team meant: the men’s unless I say, the exact name before a longer one', async () => {
    const teams = [
      team('189', 'New England Revolution', 'MLS', 'usa.1'),
      team('5159', 'England', "Women's soccer team", 'fifa.wworldq.uefa'),
      team('448', 'England', "Men's soccer team", 'uefa.nations'),
      team('1', 'England', 'Rugby', '289322', 'rugby'),
    ]
    const { fetch } = web([], {}, teams)
    expect((await findTeam(fetch, 'England', 'football', false))!.id).toBe('448')
    expect((await findTeam(fetch, 'England women', 'football', true))!.id).toBe('5159')
  })
})

it('reads the BBC’s days into each match under them', () => {
  const html =
    bbc('Saturday 2nd January', 'Arsenal versus Ipswich Town kick off 15:00') +
    bbc('Wednesday 20th January', 'Real Betis versus Arsenal kick off 20:00')
  expect(readBbc(html, 2027)).toEqual([
    { day: '2027-01-02', time: '15:00', home: 'Arsenal', away: 'Ipswich Town' },
    { day: '2027-01-20', time: '20:00', home: 'Real Betis', away: 'Arsenal' },
  ])
})

it('one team by two names, and two teams that share a word', () => {
  expect(sameTeam('AFC Bournemouth', 'Bournemouth')).toBe(true)
  expect(sameTeam('Brighton & Hove Albion', 'Brighton and Hove Albion')).toBe(true)
  expect(sameTeam('Manchester United', 'Manchester City')).toBe(false)
  expect(sameTeam('Leeds United', 'Newcastle United')).toBe(false)
  expect(checkOne({ home: 'A', away: 'B', day: '2027-01-01', time: null }, [])).toBe('unchecked')
})
