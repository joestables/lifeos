import type { Repeat } from '@/components/lifeos'

/**
 * What a new Task, Event and Reminder share, kept as its Type is switched
 * (TSK-001, EVT-001, RMD-001 4): its title, notes, Space, day and repeat
 * (a schedule's, on an Event or a Reminder), and whether More is open.
 */
export interface NewDraft {
  title: string
  notes: string
  space: string | null
  /** The day it is on; null for a Task with none. */
  day: string | null
  repeat: Repeat | null
  more: boolean
}

/** A new Task's, Event's or Reminder's share of its draft, and the Type switch in its header. */
export interface DraftProps {
  draft: NewDraft
  onDraft: (patch: Partial<NewDraft>) => void
  typeSwitch?: React.ReactNode
}

/** A draft to start from, on a day. */
export const newDraft = (day: string | null): NewDraft => ({
  title: '',
  notes: '',
  space: null,
  day,
  repeat: null,
  more: false,
})
