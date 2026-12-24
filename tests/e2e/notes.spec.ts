import { expect, test, type Page } from '@playwright/test'
import { itemRow, standIn } from './stand-in'

// The service worker fetches photos itself, past the stand-in: once it has
// taken over, a photo never comes.
test.use({ serviceWorkers: 'block' })

const id = (n: number) => `01990000-0000-7000-8000-0000000001${String(n).padStart(2, '0')}`
const PHOTO = '3f2a1c4e-0000-4000-8000-000000000001'
/** A 1 × 1 WebP: the stand-in's photo. */
const WEBP = Buffer.from('UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA', 'base64')

const rows = () => ({
  items: [
    itemRow({
      id: id(1),
      type: 'note',
      title: 'Japan packing list',
      body: '- [x] Passport\n- [ ] Plug adapters',
      created_at: '2026-09-01T09:00:00Z',
      updated_at: '2026-10-05T09:00:00Z',
    }),
    itemRow({
      id: id(2),
      type: 'note',
      title: 'House details',
      body: 'Boiler: Worcester Greenstar',
      created_at: '2026-09-03T09:00:00Z',
      updated_at: '2026-10-09T09:00:00Z',
    }),
    itemRow({
      id: id(3),
      type: 'note',
      title: '',
      body: '**Standing desk**\nFlexispot E7',
      created_at: '2026-09-02T09:00:00Z',
      updated_at: '2026-10-08T09:00:00Z',
    }),
    itemRow({ id: id(4), type: 'task', title: 'Renew car insurance' }),
  ],
  labels: [
    { id: 'l-home', name: 'Home' },
    { id: 'l-travel', name: 'Travel' },
    { id: 'l-car', name: 'Car' },
  ],
  item_labels: [
    { item_id: id(1), label_id: 'l-travel' },
    { item_id: id(2), label_id: 'l-home' },
  ],
  marks: [{ item_id: id(1) }],
})

async function start(page: Page, more: Parameters<typeof standIn>[1] = {}) {
  const db = await standIn(page, { signedIn: true, rows: rows(), ...more })
  await page.goto('/notes')
  await expect(page.getByRole('heading', { name: 'Notes', level: 1 })).toBeVisible()
  return db
}

const cards = (page: Page) => page.locator('[data-slot="note-card"]')
const card = (page: Page, title: string) => page.getByRole('button', { name: title, exact: true })
const note = (page: Page) => page.getByRole('textbox', { name: 'Note' })
const blocks = (page: Page) => note(page).locator('[data-block]')

/** Back to the Notes page: Close on a computer, the back link on a phone. */
async function closeNote(page: Page, isMobile: boolean) {
  if (isMobile) await page.getByRole('button', { name: 'Notes' }).click()
  else await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click()
  await expect(page).toHaveURL(/\/notes(\?.*)?$/)
}

/** A new Note, its title typed and the cursor in its body. */
async function newNote(page: Page, title: string) {
  await page.getByRole('button', { name: 'New note' }).click()
  const field = page.getByRole('textbox', { name: 'Title' })
  await expect(field).toBeFocused()
  await field.fill(title)
  await field.press('Enter')
  await expect(note(page)).toBeFocused()
  // The editor (ProseMirror) puts its caret back once, 20ms after taking focus,
  // and on a busy machine later: a timer due after it runs after it, so typing
  // and selecting at a test's speed isn't undone.
  await page.evaluate(() => new Promise((done) => setTimeout(done, 40)))
}

const bodyOf = (db: Awaited<ReturnType<typeof start>>, title: string) => () =>
  db.items.find((i) => i.title === title)?.body

test('NTE-001, NTE-003: pinned Notes first, then the rest, one grid without headings', async ({
  page,
}) => {
  await start(page)
  await expect(page.getByRole('tab')).toHaveCount(0)
  await expect(page.getByRole('heading', { level: 2 })).toHaveCount(0)
  await expect(cards(page)).toHaveText([
    /^Japan packing list.*Passport.*Plug adapters.*Travel$/,
    /^House details/,
    // No title: its first line stands in, without its marks.
    /^Standing deskFlexispot E7$/,
  ])
  await expect(page.getByText('Renew car insurance')).toBeHidden()
})

test('NTE-003: a pinned card’s pin unpins it; on a computer a hovered card’s pins it', async ({
  page,
  isMobile,
}) => {
  const db = await start(page)
  const pin = (title: string) =>
    cards(page).filter({ hasText: title }).getByRole('button', { name: 'Pin' })
  await expect(pin('Japan packing list')).toHaveAttribute('aria-pressed', 'true')
  await pin('Japan packing list').click()
  await expect.poll(() => db.marks.length).toBe(0)
  await expect(page).toHaveURL(/\/notes$/)
  await expect(cards(page).first()).toHaveText(/^House details/)
  if (isMobile) {
    await expect(pin('House details')).toBeHidden()
    return
  }
  await cards(page).filter({ hasText: 'Standing desk' }).hover()
  await pin('Standing desk').click()
  await expect(cards(page).first()).toHaveText(/^Standing desk/)
  await expect.poll(() => db.marks).toEqual([{ item_id: id(3) }])
})

test('NTE-009: search narrows to the Notes with every word, pinned still first', async ({
  page,
}) => {
  await start(page)
  const search = page.getByRole('searchbox', { name: 'Search notes' })
  await search.fill('flexi')
  await expect(cards(page)).toHaveText([/^Standing desk/])
  await search.fill('a')
  await expect(cards(page).first()).toHaveText(/^Japan packing list/)
  await search.fill('nothing here')
  await expect(page.getByRole('heading', { name: 'No notes match' })).toBeVisible()
})

test('NTE-002: Labels, a menu of ticks, narrow the page; Clear shows all', async ({
  page,
  isMobile,
}) => {
  const db = await start(page)
  await card(page, 'Japan packing list').click()
  await page.getByRole('button', { name: 'Label', exact: true }).click()
  await page.getByRole('checkbox', { name: 'Home' }).click()
  await page.keyboard.press('Escape')
  await expect.poll(() => db.item_labels.filter((r) => r.item_id === id(1)).length).toBe(2)
  await closeNote(page, isMobile)

  await page.getByRole('button', { name: 'Labels' }).click()
  await expect(page.getByRole('menuitemcheckbox')).toHaveText(['Car', 'Home', 'Travel'])
  await page.getByRole('menuitemcheckbox', { name: 'Home' }).click()
  await page.keyboard.press('Escape')
  await expect(cards(page)).toHaveText([/^Japan packing list/, /^House details/])
  await page.getByRole('button', { name: 'Labels, 1 ticked' }).click()
  await page.getByRole('menuitemcheckbox', { name: 'Home' }).click()
  await page.getByRole('menuitemcheckbox', { name: 'Car' }).click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('heading', { name: 'No notes labelled Car' })).toBeVisible()
  await page.getByRole('button', { name: 'Labels, 1 ticked' }).click()
  await page.getByRole('menuitem', { name: 'Clear' }).click()
  await expect(cards(page)).toHaveCount(3)
})

test('NTE-010: sort by Created or Title, kept in the address, pinned first', async ({ page }) => {
  await start(page)
  await page.getByRole('button', { name: /^Sort: Edited/ }).click()
  await page.getByRole('menuitem', { name: 'Title' }).click()
  await expect(page).toHaveURL(/sort=title/)
  await expect(cards(page)).toHaveText([/^Japan/, /^House/, /^Standing/])
  await page.getByRole('button', { name: /^Sort: Title/ }).click()
  await page.getByRole('menuitem', { name: 'Created' }).click()
  await expect(cards(page)).toHaveText([/^Japan/, /^House/, /^Standing/])
  await page.getByRole('button', { name: /^Sort: Created/ }).click()
  await page.getByRole('menuitem', { name: 'Created, descending: reverse' }).click()
  await expect(page).toHaveURL(/dir=asc/)
  await expect(cards(page)).toHaveText([/^Japan/, /^Standing/, /^House/])
})

test('NTE-001: a new Note is kept as I type, and is there when I come back', async ({
  page,
  isMobile,
}) => {
  const db = await start(page)
  await newNote(page, 'Gift ideas')
  await expect(blocks(page)).toHaveCount(1)
  await page.keyboard.type('- Le Creuset pan')
  await page.keyboard.press('Enter')
  await page.keyboard.type('Kinto mug')
  await expect.poll(bodyOf(db, 'Gift ideas')).toBe('- Le Creuset pan\n- Kinto mug')
  await closeNote(page, isMobile)
  await expect(cards(page).filter({ hasText: 'Gift ideas' })).toHaveText(
    /^Gift ideas.*Le Creuset pan.*Kinto mug/,
  )

  await card(page, 'Gift ideas').click()
  await expect(page.getByRole('textbox', { name: 'Title' })).toHaveValue('Gift ideas')
  await expect(note(page)).toContainText('Kinto mug')
})

test('NTE-001: a new Note closed untouched leaves nothing behind', async ({ page, isMobile }) => {
  const db = await start(page)
  await page.getByRole('button', { name: 'New note' }).click()
  await expect(page.getByRole('textbox', { name: 'Title' })).toBeFocused()
  await closeNote(page, isMobile)
  await expect(cards(page)).toHaveCount(3)
  expect(db.items).toHaveLength(4)
})

test('NTE-004: the keys and Markdown’s shortcuts; a ticked line stays ticked', async ({ page }) => {
  const db = await start(page)
  await newNote(page, 'House jobs')
  await page.keyboard.type('# Jobs')
  await page.keyboard.press('Enter')
  await page.keyboard.type('[ ] Service the boiler')
  // Each key waits for the last to show, as a person's would: on a phone the
  // editor handles Enter a moment after it is pressed.
  const lines = page.getByRole('checkbox', { name: /^Done/ })
  await expect(lines).toHaveCount(1)
  await page.keyboard.press('Enter')
  await expect(lines).toHaveCount(2)
  await page.keyboard.press('Enter')
  await expect(lines).toHaveCount(1)
  await page.keyboard.press('ControlOrMeta+b')
  await page.keyboard.type('Bin day')
  await page.keyboard.press('ControlOrMeta+b')
  await page.keyboard.type(': ')
  await page.keyboard.press('ControlOrMeta+u')
  await page.keyboard.type('Monday')
  await page.keyboard.press('ControlOrMeta+u')
  const paragraphs = note(page).locator('p')
  const before = await paragraphs.count()
  await page.keyboard.press('Enter')
  await expect(paragraphs).toHaveCount(before + 1)
  await page.keyboard.type('---')
  await expect(note(page).locator('hr')).toHaveCount(1)
  await page.keyboard.type('1. Gutters')
  await page.getByRole('checkbox', { name: 'Done: Service the boiler' }).click()
  await expect
    .poll(bodyOf(db, 'House jobs'))
    .toBe('# Jobs\n\n- [x] Service the boiler\n\n**Bin day**: ++Monday++\n\n---\n\n1. Gutters')
})

test('NTE-004: the format bar makes the line a heading, a list or a checklist, and text bold', async ({
  page,
}) => {
  const db = await start(page)
  await newNote(page, 'Garden')
  const bar = page.getByRole('toolbar', { name: 'Format', exact: true })
  await bar.getByRole('button', { name: 'Heading' }).click()
  await page.keyboard.type('Beds')
  await expect(note(page).locator('h1')).toHaveText('Beds')
  await page.keyboard.press('Enter')
  await bar.getByRole('button', { name: 'Checklist' }).click()
  await page.keyboard.type('Weed')
  await page.keyboard.press('Enter')
  await page.keyboard.press('Enter')
  await bar.getByRole('button', { name: 'Bold' }).click()
  await expect(bar.getByRole('button', { name: 'Bold' })).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.type('Mulch')
  await expect.poll(bodyOf(db, 'Garden')).toBe('# Beds\n\n- [ ] Weed\n\n**Mulch**')
})

test('NTE-011: Add a block, then move and delete blocks from the grip', async ({ page }) => {
  const db = await start(page)
  await newNote(page, 'Trip')
  await page.keyboard.type('First')
  await page.getByRole('button', { name: 'Add a block' }).click()
  await expect(blocks(page)).toHaveCount(2)
  await page.keyboard.type('Second')
  await expect.poll(bodyOf(db, 'Trip')).toBe('First\n\n<!-- block -->\n\nSecond')

  // The block being written shows its grip on a phone; hovered, on a computer.
  await blocks(page).nth(1).hover()
  await page.getByRole('button', { name: 'Block' }).nth(1).click()
  await page.getByRole('menuitem', { name: 'Move up' }).click()
  await expect(blocks(page)).toHaveText(['Second', 'First'])
  await expect.poll(bodyOf(db, 'Trip')).toBe('Second\n\n<!-- block -->\n\nFirst')

  await blocks(page).first().hover()
  await page.getByRole('button', { name: 'Block' }).first().click()
  await page.getByRole('menuitem', { name: 'Delete block' }).click()
  await expect(blocks(page)).toHaveText(['First'])
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(blocks(page)).toHaveText(['Second', 'First'])
})

test('NTE-011: a block is dragged by its grip', async ({ page, isMobile }) => {
  test.skip(isMobile, 'A finger drags the same way; the mouse stands in for it here.')
  const db = await start(page)
  await newNote(page, 'Order')
  await page.keyboard.type('One')
  await page.getByRole('button', { name: 'Add a block' }).click()
  await page.keyboard.type('Two')
  await page.getByRole('button', { name: 'Add a block' }).click()
  await page.keyboard.type('Three')
  await blocks(page).nth(2).hover()
  const grip = page.getByRole('button', { name: 'Block' }).nth(2)
  const from = (await grip.boundingBox())!
  const to = (await blocks(page).first().boundingBox())!
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
  await page.mouse.down()
  await page.mouse.move(from.x + from.width / 2, to.y + 4, { steps: 8 })
  await page.mouse.up()
  await expect(blocks(page)).toHaveText(['Three', 'One', 'Two'])
  await expect
    .poll(bodyOf(db, 'Order'))
    .toBe('Three\n\n<!-- block -->\n\nOne\n\n<!-- block -->\n\nTwo')
})

test('NTE-012: a photo is put in a Note, kept, and shown first on its card', async ({
  page,
  isMobile,
}) => {
  const db = await start(page)
  await newNote(page, 'Paint')
  await page.keyboard.type('The hall')
  const chooser = page.waitForEvent('filechooser')
  await page
    .getByRole('toolbar', { name: 'Format', exact: true })
    .getByRole('button', { name: 'Photo' })
    .click()
  await (await chooser).setFiles({ name: 'hall.png', mimeType: 'image/png', buffer: WEBP })
  await expect(note(page).locator('img')).toHaveCount(1)
  await expect.poll(bodyOf(db, 'Paint')).toMatch(/^The hall\n\n!\[\]\(photo:[0-9a-f-]{36}\)$/)
  await expect.poll(() => db.attachments.filter((a) => a.kind === 'image').length).toBe(1)
  const photo = db.attachments.find((a) => a.kind === 'image')!
  expect(db.files.has(String(photo.path))).toBe(true)
  await closeNote(page, isMobile)
  await expect(cards(page).filter({ hasText: 'Paint' }).locator('img')).toHaveCount(1)
})

test('NTE-012: a photo taken out goes, its file too, once the Note is closed', async ({
  page,
  isMobile,
}) => {
  const db = await start(page)
  db.items.push(
    itemRow({ id: id(5), type: 'note', title: 'Hall', body: `![](photo:${PHOTO})\n\nGrey` }),
  )
  db.attachments.push({ id: PHOTO, item_id: id(5), kind: 'image', path: `${id(5)}/${PHOTO}.webp` })
  db.files.set(`${id(5)}/${PHOTO}.webp`, WEBP)
  await page.reload()
  await card(page, 'Hall').click()
  await note(page).locator('img').click()
  await page.keyboard.press('Delete')
  await expect(note(page).locator('img')).toHaveCount(0)
  await expect.poll(() => db.items.find((i) => i.id === id(5))?.body).toBe('Grey')
  expect(db.attachments).toHaveLength(1)
  await closeNote(page, isMobile)
  await expect.poll(() => db.attachments.length).toBe(0)
  await expect.poll(() => db.files.size).toBe(0)
})

/** Pastes text where the cursor is, as the clipboard would. */
const paste = (page: Page, text: string) =>
  note(page).evaluate((el, t) => {
    const data = new DataTransfer()
    data.setData('text/plain', t)
    el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true }))
  }, text)

test('NTE-013: a pasted link shows its page’s title, as a card on a line of its own', async ({
  page,
}) => {
  const db = await start(page, { ai: { name: 'Hague Blue No. 30' } })
  await newNote(page, 'Paint')
  await paste(page, 'https://www.farrow-ball.com/hague-blue')
  const link = note(page).locator('a[data-link-card]')
  await expect(link).toHaveText(/Hague Blue No\. 30.*farrow-ball\.com/)
  await expect
    .poll(bodyOf(db, 'Paint'))
    .toBe('[Hague Blue No. 30](https://www.farrow-ball.com/hague-blue)')
})

test('NTE-013: a link pasted in a sentence shows as its page’s title, linked', async ({ page }) => {
  const db = await start(page, { ai: { name: 'Kinto mug' } })
  await newNote(page, 'Gifts')
  await page.keyboard.type('Buy ')
  await paste(page, 'https://kinto.co.uk/mug')
  await expect(note(page).locator('a')).toHaveText('Kinto mug')
  await expect.poll(bodyOf(db, 'Gifts')).toBe('Buy [Kinto mug](https://kinto.co.uk/mug)')
})

test('NTE-004 2: on a computer, selected text shows the small bar', async ({ page, isMobile }) => {
  test.skip(isMobile, 'A computer’s bar: a phone has the format bar above its keyboard.')
  const db = await start(page)
  await newNote(page, 'Hall')
  await page.keyboard.type('Grey walls')
  await page.keyboard.press('Shift+Home')
  const small = page.getByRole('toolbar', { name: 'Format selection' })
  await small.getByRole('button', { name: 'Italic' }).click()
  await small.getByRole('button', { name: 'Link' }).click()
  await page.getByRole('textbox', { name: 'Link' }).fill('example.com/grey')
  await page.keyboard.press('Enter')
  await expect.poll(bodyOf(db, 'Hall')).toBe('[*Grey walls*](https://example.com/grey)')
})
