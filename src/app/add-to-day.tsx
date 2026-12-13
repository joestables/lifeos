import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { todayIn } from '@lifeos/recurrence'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { queue, useGym, useSettings, useWardrobe } from '@/data'
import { AddMealDialog } from './add-meal'
import { NewEventDialog } from './event-details'
import { NewShopDialog } from './new-shop'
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
 * A new Task, Event or Reminder's Tabs, in its header (components.md#itemdialog):
 * another Type chosen, the popup becomes that one's, its title kept.
 */
function NewTypeSwitch({ type, onSwitch }: { type: NewType; onSwitch: (type: NewType) => void }) {
  return (
    <Tabs value={type} onValueChange={(t) => t !== type && onSwitch(t as NewType)}>
      <TabsList aria-label="Type">
        <TabsTrigger value="task">Task</TabsTrigger>
        <TabsTrigger value="event">Event</TabsTrigger>
        <TabsTrigger value="reminder">Reminder</TabsTrigger>
      </TabsList>
    </Tabs>
  )
}

/**
 * A new Task, Event or Reminder on a day (TSK-001, EVT-001, RMD-001 4),
 * switched between in its header, the title typed kept. A Task with no
 * day (Unscheduled's) has none; an Event or a Reminder made from it is today's.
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
  const [shown, setShown] = useState<{ type: NewType; title: string }>({ type: first, title: '' })
  const sw = (title: string) => (type: NewType) => setShown({ type, title })
  const on = day ?? todayIn(settings.timezone)
  const props = { onClose, initialTitle: shown.title }
  if (shown.type === 'event')
    return (
      <NewEventDialog
        key="event"
        {...props}
        day={on}
        typeSwitch={(title) => <NewTypeSwitch type="event" onSwitch={sw(title)} />}
      />
    )
  if (shown.type === 'reminder')
    return (
      <NewReminderDialog
        key="reminder"
        {...props}
        day={on}
        typeSwitch={(title) => <NewTypeSwitch type="reminder" onSwitch={sw(title)} />}
      />
    )
  return (
    <NewTaskDialog
      key="task"
      {...props}
      doOn={day}
      typeSwitch={(title) => <NewTypeSwitch type="task" onSwitch={sw(title)} />}
    />
  )
}
