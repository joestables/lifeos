import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { todayIn } from '@lifeos/recurrence'
import { ItemDialogShell } from '@/components/lifeos'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { queue, useGym, useSettings, useWardrobe } from '@/data'
import { AddMealDialog } from './add-meal'
import { NewEventDialog } from './event-details'
import { NewShopDialog } from './new-shop'
import { newDraft, type NewDraft } from './new-draft'
import { NewReminderDialog } from './new-reminder'
import { NewTaskDialog } from './new-task'
import { NewWorkoutDialog } from './new-workout'
import { AddClothesDialog } from './wardrobe-week'

/** What a day's "+" opens for the Type chosen: a new one on that day. */
export function AddToDayDialog({
  type,
  day,
  today,
  onClose,
}: {
  type: string
  day: string
  today: string
  onClose: () => void
}) {
  if (type === 'task' || type === 'event' || type === 'reminder')
    return <NewOnDay type={type as NewType} day={day} onClose={onClose} />
  if (type === 'meal') return <AddMealDialog day={day} onClose={onClose} />
  if (type === 'shopping_list') return <NewShopDialog day={day} onClose={onClose} />
  if (type === 'workout') return <PlanWorkout day={day} today={today} onClose={onClose} />
  if (type === 'outfit_worn') return <PlanClothes day={day} onClose={onClose} />
  return null
}

/** Clothes for the day: Wardrobe's own "Add to Wed 18 Nov" (WRD-022 1). Only it loads the wardrobe. */
function PlanClothes({ day, onClose }: { day: string; onClose: () => void }) {
  const wardrobe = useWardrobe(queue)
  return <AddClothesDialog day={day} wardrobe={wardrobe} onClose={onClose} />
}

/** A workout for the day: New workout, then its page (GYM-007). Only it loads the gym. */
function PlanWorkout({ day, today, onClose }: { day: string; today: string; onClose: () => void }) {
  const navigate = useNavigate()
  const gym = useGym(queue)
  return (
    <NewWorkoutDialog
      gym={gym}
      today={today}
      day={day}
      onClose={onClose}
      onMade={(id) => void navigate({ to: '/gym/workouts/$id', params: { id } })}
    />
  )
}

export type NewType = 'task' | 'event' | 'reminder'

/**
 * A new Task, Event or Reminder's Type, a ToggleGroup in its header
 * (components.md#itemdialog): another chosen, the popup becomes that one's.
 */
function NewTypeSwitch({ type, onSwitch }: { type: NewType; onSwitch: (type: NewType) => void }) {
  return (
    <ToggleGroup
      aria-label="Type"
      value={[type]}
      onValueChange={(v: string[]) => v[0] && v[0] !== type && onSwitch(v[0] as NewType)}
    >
      <ToggleGroupItem value="task">Task</ToggleGroupItem>
      <ToggleGroupItem value="event">Event</ToggleGroupItem>
      <ToggleGroupItem value="reminder">Reminder</ToggleGroupItem>
    </ToggleGroup>
  )
}

/**
 * A new Task, Event or Reminder on a day (TSK-001, EVT-001, RMD-001 4),
 * switched between in its header in the one popup, which stays open: what
 * they share (NewDraft) is kept. A Task with no day (Unscheduled's) has
 * none; an Event or a Reminder made from it is today's.
 */
export function NewOnDay({
  type: first,
  day,
  onClose,
}: {
  type: NewType
  /** Null for a Task with no day. */
  day: string | null
  onClose: () => void
}) {
  const settings = useSettings(queue)
  const [type, setType] = useState<NewType>(first)
  const [draft, setDraft] = useState<NewDraft>(() => newDraft(day))
  const onDraft = (patch: Partial<NewDraft>) => setDraft((d) => ({ ...d, ...patch }))
  const on = draft.day ?? todayIn(settings.timezone)
  const props = {
    onClose,
    draft,
    onDraft,
    typeSwitch: <NewTypeSwitch type={type} onSwitch={setType} />,
  }
  return (
    <ItemDialogShell onClose={onClose}>
      {type === 'event' ? (
        <NewEventDialog key="event" {...props} day={on} />
      ) : type === 'reminder' ? (
        <NewReminderDialog key="reminder" {...props} day={on} />
      ) : (
        <NewTaskDialog key="task" {...props} />
      )}
    </ItemDialogShell>
  )
}
