import { addDays } from '@lifeos/recurrence'
import { useState } from 'react'

const BEHIND = 28
const AHEAD = 63

/**
 * A DayStrip's days (components.md#daystrip): four weeks behind the day it
 * opens at and nine ahead. They stay put while that day moves within
 * them, so ‹, › and Today scroll the strip rather than redraw it.
 */
export function useStripDays(start: string): string[] {
  const [base, setBase] = useState(start)
  const outside = start < addDays(base, -BEHIND) || start > addDays(base, AHEAD - 7)
  if (outside) setBase(start)
  const from = outside ? start : base
  return Array.from({ length: BEHIND + AHEAD }, (_, i) => addDays(from, i - BEHIND))
}

/** "December", or "December 2027" in another year: the month a DayStrip shows. */
export function stripTitle(day: string, today: string): string {
  const [y, m] = day.split('-').map(Number)
  const name = new Date(Date.UTC(y!, m! - 1, 1)).toLocaleString('en-GB', {
    month: 'long',
    timeZone: 'UTC',
  })
  return day.slice(0, 4) === today.slice(0, 4) ? name : `${name} ${y}`
}

/** "Yesterday", "Today" or "Tomorrow" before a phone's day; none further off. */
export function dayNote(day: string, today: string): string | undefined {
  if (day === today) return 'Today'
  if (day === addDays(today, -1)) return 'Yesterday'
  if (day === addDays(today, 1)) return 'Tomorrow'
  return undefined
}
