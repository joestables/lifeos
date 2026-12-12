import type { Item, Series } from '@/data'
import { dateName, dueWhen, isoDayOf, sinceWhen } from './dates'
import { currentOccurrences, stillRepeats } from './series'

/** Open Tasks, live, a repeating one's next open occurrence only (TSK-008). */
function open(items: readonly Item[], today: string): Item[] {
  return currentOccurrences(
    items.filter(
      (i) =>
        i.type === 'task' &&
        i.archived_at === null &&
        (i.status === 'active' || i.status === 'idea'),
    ),
    today,
  )
}

/** Timed first, by time; then by when made (TSK-012 adds a hand-made order). */
export function byTime(a: Item, b: Item): number {
  if (a.do_at && b.do_at) return a.do_at.localeCompare(b.do_at)
  if (a.do_at) return -1
  if (b.do_at) return 1
  return a.created_at.localeCompare(b.created_at)
}

/**
 * "Recurring": each repeating Task once, by its next open occurrence — those
 * on a schedule, then those that come back after they're done — soonest
 * first (TSK-008, TSK-009).
 */
export function recurringTasks(
  items: readonly Item[],
  series: ReadonlyMap<string, Series>,
  now: Date = new Date(),
): { key: string; label: string; tasks: { task: Item; series: Series }[] }[] {
  const next = open(items, isoDayOf(now)).flatMap((task) => {
    const s = task.series_id ? series.get(task.series_id) : undefined
    return s && stillRepeats(task, s) ? [{ task, series: s }] : []
  })
  next.sort(
    (a, b) =>
      (a.task.do_on ?? '').localeCompare(b.task.do_on ?? '') ||
      byTime(a.task, b.task) ||
      a.task.title.localeCompare(b.task.title),
  )
  return [
    {
      key: 'schedule',
      label: 'On a schedule',
      tasks: next.filter((n) => n.series.mode === 'schedule'),
    },
    {
      key: 'after_completion',
      label: "After it's done",
      tasks: next.filter((n) => n.series.mode === 'after_completion'),
    },
  ].filter((g) => g.tasks.length > 0)
}

/** A part of a Task's meta line: words, red once it is overdue. */
export interface TaskWhen {
  text: string
  red?: boolean
  /** Calendar's "Task start" and "Task due" (CAL-004 2): bold, "Task due" in the page's colour. */
  label?: 'start' | 'due'
}

/**
 * A Task's dates on its row (patterns.md#tasks), as on the day of `on`:
 * its due date first, in red, once passed; since when it has been to do;
 * its day, where the list doesn't say it; its time; then its due date.
 * TaskRow and the Today widget (WID-002 3) both say them.
 */
export function taskWhen(task: Item, on: Date, showDay = false): TaskWhen[] {
  const today = isoDayOf(on)
  const done = task.status === 'done'
  const late = !done && task.due_on !== null && task.due_on < today
  const out: TaskWhen[] = []
  if (late) out.push({ text: dueWhen(task.due_on!, on), red: true })
  if (task.do_on) {
    if (task.do_on < today && !done) out.push({ text: sinceWhen(task.do_on, on) })
    else if (showDay) out.push({ text: dateName(task.do_on, on) })
  }
  if (task.do_at) out.push({ text: task.do_at.slice(0, 5) })
  if (!late && task.due_on) out.push({ text: dueWhen(task.due_on, on) })
  return out
}
