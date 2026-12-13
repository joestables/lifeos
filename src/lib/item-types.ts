import { plainLine } from './markdown-preview'
import { TYPES, convertsTo, hasTrait, typeByKey, type Colour, type Mark } from '@lifeos/ontology'
import type { LucideIcon } from 'lucide-react'
import { FileIcon } from 'lucide-react'
import { TYPE_ICONS } from '@/components/lifeos/colours'

/** The roadmap stage being built: the app offers a Type from its stage on. */
export const APP_STAGE = 4.5

/**
 * The Types the app has so far from the stages under way: Stage 4b's, and
 * Stage 5's, built alongside it, and Stage 7b's Reminder; the rest wait for
 * their step.
 */
const BUILT_NOW: readonly string[] = [
  'shopping_list',
  // Notes' Lists (ADR-0069).
  'list',
  'exercise',
  'workout_template',
  'workout',
  'reminder',
  // Stage 6's Wardrobe (plan step 10).
  'garment',
  'outfit',
  'outfit_worn',
]

/** A day's outfits are "Outfit" wherever Types are chosen or named (WEK-003 2). */
const LABELS: Record<string, string> = { outfit_worn: 'Outfit' }

/** Whether the app offers a Type yet: an earlier stage's, or one built in this stage. */
export function offered(key: string): boolean {
  const stage = typeByKey(key)?.stage ?? Infinity
  return stage < APP_STAGE || BUILT_NOW.includes(key)
}

export interface TypeLook {
  key: string
  label: string
  colour: Colour
  icon: LucideIcon
  mark?: Mark
  /** The page an Item of this Type lives on, and that page's name. */
  home: '/today' | '/calendar' | '/notes' | '/recipes'
  homeLabel: string
}

const HOMES: Record<string, Pick<TypeLook, 'home' | 'homeLabel'>> = {
  task: { home: '/calendar', homeLabel: 'Calendar' },
  note: { home: '/notes', homeLabel: 'Notes' },
  thought: { home: '/notes', homeLabel: 'Notes' },
  event: { home: '/calendar', homeLabel: 'Calendar' },
  reminder: { home: '/calendar', homeLabel: 'Calendar' },
  recipe: { home: '/recipes', homeLabel: 'Recipes' },
  variation: { home: '/recipes', homeLabel: 'Recipes' },
  list: { home: '/notes', homeLabel: 'Notes' },
  shopping_list: { home: '/recipes', homeLabel: 'Recipes' },
}

/** How a Type looks and where it lives (ontology + patterns.md#icons). */
export function typeLook(key: string): TypeLook {
  const t = typeByKey(key)
  return {
    key,
    label: LABELS[key] ?? t?.label ?? key,
    colour: t?.colour ?? 'yellow',
    icon: TYPE_ICONS[key] ?? FileIcon,
    mark: t?.mark,
    ...(HOMES[key] ?? { home: '/today', homeLabel: 'Home' }),
  }
}

/** The Types an Item can be converted into, among those the app has yet (ITM-004). */
export function convertTargets(type: string): TypeLook[] {
  const t = typeByKey(type)
  if (!t) return []
  return convertsTo(t).filter(offered).map(typeLook)
}

/**
 * Whether an Item opens on a page of its own rather than in a popup
 * (patterns.md#opening-an-item): a Note on a phone.
 */
export function opensAsPage(type: string, isMobile: boolean): boolean {
  return type === 'note' && isMobile
}

/**
 * Types that open on a page of their own always: a Recipe (RCP-005), a
 * Variation on its Recipe's, a Shopping list (ITM-006 1) and a List
 * (NTE-006 2).
 */
export const RECIPE_TYPES: readonly string[] = ['recipe', 'variation', 'shopping_list', 'list']

/** An Item's name: its title, else its first line (NTE-001), else "Untitled". */
export function itemTitle(item: { title: string; body: string | null }): string {
  const first = item.body?.split('\n').find((line) => line.trim() !== '')
  return item.title.trim() || (first && plainLine(first).trim()) || 'Untitled'
}

/** The mark's name, as its Toggle is called. */
export const MARK_LABEL: Record<Mark, string> = {
  pinned: 'Pin',
  starred: 'Star',
  favourited: 'Favourite',
}

/**
 * The Schedulable Types the app has yet, in the ontology's order: Plan's
 * filter, what Plan's "+" adds (PLN-004, PLN-006), and the Today widget's
 * Add list (WID-002 8).
 */
export const plannedTypes = (): TypeLook[] =>
  TYPES.filter((t) => hasTrait(t, 'schedulable') && offered(t.key)).map((t) => typeLook(t.key))
