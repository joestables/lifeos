import { expect, test, type Page } from '@playwright/test'
import {
  BIRRIA,
  BIRRIA_V,
  KATSU,
  KATSU_STD,
  PANKO,
  SAUCE,
  SHAKSHUKA,
  SHAKSHUKA_STD,
  id,
  rows,
} from './recipe-rows'
import { ANN, itemRow, standIn, openSearch } from './stand-in'

async function start(page: Page, path = '/recipes') {
  const db = await standIn(page, { signedIn: true, rows: rows() })
  await page.goto(path)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  return db
}

const cards = (page: Page) => page.locator('[data-slot="recipe-card"]')
const cardNames = (page: Page) => cards(page).locator('button:not([aria-label])')

/** New → one of its choices (Joe, 23 October): the PageAction on a computer, the Fab on a phone. */
async function fromNew(page: Page, choice: 'New recipe' | 'New idea') {
  await page
    .getByRole('button', { name: 'New recipe', exact: true })
    .and(page.locator('[aria-haspopup="menu"]'))
    .filter({ visible: true })
    .click()
  await page.getByRole('menuitem', { name: choice }).click()
}

/** On a phone the filters are in a Sheet. */
async function openFilters(page: Page, isMobile: boolean) {
  if (isMobile) await page.getByRole('button', { name: /^Filters/ }).click()
}

/** A Recipe's log: "…" → View log, a Dialog (Joe, 11 December). */
async function viewLog(page: Page) {
  await page.getByRole('button', { name: 'More', exact: true }).first().click()
  await page.getByRole('menuitem', { name: 'View log' }).click()
  const log = page.getByRole('dialog', { name: 'Log' })
  await expect(log).toBeVisible()
  return log
}

test.describe('Recipes', () => {
  test('RCP-001: the library shows Ideas, Drafts and Completes as cards, newest first', async ({
    page,
  }) => {
    await start(page)
    await expect(cardNames(page)).toHaveText([
      'Birria tacos',
      'Shakshuka',
      'Gochujang noodles',
      'Katsu curry',
      'Katsu sauce',
    ])
    // An Idea and a Draft are marked, an Idea with its link's site; Archived Recipes don't show.
    await expect(
      cards(page).filter({ hasText: 'Gochujang noodles' }).getByText('Draft'),
    ).toBeVisible()
    const birria = cards(page).filter({ hasText: 'Birria tacos' })
    await expect(birria.getByText('Idea', { exact: true })).toBeVisible()
    await expect(birria.getByText('youtube.com')).toBeVisible()
    await expect(page.getByText('Old stew')).toHaveCount(0)
    // No Ideas tab: they are the library's (Joe, 10 December).
    await expect(page.getByRole('tab', { name: 'Ideas' })).toHaveCount(0)
  })

  test('RCP-001: search by name, tag or ingredient', async ({ page }) => {
    await start(page)
    const search = page.getByRole('searchbox', { name: 'Search recipes' })
    await search.fill('panko')
    await expect(cardNames(page)).toHaveText(['Katsu curry'])
    await search.fill('korean')
    await expect(cardNames(page)).toHaveText(['Gochujang noodles'])
    // An Idea by its note.
    await search.fill('slow cooker')
    await expect(cardNames(page)).toHaveText(['Birria tacos'])
    await search.fill('nothing like this')
    await expect(page.getByText('No recipes match')).toBeVisible()
  })

  test('RCP-001: filters and sort are kept for next time', async ({ page, isMobile }) => {
    await start(page)
    await openFilters(page, isMobile)
    const pill = (name: string) =>
      page.getByRole('group', { name: 'State' }).getByRole('button', { name, exact: true })
    // State pills, any of them (Joe, 10 December).
    await pill('Idea').click()
    await pill('Draft').click()
    if (isMobile) await page.getByRole('button', { name: 'Show 2 recipes' }).click()
    await expect(cardNames(page)).toHaveText(['Birria tacos', 'Gochujang noodles'])
    await openFilters(page, isMobile)
    await pill('Idea').click()
    await pill('Draft').click()
    await page
      .getByRole('button', { name: 'Dinner', exact: true })
      .or(page.getByRole('checkbox', { name: 'Dinner' }))
      .first()
      .click()
    if (isMobile) await page.getByRole('button', { name: /^Show 2 recipes/ }).click()
    await expect(cardNames(page)).toHaveText(['Gochujang noodles', 'Katsu curry'])
    await page.getByRole('button', { name: /^Sort:/ }).click()
    await page.getByRole('menuitem', { name: 'A–Z' }).click()
    await expect(cardNames(page)).toHaveText(['Gochujang noodles', 'Katsu curry'])
    // Choosing it again reverses it, the menu staying open (RCP-001 6).
    await page.getByRole('button', { name: /^Sort:/ }).click()
    await page.getByRole('menuitem', { name: 'A–Z, ascending: reverse' }).click()
    await expect(page.getByRole('menuitem', { name: 'A–Z, descending: reverse' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(cardNames(page)).toHaveText(['Katsu curry', 'Gochujang noodles'])
    await page.reload()
    await expect(cardNames(page)).toHaveText(['Katsu curry', 'Gochujang noodles'])
    await expect(page.getByRole('button', { name: 'Sort: A–Z, descending' })).toBeVisible()
  })

  test('RCP-001: choosing a filter moves nothing', async ({ page, isMobile }) => {
    await start(page)
    await openFilters(page, isMobile)
    const panel = isMobile
      ? page.getByRole('dialog')
      : page.getByRole('region', { name: 'Filters' })
    const trigger = panel.locator('[data-slot="accordion-trigger"]').first()
    await expect(async () => {
      if ((await trigger.getAttribute('aria-expanded')) !== 'true') await trigger.click()
      await expect(trigger).toHaveAttribute('aria-expanded', 'true', { timeout: 500 })
    }).toPass()
    const chip = panel.locator('[data-slot="accordion-content"]').getByRole('button').first()
    await expect(chip).toBeVisible()
    await page.waitForTimeout(300) // the panel's opening
    const before = await chip.boundingBox()
    await chip.click()
    await expect(trigger).toContainText('1')
    // The count fits the heading, and the tick takes the plus's place.
    expect(await chip.boundingBox()).toEqual(before)
  })

  test('RCP-015: my heart, and the favourites filter', async ({ page, isMobile }) => {
    const db = await start(page)
    await cards(page)
      .filter({ hasText: 'Shakshuka' })
      .getByRole('button', { name: 'Favourite' })
      .click()
    await expect.poll(() => db.marks).toEqual([{ item_id: SHAKSHUKA }])
    await openFilters(page, isMobile)
    await page.getByRole('button', { name: /^Favourites/ }).click()
    await page
      .getByRole('button', { name: 'Mine', exact: true })
      .or(page.getByRole('checkbox', { name: 'Mine' }))
      .first()
      .click()
    if (isMobile) await page.getByRole('button', { name: 'Show 1 recipe' }).click()
    await expect(cardNames(page)).toHaveText(['Shakshuka'])
  })

  test('RCP-006: a new Recipe needs a name no Recipe has, then opens to fill', async ({ page }) => {
    const db = await start(page)
    await fromNew(page, 'New recipe')
    const dialog = page.getByRole('dialog', { name: 'New recipe' })
    await dialog.getByLabel('Name').fill('katsu  CURRY')
    await dialog.getByRole('button', { name: 'Save' }).click()
    await expect(dialog.getByText('You already have a recipe with this name')).toBeVisible()
    // An archived one is out of sight: it says so (Joe, 26 October).
    await dialog.getByLabel('Name').fill('Old stew')
    await expect(dialog.getByText('An archived recipe of yours has this name')).toBeVisible()
    await dialog.getByLabel('Name').fill('Chicken shawarma')
    // A Draft needs a category and a cuisine (RCP-010 6).
    await dialog.getByRole('button', { name: 'Save' }).click()
    await expect(dialog.getByText('A recipe needs a category and a cuisine')).toBeVisible()
    await dialog.getByRole('button', { name: 'Category' }).click()
    await page.getByRole('checkbox', { name: 'Dinner' }).click()
    // One choice: the picker closes on it (Joe, 11 December).
    await expect(page.getByRole('checkbox', { name: 'Dinner' })).toBeHidden()
    await dialog.getByRole('button', { name: 'Cuisine' }).click()
    await page.getByRole('textbox', { name: 'Cuisine' }).fill('Middle Eastern')
    await page.getByRole('textbox', { name: 'Cuisine' }).press('Enter')
    await dialog.getByRole('button', { name: 'Save' }).click()
    await expect(page.getByRole('heading', { name: 'Edit variation' })).toBeVisible()
    await expect
      .poll(() => db.items.find((i) => i.title === 'Chicken shawarma')?.status)
      .toBe('active')
    const made = db.items.find((i) => i.title === 'Chicken shawarma')!
    await expect
      .poll(() => db.recipe.find((r) => r.item_id === made.id)?.cuisine)
      .toBe('Middle Eastern')
    expect(db.values).toEqual([
      expect.objectContaining({ kind: 'cuisine', name: 'Middle Eastern' }),
    ])
    // Done shows the new Recipe.
    await page.getByRole('button', { name: 'Done' }).click()
    await expect(page.getByRole('heading', { name: 'Chicken shawarma', level: 1 })).toBeVisible()
  })

  test('RCP-002: an Idea needs only a name, shows among the Recipes, and becomes a Draft', async ({
    page,
    isMobile,
  }) => {
    const db = await start(page)
    await fromNew(page, 'New idea')
    const dialog = page.getByRole('dialog', { name: 'New idea' })
    // As New recipe: a photo first, and no keyboard as it opens (Joe, 10 December).
    const photoAt = await dialog.getByText('Add a photo').boundingBox()
    const nameAt = await dialog.getByLabel('Name').boundingBox()
    expect(photoAt!.y).toBeLessThan(nameAt!.y)
    await expect(dialog.getByLabel('Name')).not.toBeFocused()
    await dialog.getByLabel('Name').fill('Crispy chilli beef')
    await dialog.getByLabel('Link 1').fill('https://www.tiktok.com/@kian/video/7')
    await dialog.getByLabel('Note').fill('Double fry the beef')
    await dialog.getByRole('button', { name: 'Save' }).click()
    await expect(cardNames(page).first()).toHaveText('Crispy chilli beef')
    await expect(cards(page).first().getByText('tiktok.com')).toBeVisible()
    await expect
      .poll(() => db.items.find((i) => i.title === 'Crispy chilli beef')?.status)
      .toBe('idea')
    // Make it a draft: its category and cuisine first, then its Variation to fill.
    await page.getByRole('button', { name: 'Birria tacos' }).click()
    await page
      .getByRole('dialog', { name: 'Idea' })
      .getByRole('button', { name: 'Make it a draft' })
      .click()
    const drafting = page.getByRole('dialog', { name: 'Make it a draft' })
    await drafting.getByRole('button', { name: 'Category' }).click()
    await page.getByRole('checkbox', { name: 'Dinner' }).click()
    // One choice: the picker closes on it (Joe, 11 December).
    await expect(page.getByRole('checkbox', { name: 'Dinner' })).toBeHidden()
    await drafting.getByRole('button', { name: 'Cuisine' }).click()
    await page.getByRole('textbox', { name: 'Cuisine' }).fill('Mexican')
    await page.getByRole('textbox', { name: 'Cuisine' }).press('Enter')
    await drafting.getByRole('button', { name: 'Make it a draft' }).click()
    await expect(page.getByRole('heading', { name: 'Edit variation' })).toBeVisible()
    await expect.poll(() => db.items.find((i) => i.id === BIRRIA)?.status).toBe('active')
    expect(db.recipe.find((r) => r.item_id === BIRRIA)).toMatchObject({
      category: 'Dinner',
      cuisine: 'Mexican',
    })
    void isMobile
  })

  test('RCP-002: an Idea opens in a popup, notes only, and is deleted, not archived', async ({
    page,
    isMobile,
  }) => {
    const db = await start(page)
    await page.getByRole('button', { name: 'Birria tacos' }).click()
    const dialog = page.getByRole('dialog', { name: 'Idea' })
    await expect(dialog.getByLabel('Note')).toHaveValue('Find one without the slow cooker')
    await expect(dialog.getByText('Ingredients')).toHaveCount(0)
    await dialog.getByLabel('Note').fill('A slow cooker one is fine')
    await dialog.getByRole('button', { name: 'Remove link 1' }).click()
    await dialog.getByRole('button', { name: 'Done' }).click()
    await expect(dialog).toBeHidden()
    await expect
      .poll(() => db.variation.find((v) => v.item_id === BIRRIA_V))
      .toMatchObject({ notes: 'A slow cooker one is fine', sources: [] })
    // Its own link opens the popup too, never a page.
    await page.goto(`/recipes/${BIRRIA}`)
    await expect(page.getByRole('dialog', { name: 'Idea' })).toBeVisible()
    await page.keyboard.press('Escape')
    // Several chosen: Delete only.
    if (isMobile) {
      const r = cards(page).filter({ hasText: 'Birria tacos' })
      await r.dispatchEvent('pointerdown', { pointerType: 'touch', isPrimary: true })
      await page.waitForTimeout(700)
      await r.dispatchEvent('pointerup', { pointerType: 'touch', isPrimary: true })
    } else {
      await page.getByRole('button', { name: 'Select' }).click()
      await page.getByRole('checkbox', { name: 'Birria tacos' }).click()
    }
    await expect(page.getByRole('button', { name: 'Archive' })).toHaveCount(0)
    await page.getByRole('button', { name: 'Delete' }).click()
    await expect.poll(() => db.items.find((i) => i.id === BIRRIA)?.archived_at).toBeTruthy()
  })

  test('RCP-004, RCP-010: choose several and archive them, with Undo', async ({
    page,
    isMobile,
  }) => {
    const db = await start(page)
    if (isMobile) {
      // A long press by touch starts choosing, with the pressed card chosen.
      const card = cards(page).filter({ hasText: 'Shakshuka' })
      await card.dispatchEvent('pointerdown', { pointerType: 'touch', isPrimary: true })
      await page.waitForTimeout(700)
      await card.dispatchEvent('pointerup', { pointerType: 'touch', isPrimary: true })
      await expect(page.getByText('1 selected')).toBeVisible()
    } else {
      await page.getByRole('button', { name: 'Select' }).click()
      await page.getByRole('checkbox', { name: 'Shakshuka' }).click()
    }
    await page.getByRole('checkbox', { name: 'Katsu sauce' }).click()
    // An Idea among them: Archive takes the Recipes only (Joe, 10 December).
    await page.getByRole('checkbox', { name: 'Birria tacos' }).click()
    await expect(page.getByText('3 selected')).toBeVisible()
    await page.getByRole('button', { name: 'Archive' }).click()
    await expect(cardNames(page)).toHaveText(['Birria tacos', 'Gochujang noodles', 'Katsu curry'])
    await expect.poll(() => db.items.find((i) => i.id === SHAKSHUKA_STD)?.status).toBe('cancelled')
    expect(db.items.find((i) => i.id === BIRRIA)?.status).toBe('idea')
    await page.getByRole('button', { name: 'Undo' }).click()
    await expect(cardNames(page)).toHaveCount(5)
    await expect.poll(() => db.items.find((i) => i.id === SHAKSHUKA_STD)?.status).toBe('done')
  })

  test('RCP-005, RCP-008: a Recipe to read, its references opening the other Recipe', async ({
    page,
  }) => {
    await start(page)
    await cards(page)
      .filter({ hasText: 'Katsu curry' })
      .getByRole('button', { name: 'Katsu curry' })
      .click()
    await expect(page.getByRole('heading', { name: 'Katsu curry', level: 1 })).toBeVisible()
    // Prep, Cook and Serves as figures in the hero (ADR-0070).
    await expect(page.locator('[data-slot="recipe-figures"] > div')).toHaveText([
      'Prep20min',
      'Cook25min',
      'Serves4',
    ])
    for (const fact of ['Dinner', 'Japanese', 'Chicken', 'Quick'])
      await expect(page.getByText(fact, { exact: true })).toBeVisible()
    await expect(page.getByText('For the sauce')).toBeVisible()
    await expect(page.getByText('1–2 tbsp')).toBeVisible()
    await expect(page.getByText('100 g')).toBeVisible()
    await page.getByRole('button', { name: 'Katsu sauce' }).click()
    await expect(page.getByRole('heading', { name: 'Katsu sauce', level: 1 })).toBeVisible()
    await page.goBack()
    await expect(page.getByRole('heading', { name: 'Katsu curry', level: 1 })).toBeVisible()
  })

  test('RCP-007, RCP-008: editing lines and steps, kept as they are left', async ({ page }) => {
    const db = await start(page, `/recipes/${KATSU}?edit=variation`)
    void db
    await expect(page.getByRole('heading', { name: 'Edit variation' })).toBeVisible()
    // "200 g chorizo" typed whole: read into its boxes, kept as typed.
    await page.getByRole('button', { name: 'Add an ingredient' }).click()
    const ingredient = page.getByRole('textbox', { name: 'Ingredient' }).last()
    await ingredient.fill('200 g chorizo')
    await page.getByRole('button', { name: 'Keep as typed' }).click()
    await expect
      .poll(() => db.variation_lines.find((l) => l.text === 'Chorizo'))
      .toMatchObject({ qty: 200, unit: 'g', pantry_id: null })
    // A Pantry match, chosen with Enter.
    await page.getByRole('button', { name: 'Add an ingredient' }).click()
    await page.getByRole('textbox', { name: 'Ingredient' }).last().fill('pank')
    await expect(page.getByRole('option', { name: 'Panko breadcrumbs' })).toBeVisible()
    await page.getByRole('textbox', { name: 'Ingredient' }).last().press('Enter')
    await expect.poll(() => db.variation_lines.filter((l) => l.pantry_id === PANKO)).toHaveLength(2)
    // A new name added to the Pantry, its aisle chosen (Joe, 20 October).
    await page.getByRole('button', { name: 'Add an ingredient' }).click()
    await page.getByRole('textbox', { name: 'Ingredient' }).last().fill('2 tbsp Gochujang')
    await page.getByRole('button', { name: 'Add "2 tbsp Gochujang" to the Pantry' }).click()
    const pantry = page.getByRole('dialog', { name: 'Add to the Pantry' })
    await pantry.getByLabel('Aisle').click()
    await page.getByRole('option', { name: 'Chilled' }).click()
    await pantry.getByRole('button', { name: 'Add' }).click()
    await expect
      .poll(() => db.pantry.find((p) => p.name === 'Gochujang'))
      // PAN-004 1: the line's unit is the entry's default.
      .toMatchObject({ aisle: 'chilled', default_unit: 'tbsp' })
    const gochujang = db.pantry.find((p) => p.name === 'Gochujang')!
    await expect.poll(() => db.variation_lines.some((l) => l.pantry_id === gochujang.id)).toBe(true)
    // An amount changed.
    const honey = page
      .locator('[data-reorder-id]')
      .filter({ has: page.locator('input[value="Honey"]') })
    await honey.getByLabel('Amount').fill('2')
    await honey.getByLabel('Amount').blur()
    await expect
      .poll(() => db.variation_lines.find((l) => l.text === 'Honey'))
      .toMatchObject({ qty: 2, qty_max: null })
    // A step with an "@" reference.
    await page.getByRole('button', { name: 'Add a step' }).click()
    const step = page.getByRole('textbox', { name: 'Step 4' })
    await step.pressSequentially('Serve with @kats')
    await expect(page.getByRole('option', { name: 'Katsu sauce' })).toBeVisible()
    await step.press('Enter')
    await expect(step).toHaveValue('Serve with @Katsu sauce ')
    await step.blur()
    await expect
      .poll(() => db.variation_steps.find((s) => String(s.text).startsWith('Serve with'))?.text)
      .toBe(`Serve with @[Katsu sauce](${SAUCE})`)
    await page.getByRole('button', { name: 'Done' }).click()
    await expect(page.getByRole('heading', { name: 'Katsu curry', level: 1 })).toBeVisible()
    await expect(page.getByText('Chorizo', { exact: true })).toBeVisible()
  })

  test('RCP-009 5: a new Variation from scratch is an empty Draft (Joe, 26 October)', async ({
    page,
  }) => {
    const db = await start(page, `/recipes/${KATSU}`)
    await page.getByRole('button', { name: 'More', exact: true }).first().click()
    await page.getByRole('menuitem', { name: 'New variation' }).click()
    const dialog = page.getByRole('dialog', { name: 'New variation' })
    await expect(dialog.getByLabel('Name')).toBeFocused()
    await dialog.getByLabel('Name').fill('Slow cooker')
    await dialog.getByRole('button', { name: 'Save' }).click()
    await expect(page.getByRole('heading', { name: 'Edit variation' })).toBeVisible()
    await expect(page.getByLabel('Ingredient')).toHaveCount(0)
    await expect.poll(() => db.items.find((i) => i.title === 'Slow cooker')?.status).toBe('active')
    const made = db.items.find((i) => i.title === 'Slow cooker')!
    expect(db.variation_lines.filter((l) => l.variation_id === made.id)).toHaveLength(0)
    expect(db.variation_steps.filter((st) => st.variation_id === made.id)).toHaveLength(0)
  })

  test('RCP-004: a Recipe deleted from its own page, with Undo', async ({ page }) => {
    const db = await start(page, `/recipes/${SHAKSHUKA}`)
    await page.getByRole('button', { name: 'More', exact: true }).first().click()
    await page.getByRole('menuitem', { name: 'Delete recipe' }).click()
    await expect(page.getByRole('heading', { name: 'Recipes', level: 1 })).toBeVisible()
    await expect.poll(() => db.items.find((i) => i.id === SHAKSHUKA)?.archived_at).toBeTruthy()
    await page.getByRole('button', { name: 'Undo' }).click()
    await expect.poll(() => db.items.find((i) => i.id === SHAKSHUKA)?.archived_at).toBeFalsy()
  })

  test('RCP-009: a Variation duplicated, switched to and compared', async ({ page }) => {
    const db = await start(page, `/recipes/${KATSU}`)
    const before = new Set(db.variation_lines.map((l) => String(l.id)))
    await page.getByRole('button', { name: 'More', exact: true }).first().click()
    await page.getByRole('menuitem', { name: 'Duplicate this variation' }).click()
    const dialog = page.getByRole('dialog', { name: 'Duplicate variation' })
    await dialog.getByLabel('Name').fill('Air fryer')
    await dialog.getByRole('button', { name: 'Save' }).click()
    await expect(page.getByRole('heading', { name: 'Edit variation' })).toBeVisible()
    // The copy's lines take the ids the app gave them, so edits reach them.
    await expect
      .poll(() =>
        db.variation_lines
          .filter((l) => !before.has(String(l.id)))
          .map((l) => /^[0-9a-f-]{36}$/.test(String(l.id))),
      )
      .toEqual([true, true, true, true])
    const honey = page
      .locator('[data-reorder-id]')
      .filter({ has: page.locator('input[value="Honey"]') })
    await honey.getByLabel('Amount').fill('3')
    await honey.getByLabel('Amount').blur()
    await page.getByRole('button', { name: 'Done' }).click()
    await expect(page.getByRole('combobox', { name: 'Variation' })).toContainText('Air fryer')
    await page.getByRole('button', { name: 'More', exact: true }).first().click()
    await page.getByRole('menuitem', { name: 'Compare variations' }).click()
    await expect(page.getByRole('heading', { name: 'Compare variations' })).toBeVisible()
    await expect(page.getByText('Differs')).toHaveCount(2)
  })

  test('RCP-011, RCP-012: Cooking scales, picks out the step, times it, and logs how it went', async ({
    page,
  }) => {
    const db = await start(page, `/recipes/${KATSU}`)
    await page.getByRole('button', { name: 'Start cooking' }).click()
    await expect(page.getByText('Cooking · Standard')).toBeVisible()
    await page.getByRole('button', { name: 'More servings' }).first().click()
    await page.getByRole('button', { name: 'More servings' }).first().click()
    await expect(page.getByText('Serves 6').filter({ visible: true }).first()).toBeVisible()
    await expect(page.getByText('150 g')).toBeVisible()
    await expect(page.getByText('1.5–3 tbsp')).toBeVisible()
    await expect(page.getByText('Not scaled')).toBeVisible()
    await page.getByRole('button', { name: "I'm on step 3" }).click()
    await expect(page.getByRole('button', { name: "I'm on step 3" })).toHaveAttribute(
      'aria-current',
      'step',
    )
    await page.getByRole('button', { name: 'Start 12:00' }).click()
    await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible()
    // Leaving and coming back finds it as it was (RCP-011 5).
    await page.reload()
    await expect(page.getByText('Serves 6').filter({ visible: true }).first()).toBeVisible()
    await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible()
    await page.getByRole('button', { name: 'Finish' }).click()
    const dialog = page.getByRole('dialog', { name: 'How did it go?' })
    await dialog.getByRole('radio', { name: '4 out of 5' }).click()
    await dialog.getByLabel('Notes').fill('More honey next time')
    await dialog.getByRole('button', { name: 'Save' }).click()
    await expect(page.getByRole('heading', { name: 'Katsu curry', level: 1 })).toBeVisible()
    await expect
      .poll(() => db.cooks)
      .toEqual([
        expect.objectContaining({
          variation_id: KATSU_STD,
          verdict: 4,
          notes: 'More honey next time',
          servings: 6,
        }),
      ])
    await expect(page.getByText('Cooked once · last')).toBeVisible()
    // The log is behind "…" → View log (Joe, 11 December).
    const log = await viewLog(page)
    await expect(log.getByText('More honey next time')).toBeVisible()
  })

  test('RCP-006 4: swiped back mid-edit, what was typed is kept', async ({ page }) => {
    const db = await start(page, `/recipes/${KATSU}`)
    await page.getByRole('button', { name: 'Edit', exact: true }).click()
    await page.getByLabel('Serves').fill('6')
    const honey = page
      .locator('[data-reorder-id]')
      .filter({ has: page.locator('input[value="Honey"]') })
    await honey.getByLabel('Amount').fill('3')
    // Back without leaving the box: the browser's back, as a swipe does.
    await page.goBack()
    await expect(page.getByRole('heading', { name: 'Katsu curry', level: 1 })).toBeVisible()
    await expect.poll(() => db.variation.find((v) => v.item_id === KATSU_STD)?.servings).toBe(6)
    await expect.poll(() => db.variation_lines.find((l) => l.text === 'Honey')?.qty).toBe(3)
  })

  test('RCP-008 1: editing, Backspace in an empty step removes it', async ({ page }) => {
    const db = await start(page, `/recipes/${KATSU}?edit=variation`)
    const steps = page.getByRole('textbox', { name: /^Step \d$/ })
    await expect(steps).toHaveCount(3)
    await page.getByRole('textbox', { name: 'Step 3' }).click()
    await page.getByRole('textbox', { name: 'Step 3' }).press('End')
    await page.keyboard.press('Enter')
    await expect(steps).toHaveCount(4)
    await expect(page.getByRole('textbox', { name: 'Step 4' })).toBeFocused()
    await page.keyboard.press('Backspace')
    await expect(steps).toHaveCount(3)
    await expect(page.getByRole('textbox', { name: 'Step 3' })).toBeFocused()
    expect(db.variation_steps.filter((s) => s.variation_id === KATSU_STD)).toHaveLength(3)
  })

  test('RCP-013: an edit says Edited, and I say what changed if I want to', async ({ page }) => {
    const db = await start(page, `/recipes/${KATSU}?edit=variation`)
    await page.getByLabel('Serves').fill('6')
    await page.getByLabel('Serves').blur()
    await page.getByLabel('Source 1', { exact: true }).fill('https://www.justonecookbook.com/katsu')
    await page.getByLabel('Source 1', { exact: true }).blur()
    await expect
      .poll(() => db.variation.find((v) => v.item_id === KATSU_STD)?.sources)
      .toEqual(['https://www.justonecookbook.com/katsu'])
    await page.getByRole('button', { name: 'Remove source 1' }).click()
    await expect.poll(() => db.variation.find((v) => v.item_id === KATSU_STD)?.sources).toEqual([])
    // Servings and sources aren't an edit (Joe, 23 October); an amount is.
    await page.getByRole('button', { name: 'Done' }).click()
    const log = await viewLog(page)
    await expect(log.getByText('Edited', { exact: true })).toHaveCount(0)
    await page.keyboard.press('Escape')
    await expect(log).toBeHidden()
    await page.getByRole('button', { name: 'Edit', exact: true }).click()
    const honey = page
      .locator('[data-reorder-id]')
      .filter({ has: page.locator('input[value="Honey"]') })
    await honey.getByLabel('Amount').fill('3')
    await honey.getByLabel('Amount').blur()
    await expect.poll(() => db.variation_lines.find((l) => l.text === 'Honey')?.qty).toBe(3)
    await page.getByRole('button', { name: 'Done' }).click()
    await viewLog(page)
    await expect(log.getByText('Edited', { exact: true })).toBeVisible()
    await expect(log.getByText('Serves 4 → 6')).toHaveCount(0)
    await log.getByRole('button', { name: 'More', exact: true }).first().click()
    await page.getByRole('menuitem', { name: 'Say what changed' }).click()
    await page
      .getByRole('dialog', { name: 'What changed?' })
      .getByLabel('What changed')
      .fill('Serves six now')
    await page
      .getByRole('dialog', { name: 'What changed?' })
      .getByRole('button', { name: 'Save' })
      .click()
    await expect(log.getByText('Serves six now')).toBeVisible()
    await expect
      .poll(() => db.change_notes)
      .toEqual([expect.objectContaining({ note: 'Serves six now' })])
  })

  test('RCP-013: View log shows a long log twenty to a page', async ({ page }) => {
    const cooks = Array.from({ length: 30 }, (_, i) => ({
      id: id(60 + i),
      variation_id: KATSU_STD,
      person_id: ANN.id,
      cooked_at: `2026-09-${String(i + 1).padStart(2, '0')}T19:00:00Z`,
      verdict: 4,
      notes: null,
      servings: 4,
      meal_id: null,
      snapshot: {},
    }))
    await standIn(page, { signedIn: true, rows: { ...rows(), cooks } })
    await page.goto(`/recipes/${KATSU}`)
    // The log isn't on the page (Joe, 11 December).
    await expect(page.getByRole('heading', { name: 'Log' })).toHaveCount(0)
    const dialog = await viewLog(page)
    await expect(dialog.getByText('Cooked', { exact: true })).toHaveCount(20)
    await expect(dialog.getByRole('button', { name: 'Previous page' })).toBeDisabled()
    await dialog.getByRole('button', { name: '2', exact: true }).click()
    await expect(dialog.getByText('Cooked', { exact: true })).toHaveCount(10)
    await expect(dialog.getByRole('button', { name: 'Next page' })).toBeDisabled()
    await dialog.getByRole('button', { name: 'Previous page' }).click()
    await expect(dialog.getByText('Cooked', { exact: true })).toHaveCount(20)
  })

  test('RCP-016, SRC-003: Search finds Recipes and Ideas by name, tag or ingredient', async ({
    page,
  }) => {
    await start(page)
    await openSearch(page)
    const input = page.getByRole('combobox', { name: 'Search' })
    await input.fill('panko')
    const list = page.getByRole('listbox', { name: 'Search' })
    await expect(list.getByRole('group', { name: 'Recipes' }).getByRole('option')).toHaveText([
      /Katsu curry/,
    ])
    // Each shows its state; an Archived one is found, marked so (SRC-003 1).
    await expect(list.getByRole('option', { name: /Katsu curry/ })).toContainText('Complete')
    await input.fill('stew')
    await expect(list.getByRole('option', { name: /Old stew/ })).toContainText('Archived')
    // A Variation is found as its Recipe, never on its own.
    await input.fill('standard')
    await expect(list.getByRole('group', { name: 'Variations' })).toHaveCount(0)
    await input.fill('panko')
    await list.getByRole('option', { name: /Katsu curry/ }).click()
    await expect(page.getByRole('heading', { name: 'Katsu curry', level: 1 })).toBeVisible()
  })

  test('RCP-002: a Thought sorted into a Recipe is an Idea', async ({ page }) => {
    const db = await standIn(page, {
      signedIn: true,
      rows: {
        ...rows(),
        items: [
          ...rows().items!,
          itemRow({ id: id(50), type: 'thought', title: 'Crispy chilli beef' }),
        ],
      },
    })
    await page.goto('/notes?tab=thoughts')
    const row = page.locator('[data-slot="item-row"]').filter({ hasText: 'Crispy chilli beef' })
    await row.getByRole('button', { name: 'More', exact: true }).click()
    await page.getByRole('menuitem', { name: 'Recipe' }).click()
    await expect(row).toBeHidden()
    await expect.poll(() => db.items.find((i) => i.id === id(50))?.type).toBe('recipe')
    await page.getByRole('button', { name: 'Open' }).click()
    await expect(page.getByRole('dialog', { name: 'Idea' }).getByLabel('Name')).toHaveValue(
      'Crispy chilli beef',
    )
  })

  test('RCP-010: an archived Recipe leaves the library and comes back as it was from Settings', async ({
    page,
  }) => {
    const db = await start(page, `/recipes/${KATSU}`)
    await page.getByRole('button', { name: 'More', exact: true }).first().click()
    await page.getByRole('menuitem', { name: 'Archive' }).click()
    await expect(page.getByRole('heading', { name: 'Recipes', level: 1 })).toBeVisible()
    await expect(cardNames(page)).toHaveText([
      'Birria tacos',
      'Shakshuka',
      'Gochujang noodles',
      'Katsu sauce',
    ])
    await expect.poll(() => db.items.find((i) => i.id === KATSU_STD)?.status).toBe('cancelled')
    await page.goto('/settings')
    await page.getByRole('link', { name: /Archived recipes/ }).click()
    const row = page.locator('[data-slot="item-row"]').filter({ hasText: 'Katsu curry' })
    await row.getByRole('button', { name: 'Bring back' }).click()
    await expect(row).toBeHidden()
    await expect.poll(() => db.items.find((i) => i.id === KATSU)?.status).toBe('done')
    await page.goto('/recipes')
    await expect(cardNames(page)).toHaveText([
      'Birria tacos',
      'Shakshuka',
      'Gochujang noodles',
      'Katsu curry',
      'Katsu sauce',
    ])
  })

  test('RCP-012, RCP-013: a cook from earlier, what was cooked, and my verdict changed', async ({
    page,
  }) => {
    const db = await start(page, `/recipes/${KATSU}`)
    await page.getByRole('button', { name: 'More', exact: true }).first().click()
    await page.getByRole('menuitem', { name: 'Log a cook' }).click()
    const dialog = page.getByRole('dialog', { name: 'Log a cook' })
    await expect(dialog.getByLabel('Cooked on')).toBeVisible()
    await dialog.getByRole('radio', { name: '3 out of 5' }).click()
    await dialog.getByRole('button', { name: 'Save' }).click()
    await expect
      .poll(() => db.cooks)
      .toEqual([expect.objectContaining({ verdict: 3, servings: 4 })])
    const log = await viewLog(page)
    await log.getByRole('button', { name: 'What I cooked · Serves 4' }).click()
    const snap = page.getByRole('dialog', { name: 'Standard · Serves 4' })
    await expect(snap.getByText('Panko breadcrumbs')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(snap).toBeHidden()
    await log.getByRole('button', { name: 'More', exact: true }).last().click()
    await page.getByRole('menuitem', { name: 'Change how it went' }).click()
    const edit = page.getByRole('dialog', { name: 'How did it go?' })
    await edit.getByRole('radio', { name: '5 out of 5' }).click()
    await edit.getByLabel('Notes').fill('Perfect')
    await edit.getByRole('button', { name: 'Save' }).click()
    await expect.poll(() => db.cooks[0]).toMatchObject({ verdict: 5, notes: 'Perfect' })
    await expect(log.getByText('Perfect')).toBeVisible()
  })

  test('RCP-006: a photo, made small on the device, kept, shown and removed', async ({ page }) => {
    const db = await start(page, `/recipes/${KATSU}`)
    const editHeading = async () => {
      await page.getByRole('button', { name: 'More', exact: true }).first().click()
      await page.getByRole('menuitem', { name: 'Edit heading' }).click()
    }
    await editHeading()
    // A large picture, as a camera makes one.
    const png = await page.evaluate(() => {
      const c = document.createElement('canvas')
      c.width = 3000
      c.height = 2000
      const g = c.getContext('2d')!
      for (let i = 0; i < 400; i++) {
        g.fillStyle = `hsl(${i * 7}, 70%, ${30 + (i % 40)}%)`
        g.fillRect((i * 97) % 3000, (i * 53) % 2000, 300, 200)
      }
      return c.toDataURL('image/png').split(',')[1]!
    })
    const dialog = page.getByRole('dialog', { name: 'Edit heading' })
    await dialog.locator('input[type=file]').setInputFiles({
      name: 'katsu.png',
      mimeType: 'image/png',
      buffer: Buffer.from(png, 'base64'),
    })
    await expect(dialog.getByRole('img', { name: 'Photo' })).toBeVisible()
    await dialog.getByRole('button', { name: 'Done' }).click()
    await expect.poll(() => db.attachments.length).toBe(1)
    const photo = db.attachments[0]!
    const file = db.files.get(String(photo.path))!
    expect(file.subarray(8, 12).toString()).toBe('WEBP')
    expect(file.length).toBeLessThanOrEqual(250 * 1024)
    expect(Math.max(Number(photo.width), Number(photo.height))).toBeLessThanOrEqual(1600)
    // Its small copy, for cards, is kept beside it (ADR-0052).
    const smallPath = String(photo.path).replace('.webp', '.small.webp')
    await expect.poll(() => db.files.has(smallPath)).toBe(true)
    const small = db.files.get(smallPath)!
    expect(small.subarray(8, 12).toString()).toBe('WEBP')
    expect(small.length).toBeLessThan(file.length / 2)
    // The Recipe's page and its card show the small copy.
    await expect(page.getByRole('img', { name: 'Katsu curry' })).toHaveAttribute(
      'src',
      /\.small\.webp\?token=/,
    )
    await page.goto('/recipes')
    const card = cards(page).filter({ hasText: 'Katsu curry' }).locator('img')
    await expect(card).toHaveAttribute('src', /\.small\.webp\?token=/)
    await expect(card).toHaveAttribute('loading', 'lazy')

    // Removed, it goes, and so does its file.
    await page.goto(`/recipes/${KATSU}`)
    await editHeading()
    await page
      .getByRole('dialog', { name: 'Edit heading' })
      .getByRole('button', { name: 'Remove', exact: true })
      .click()
    await page
      .getByRole('dialog', { name: 'Edit heading' })
      .getByRole('button', { name: 'Done' })
      .click()
    await expect.poll(() => db.attachments.length).toBe(0)
    await expect.poll(() => db.files.size).toBe(0)
  })

  test('RCP-002: a new Idea keeps its photo, sent once the Idea is', async ({ page }) => {
    const db = await start(page)
    const png = await page.evaluate(() => {
      const c = document.createElement('canvas')
      c.width = 400
      c.height = 300
      c.getContext('2d')!.fillRect(0, 0, 200, 150)
      return c.toDataURL('image/png').split(',')[1]!
    })
    await fromNew(page, 'New idea')
    const dialog = page.getByRole('dialog', { name: 'New idea' })
    await dialog.getByLabel('Name').fill('Smash burgers')
    await dialog.locator('input[type=file]').setInputFiles({
      name: 'burger.png',
      mimeType: 'image/png',
      buffer: Buffer.from(png, 'base64'),
    })
    await expect(dialog.getByRole('img', { name: 'Photo' })).toBeVisible()
    await dialog.getByRole('button', { name: 'Save' }).click()
    await expect.poll(() => db.attachments.length).toBe(1)
    const idea = db.items.find((i) => i.title === 'Smash burgers')!
    expect(db.attachments[0]).toMatchObject({ item_id: idea.id, width: 400, height: 300 })
  })
})

test.describe('Recipes: a photo kept before small copies were', () => {
  // The stand-in answers the page's requests, not a service worker's.
  test.use({ serviceWorkers: 'block' })

  test('ADR-0052: it shows whole, and is given its small copy by my device', async ({ page }) => {
    const r = rows()
    const path = `${KATSU}/p1.webp`
    r.attachments = [{ id: 'p1', item_id: KATSU, kind: 'photo', path, width: 1200, height: 900 }]
    const db = await standIn(page, { signedIn: true, rows: r })
    await page.goto('/sign-in')
    const webp = await page.evaluate(async () => {
      const c = document.createElement('canvas')
      c.width = 1200
      c.height = 900
      const g = c.getContext('2d')!
      for (let i = 0; i < 400; i++) {
        g.fillStyle = `hsl(${i * 7}, 70%, ${30 + (i % 40)}%)`
        g.fillRect((i * 97) % 1200, (i * 53) % 900, 120, 90)
      }
      return c.toDataURL('image/webp', 0.8).split(',')[1]!
    })
    db.files.set(path, Buffer.from(webp, 'base64'))
    const small = path.replace('.webp', '.small.webp')

    await page.goto('/recipes')
    const card = cards(page).filter({ hasText: 'Katsu curry' }).locator('img')
    await expect(card).toHaveAttribute('src', /p1\.webp\?token=/)
    await expect.poll(() => db.files.has(small)).toBe(true)
    expect(db.files.get(small)!.subarray(8, 12).toString()).toBe('WEBP')
    expect(db.files.get(small)!.length).toBeLessThan(db.files.get(path)!.length)
    // From then on its card shows the small copy.
    await page.reload()
    await expect(card).toHaveAttribute('src', /p1\.small\.webp\?token=/)
    await expect(card).toHaveJSProperty('complete', true)
    expect(await card.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBe(640)
  })
})
