import type { AddChoice } from '@/components/lifeos'
import { plannedTypes } from '@/lib/item-types'

/**
 * A day's "+" (PLN-006): every Schedulable Type, on Week and Home alike
 * (TDY-004 4), grouped: Plan's Types, then food's, then the rest.
 */
export const ADD_CHOICES: AddChoice[] = plannedTypes().map((t) => ({
  key: t.key,
  label: t.label,
  colour: t.colour as AddChoice['colour'],
  icon: t.icon,
  group: t.colour === 'blue' ? 0 : t.colour === 'green' ? 1 : 2,
}))
