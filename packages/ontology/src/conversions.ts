import { hasTrait, TYPES, type TypeDefinition } from './types.ts'

/** What a Note, with its text, doesn't become: a Reminder is a title only (RMD-006). */
const NOT_FROM_NOTE: readonly string[] = ['reminder']

/** Pairs of closely related Types whose fields map cleanly (ADR-0018). */
const RELATED: readonly (readonly [string, string])[] = [
  ['task', 'event'],
  ['reminder', 'task'],
  ['reminder', 'event'],
]

/**
 * The Types an Item of this Type can be converted into in place, keeping its
 * id, links and history (ADR-0018): a Note into any other Capturable Type
 * but a Reminder, which is a title only (RMD-006); Task, Event and Reminder
 * into each other. Anything else is "create from" + became.
 */
export function convertsTo(from: TypeDefinition): string[] {
  const capturable = TYPES.filter((t) => hasTrait(t, 'capturable')).map((t) => t.key as string)
  const targets = new Set<string>()
  if (from.key === 'note') {
    for (const key of capturable)
      if (key !== from.key && !NOT_FROM_NOTE.includes(key)) targets.add(key)
  }
  for (const [a, b] of RELATED) {
    if (from.key === a) targets.add(b)
    if (from.key === b) targets.add(a)
  }
  return [...targets].sort()
}
