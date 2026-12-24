import { expect, test, type Page } from '@playwright/test'
import { KATSU, KATSU_STD, rows as recipes } from './recipe-rows'
import { itemRow, standIn, type Rows } from './stand-in'

// Wednesday 23 December 2026, 12:00 in London.
const NOW = new Date('2026-12-23T12:00:00Z')
const TASK = '01990000-0000-7000-8000-000000000901'
const id = (n: number) => `01990000-0000-7000-8000-0000000009${n}`

test.use({ timezoneId: 'Europe/London', locale: 'en-GB' })

type Chat = NonNullable<NonNullable<Rows['ai']>['chat']>

async function start(page: Page, chat?: Chat, path = '/today', rows: Rows = {}) {
  await page.clock.setFixedTime(NOW)
  const db = await standIn(page, {
    signedIn: true,
    rows: {
      ...rows,
      items: [
        ...(rows.items ?? []),
        itemRow({ id: TASK, type: 'task', title: 'Wrap presents', do_on: '2026-12-23' }),
      ],
    },
    ai: { chat },
  })
  await page.goto(path)
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
  return db
}
const panel = (page: Page) => page.getByRole('dialog', { name: 'Chat', exact: true })
async function open(page: Page) {
  await page.getByRole('button', { name: 'Chat', exact: true }).first().click()
  await expect(panel(page).getByRole('textbox', { name: 'Message' })).toBeFocused()
  return panel(page)
}
async function say(page: Page, text: string) {
  const box = panel(page).getByRole('textbox', { name: 'Message' })
  await box.fill(text)
  await box.press('Enter')
}
const made = (n: number, title: string, more = {}) => ({
  id: id(n),
  type: 'event',
  title,
  when: 'Fri 25 Dec, 19:00',
  did: 'made',
  undo: [{ do: 'archive', id: id(n) }],
  ...more,
})

test('CHT-001: on a computer it lies over the page’s right, which still works; closed and opened, all is as it was', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'a computer')
  await start(page)
  const chat = await open(page)
  const box = (await chat.boundingBox())!
  const width = page.viewportSize()!.width
  expect(box.width).toBeLessThan(width / 2)
  expect(box.x + box.width).toBeGreaterThan(width - 20)
  await chat.getByRole('textbox').fill('half a thou')
  // The page beside it is there to use.
  await page.getByRole('checkbox', { name: /Wrap presents/ }).click()
  await expect(chat).toBeVisible()
  await chat.getByRole('textbox').press('Escape')
  await expect(chat).toBeHidden()
  // N opens it, and typing an n is only an n.
  await page.locator('body').click({ position: { x: 700, y: 850 } })
  await page.keyboard.press('n')
  await expect(chat.getByRole('textbox')).toHaveValue('half a thou')
  await chat.getByRole('textbox').press('n')
  await expect(chat.getByRole('textbox')).toHaveValue('half a thoun')
  await chat.getByRole('button', { name: 'Close' }).click()
  await expect(chat).toBeHidden()
})

test('CHT-001: things to say wrap inside the panel, on a phone too', async ({ page }) => {
  await start(page)
  const chat = await open(page)
  const box = (await chat.boundingBox())!
  for (const b of await chat.locator('[data-slot="chat-starts"] button').all()) {
    const pill = (await b.boundingBox())!
    expect(pill.x).toBeGreaterThanOrEqual(box.x)
    expect(pill.x + pill.width).toBeLessThanOrEqual(box.x + box.width)
  }
})

test('CHT-002, CHT-005: several things made at once, each with Undo, kept with the conversation', async ({
  page,
}) => {
  const db = await start(page, (_, db) => {
    db.items.push(
      itemRow({ id: id(10), type: 'event', title: 'Dinner at Dishoom' }),
      itemRow({ id: id(11), type: 'reminder', title: 'Book a taxi' }),
    )
    return {
      text: 'Done.',
      cards: [
        {
          kind: 'made',
          items: [made(10, 'Dinner at Dishoom'), made(11, 'Book a taxi', { type: 'reminder' })],
        },
      ],
    }
  })
  const chat = await open(page)
  await say(page, 'Dinner at Dishoom Friday 7pm, and remind me to book a taxi')
  await expect(chat.getByText('Dinner at Dishoom', { exact: true })).toBeVisible()
  await expect(chat.getByText('Event')).toBeVisible()
  await chat.getByRole('button', { name: 'Undo Book a taxi' }).click()
  await expect(chat.getByText('Undone')).toBeVisible()
  await expect.poll(() => db.items.find((i) => i.id === id(11))?.archived_at).toBeTruthy()
  expect(db.items.find((i) => i.id === id(10))?.archived_at).toBeNull()

  // CHT-009 1: on another device, or after a reload, it is all there.
  await expect.poll(() => JSON.stringify(db.chat_messages.at(-1)?.cards)).toContain('"undone":true')
  await page.reload()
  await open(page)
  await expect(chat.getByText('Undone')).toBeVisible()
  await expect(chat.getByRole('button', { name: 'Undo Dinner at Dishoom' })).toBeVisible()

  // CHT-009 2: New chat takes it away; what it made stays.
  await chat.getByRole('button', { name: 'New chat' }).click()
  await expect(chat.getByText('Undone')).toHaveCount(0)
  await expect.poll(() => db.chat_messages.length).toBe(0)
  expect(db.items.find((i) => i.id === id(10))?.archived_at).toBeNull()
})

test('CHT-005, CHT-007: a list from the web waits; one there already is unticked; what I untick isn’t added', async ({
  page,
}) => {
  const titles = ['Palace', 'Fulham', 'Ipswich', 'Brentford', 'Hull', 'Newcastle', 'City']
  const db = await start(page, () => ({
    text: 'Add 7 Events? 1 already there.',
    cards: [
      {
        kind: 'web',
        searched: 'Arsenal fixtures',
        pages: [{ title: 'The season', url: 'https://example.com/' }],
      },
      {
        kind: 'confirm',
        state: 'waiting',
        choices: titles.map((t, n) => ({
          ...made(20 + n, t),
          act: null,
          ...(n === 0 ? { already: true } : {}),
          ...(n === 6 ? { doubt: 'The BBC says Sun 27 Dec, 19:00' } : {}),
        })),
      },
    ],
  }))
  const chat = await open(page)
  await say(page, 'Add the Arsenal games')
  await expect(chat.getByText('Searched “Arsenal fixtures”')).toBeVisible()
  await expect(chat.getByRole('link', { name: 'The season' })).toHaveAttribute(
    'href',
    'https://example.com/',
  )
  await expect(chat.getByRole('checkbox', { name: 'Palace' })).not.toBeChecked()
  await expect(chat.getByRole('button', { name: 'Add 5 Events' })).toBeVisible()
  await expect(chat.getByRole('checkbox')).toHaveCount(5)
  await chat.getByRole('button', { name: 'Show all 7' }).click()
  // CHT-014 3: one whose date is in doubt says so, and is unticked.
  await expect(chat.getByRole('checkbox', { name: 'City' })).not.toBeChecked()
  await expect(chat.getByText('The BBC says Sun 27 Dec, 19:00')).toBeVisible()
  expect(db.items.some((i) => i.title === 'Fulham')).toBe(false)
  await chat.getByRole('button', { name: 'Add 5 Events' }).click()
  await expect(chat.getByRole('button', { name: 'Undo Fulham' })).toBeVisible()
  expect(titles.filter((t) => db.items.some((i) => i.title === t))).toEqual(titles.slice(1, 6))
  await chat.getByRole('button', { name: 'Undo all' }).click()
  await expect
    .poll(() => db.items.filter((i) => titles.includes(String(i.title)) && !i.archived_at).length)
    .toBe(0)
})

test('CHT-004 3: asked which, I tap one', async ({ page }) => {
  const db = await start(page, (body) =>
    String(body.text).startsWith('Move')
      ? {
          text: 'Which one?',
          cards: [
            {
              kind: 'which',
              items: [{ id: id(30), type: 'event', title: 'Dentist', when: 'Tue 29 Dec, 14:30' }],
            },
          ],
        }
      : { text: 'Done.' },
  )
  const chat = await open(page)
  await say(page, 'Move the dentist')
  await chat.getByRole('button', { name: 'Dentist' }).click()
  await expect(chat.getByText('Done.')).toBeVisible()
  expect(db.ai_asked.filter((b) => b.task === 'chat').at(-1)?.text).toBe(
    'Dentist, Tue 29 Dec, 14:30',
  )
})

test('CHT-008: a plain reminder is saved without the AI; with no connection, a line is saved as a Note', async ({
  page,
  context,
}) => {
  const db = await start(page)
  const chat = await open(page)
  await say(page, 'Remind me 9am tomorrow to text John')
  await expect(chat.getByText('Text John', { exact: true })).toBeVisible()
  await expect(chat.getByText('Thu 24 Dec, 09:00')).toBeVisible()
  await expect.poll(() => db.items.find((i) => i.title === 'Text John')?.do_on).toBe('2026-12-24')
  expect(db.ai_asked.filter((b) => b.task === 'chat')).toEqual([])

  await context.setOffline(true)
  await say(page, 'ceramics class for the anniversary?')
  await expect(chat.getByText('No connection')).toBeVisible()
  await chat.getByRole('button', { name: 'Save as a Note' }).click()
  await expect(chat.getByText('Ceramics class for the anniversary?', { exact: true })).toBeVisible()
  await context.setOffline(false)
  await expect
    .poll(() => db.items.find((i) => i.title === 'Ceramics class for the anniversary?')?.type)
    .toBe('note')
})

test('CHT-008 2: when it fails, the same message is tried again', async ({ page }) => {
  let n = 0
  const db = await start(page, () => (n++ ? { text: 'Nothing on today.' } : { reason: 'quota' }))
  const chat = await open(page)
  await say(page, 'What’s on?')
  await expect(chat.getByText('The AI’s free quota is used up for today')).toBeVisible()
  await chat.getByRole('button', { name: 'Try again' }).click()
  await expect(chat.getByText('Nothing on today.')).toBeVisible()
  await expect(chat.getByText('What’s on?')).toHaveCount(1)
  const asked = db.ai_asked.filter((b) => b.task === 'chat')
  expect(asked[0]!.id).toBe(asked[1]!.id)
})

test('CHT-013: it knows the Recipe open, on the Variation shown, until I leave it out', async ({
  page,
  isMobile,
}) => {
  const NEW = id(40)
  const db = await start(
    page,
    (_, d) => {
      d.items.push(itemRow({ id: NEW, type: 'variation', title: 'Spicier' }))
      return {
        text: 'Here’s a new variation, as a draft. The original is as it was.',
        cards: [
          {
            kind: 'made',
            items: [made(40, 'Spicier', { type: 'variation', when: 'Katsu curry' })],
          },
        ],
      }
    },
    `/recipes/${KATSU}?variation=${KATSU_STD}`,
    recipes(),
  )
  const chat = await open(page)
  await expect(chat.locator('[data-slot="chat-about"]')).toHaveText('Katsu curry')
  await chat.getByRole('button', { name: 'Make it a bit spicier' }).click()
  await expect(chat.getByText('Draft variation')).toBeVisible()
  const asked = () => db.ai_asked.filter((b) => b.task === 'chat').at(-1)
  expect(asked()).toMatchObject({ open: { item: KATSU, variation: KATSU_STD } })
  await chat.getByRole('button', { name: 'Leave out Katsu curry' }).click()
  await say(page, 'What’s on today?')
  await expect.poll(() => asked()?.open).toBeNull()
  // Its card opens the Recipe; on a phone Chat makes way for it.
  await chat.getByRole('button', { name: 'Spicier', exact: true }).first().click()
  if (isMobile) await expect(chat).toBeHidden()
})

test('CHT-013 5: over an Item’s popup, Chat is used without closing it', async ({ page }) => {
  const db = await start(page, () => ({ text: 'It’s for today.' }))
  await page.getByRole('button', { name: 'Wrap presents' }).first().click()
  const popup = page.getByRole('dialog', { name: 'Wrap presents' })
  await popup.getByRole('button', { name: 'Chat' }).click()
  await expect(panel(page).getByRole('textbox')).toBeFocused()
  await expect(panel(page).locator('[data-slot="chat-about"]')).toHaveText('Wrap presents')
  await say(page, 'When is this?')
  await expect(panel(page).getByText('It’s for today.')).toBeVisible()
  await expect(popup).toBeVisible()
  expect(db.ai_asked.at(-1)).toMatchObject({ open: { item: TASK } })
  await panel(page).getByRole('button', { name: 'Close' }).click()
  await expect(panel(page)).toBeHidden()
  await expect(popup).toBeVisible()
  await popup.getByRole('button', { name: 'Close' }).click()
  await expect(popup).toBeHidden()
})

test('CHT-003: a recipe written is checked before anything is saved', async ({ page }) => {
  const db = await start(page, () => ({
    text: 'Here’s a draft. Nothing is saved until you keep it.',
    cards: [
      {
        kind: 'recipe',
        link: null,
        recipe: {
          name: 'Egg fried rice',
          category: 'Dinner',
          cuisine: 'Chinese',
          protein: [],
          carbs: ['Rice'],
          servings: 2,
          prepMin: 5,
          cookMin: 10,
          notes: '',
          steps: ['Fry it.'],
          lines: [
            {
              group: null,
              name: 'Egg',
              pantryId: null,
              aisle: 'chilled',
              defaultUnit: null,
              qty: 2,
              qtyMax: null,
              approx: false,
              unit: null,
            },
          ],
        },
      },
    ],
  }))
  const chat = await open(page)
  await say(page, 'Create a recipe for egg fried rice')
  await expect(chat.getByText('Serves 2 · 15 min · 1 ingredient')).toBeVisible()
  const before = db.items.length
  await chat.getByRole('button', { name: 'Check draft' }).click()
  await expect(page.getByRole('heading', { name: 'Check the draft' })).toBeVisible()
  expect(db.items.length).toBe(before)
})

/** A picture a browser can read: one red pixel. */
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==',
  'base64',
)

test('CHT-010: a photo is sent small, shown until read, then only named', async ({ page }) => {
  const db = await start(page, () => ({
    text: '1 Event to add.',
    cards: [
      {
        kind: 'confirm',
        state: 'waiting',
        choices: [{ ...made(61, 'Winter Lights'), when: 'Sat 16 Jan, 18:30', act: null }],
      },
    ],
  }))
  const chat = await open(page)
  const choose = () =>
    chat
      .locator('input[type=file]')
      .setInputFiles({ name: 'poster.png', mimeType: 'image/png', buffer: PNG })
  await expect(chat.getByRole('button', { name: 'Send' })).toBeDisabled()
  await choose()
  await expect(chat.getByRole('img', { name: 'To send' })).toBeVisible()
  await chat.getByRole('button', { name: 'Remove photo' }).click()
  await expect(chat.getByRole('img', { name: 'To send' })).toBeHidden()
  await choose()
  // A photo needs no words.
  await chat.getByRole('button', { name: 'Send' }).click()
  await expect(chat.getByText('Winter Lights')).toBeVisible()
  await expect(chat.getByText('Photo', { exact: true })).toBeVisible()
  // As the server keeps it too, read again.
  await page.reload()
  await open(page)
  await expect(chat.getByText('Photo', { exact: true })).toBeVisible()
  await expect(chat.getByRole('img', { name: 'To send' })).toBeHidden()
  const asked = db.ai_asked.find((a) => a.task === 'chat')!
  expect(asked.photo).toMatchObject({ mime: 'image/webp' })
})

test('CHT-011: what it suggests says why, and an outfit its garments', async ({ page }) => {
  await start(page, () => ({
    text: '1 Outfit to add.',
    cards: [
      {
        kind: 'confirm',
        state: 'waiting',
        choices: [
          {
            ...made(62, 'Outfit'),
            type: 'outfit_worn',
            when: 'Sat 26 Dec',
            act: null,
            why: 'Smart enough for lunch',
            garments: [
              { id: id(63), title: 'White shirt' },
              { id: id(64), title: 'Navy chinos' },
            ],
          },
        ],
      },
    ],
  }))
  const chat = await open(page)
  await say(page, 'What should I wear on Saturday?')
  await expect(chat.getByText('White shirt, Navy chinos. Smart enough for lunch')).toBeVisible()
  await expect(chat.getByRole('button', { name: 'Add', exact: true })).toBeVisible()
})

test('CHT-012: what I say goes in the box after what I typed, to send or correct; a browser that can’t has no microphone', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const w = window as unknown as Record<string, unknown>
    w.SpeechRecognition = undefined
    w.webkitSpeechRecognition = class {
      onresult?: (e: unknown) => void
      onend?: () => void
      start() {
        w.hear = (words: string) => this.onresult?.({ results: [[{ transcript: words }]] })
      }
      stop() {
        this.onend?.()
      }
      abort() {
        this.onend?.()
      }
    }
  })
  await start(page, () => ({ text: 'Hm.' }))
  const chat = await open(page)
  const box = chat.getByRole('textbox', { name: 'Message' })
  const speak = chat.getByRole('button', { name: 'Speak' })
  const hear = (words: string) =>
    page.evaluate((w) => (window as unknown as { hear: (w: string) => void }).hear(w), words)
  await box.fill('Dinner')
  await speak.click()
  await expect(speak).toHaveAttribute('aria-pressed', 'true')
  await hear('on Friday')
  await expect(box).toHaveValue('Dinner on Friday')
  await hear('on Friday at seven')
  await expect(box).toHaveValue('Dinner on Friday at seven')
  await speak.click()
  await expect(speak).toHaveAttribute('aria-pressed', 'false')
  await expect(box).toHaveValue('Dinner on Friday at seven')
  // Sent while still listening, what comes after isn't put in the box.
  await speak.click()
  await chat.getByRole('button', { name: 'Send' }).click()
  await hear('too late')
  await expect(box).toHaveValue('')
})

test('CHT-012 2: no microphone where the browser has none', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as Record<string, unknown>
    w.SpeechRecognition = undefined
    w.webkitSpeechRecognition = undefined
  })
  await start(page)
  const chat = await open(page)
  await expect(chat.getByRole('button', { name: 'Add a photo' })).toBeVisible()
  await expect(chat.getByRole('button', { name: 'Speak' })).toBeHidden()
})
