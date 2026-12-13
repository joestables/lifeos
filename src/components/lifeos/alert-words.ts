import { minutesSays } from '@/lib/alerts'

// An Alert's choices in words: the Remind me dialog's When and a pill's (components.md#remindmedialog).

/**
 * An Alert being made or changed: on one of the Item's dates (an Event's
 * is the day it starts), some minutes before an Event starts, or at a set time.
 */
export type AlertChoice = (
  | { kind: 'do_on' | 'due_on' | 'starts_at'; daysBefore: number; time: string }
  | { kind: 'before'; minutes: number; time: string }
  | { kind: 'fixed'; day: string | null; time: string }
) & {
  /** Rings until stopped on the Android app (REM-011); off to start. */
  alarm?: boolean
}

/** What an Alert can hang on, beside a set time. */
export type AlertAnchor = 'do_on' | 'due_on' | 'before' | 'starts_at'

const daysWord = (n: number) => (n === 1 ? '1 day' : `${n} days`)
/** When an Alert fires, in words: the Remind me dialog's When, and a pill's for "before". */
export function whenWords(choice: AlertChoice): string {
  switch (choice.kind) {
    case 'due_on':
      return choice.daysBefore === 0
        ? "On the day it's due"
        : `${daysWord(choice.daysBefore)} before it's due`
    case 'do_on':
      return choice.daysBefore === 0
        ? 'On the do-on date'
        : `${daysWord(choice.daysBefore)} before the do-on date`
    case 'starts_at':
      return choice.daysBefore === 0
        ? 'On the day it starts'
        : `${daysWord(choice.daysBefore)} before it starts`
    case 'before':
      return minutesSays(choice.minutes)
    case 'fixed':
      return 'On a set day'
  }
}

/** A When choice as the Select's value: "due_on:1", "before:30", "fixed". */
export const keyOf = (c: AlertChoice) =>
  c.kind === 'fixed'
    ? 'fixed'
    : c.kind === 'before'
      ? `before:${c.minutes}`
      : `${c.kind}:${c.daysBefore}`

/** The When choices an Item's dates allow, in the Remind me dialog's order (REM-003, EVT-003). */
export function whenChoices(anchors: AlertAnchor[], time: string): AlertChoice[] {
  const on = (kind: 'do_on' | 'due_on' | 'starts_at', daysBefore: number): AlertChoice => ({
    kind,
    daysBefore,
    time,
  })
  return [
    ...(anchors.includes('due_on') ? [on('due_on', 0), on('due_on', 1), on('due_on', 2)] : []),
    ...(anchors.includes('do_on') ? [on('do_on', 0), on('do_on', 1), on('do_on', 2)] : []),
    ...(anchors.includes('before')
      ? [0, 5, 10, 15, 30, 60, 120].map((minutes): AlertChoice => ({
          kind: 'before',
          minutes,
          time,
        }))
      : []),
    ...(anchors.includes('starts_at') ? [on('starts_at', 0), on('starts_at', 1)] : []),
  ]
}
