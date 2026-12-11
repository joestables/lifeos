import { CalendarIcon, DumbbellIcon, SquareCheckBigIcon, UtensilsIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { HomeSection, ItemList, ItemRow, RecipePhoto, TypeTile } from '@/components/lifeos'
import { queue, useGym, usePhotoUrls, type Item, type WorkoutView } from '@/data'
import { counted, duration } from '@/lib/gym'
import { itemTitle } from '@/lib/item-types'
import { SLOT_LABEL, type SlotKey } from '@/lib/meals'
import { untilText, type OnToday, type TodayCards } from '@/lib/today'
import { useOpenItem } from './item-navigation'
import { useMealPlan } from './meal-actions'
import { PlacedRow } from './placed-row'
import { ReminderRow } from './reminder-row'

/**
 * Schedule (TDY-002 2): the day's Events and Reminders in time order, an
 * ended Event or a Reminder whose Alerts have all gone off ticked; on
 * today, the one that comes next tinted, with how long until it.
 */
export function ScheduleSection({
  schedule,
  next,
  day,
  now,
  repeatOf,
}: {
  schedule: OnToday[]
  next: TodayCards['next']
  day: string
  now: Date
  repeatOf: (item: Item) => string | undefined
}) {
  const done = schedule.filter((o) => o.past || o.placed.item.status === 'done').length
  return (
    <HomeSection
      icon={CalendarIcon}
      colour="blue"
      title="Schedule"
      aside={done > 0 ? `${done} of ${schedule.length} done` : undefined}
    >
      <ItemList flush>
        {schedule.map((on) => {
          const { placed, past } = on
          const until = next?.on === on ? untilText(next, now) : undefined
          return placed.alerts ? (
            <ReminderRow
              key={placed.item.id}
              item={placed.item}
              alerts={placed.alerts}
              repeat={repeatOf(placed.item)}
              past={past}
              home
              next={until}
            />
          ) : (
            <PlacedRow
              key={placed.item.id}
              placed={placed}
              day={day}
              past={past}
              repeat={repeatOf(placed.item)}
              home
              next={until}
            />
          )
        })}
      </ItemList>
    </HomeSection>
  )
}

/** Tasks (TDY-002 3): overdue first, then the day's; how many are left. */
export function TasksSection({ left, children }: { left: number; children: ReactNode }) {
  return (
    <HomeSection
      icon={SquareCheckBigIcon}
      colour="blue"
      title="Tasks"
      aside={left > 0 ? `${left} left` : undefined}
    >
      <ItemList flush>{children}</ItemList>
    </HomeSection>
  )
}

/**
 * Meals (TDY-002 5): the day's Meals in order, each with its Recipe's
 * picture, its slot and time; eaten, ticked; then its Shopping lists.
 */
export function MealsSection({
  meals,
  day,
  repeatOf,
}: {
  meals: TodayCards['meals']
  day: string
  repeatOf: (item: Item) => string | undefined
}) {
  const open = useOpenItem()
  const plan = useMealPlan()
  const found = meals.meals.map(({ placed }) => plan.byId.get(placed.item.id))
  const photos = usePhotoUrls(
    found.map((m) => m?.picture),
    'small',
  )
  const eaten = meals.meals.filter((m) => m.placed.item.status === 'done').length
  return (
    <HomeSection
      icon={UtensilsIcon}
      colour="green"
      title="Meals"
      aside={
        meals.meals.length > 0 && eaten > 0 ? `${eaten} of ${meals.meals.length} eaten` : undefined
      }
    >
      <ItemList flush>
        {meals.meals.map(({ placed }, i) => {
          const item = placed.item
          const meal = found[i]
          const fields = meal && plan.variationOf(meal)?.fields
          const minutes = (fields?.prep_min ?? 0) + (fields?.cook_min ?? 0)
          return (
            <ItemRow
              key={item.id}
              leading={
                <RecipePhoto
                  src={meal?.picture && photos.get(meal.picture)}
                  className="aspect-square size-10 rounded-row [&>svg]:size-5"
                />
              }
              title={meal ? plan.name(meal) : itemTitle(item)}
              meta={[
                item.slot ? SLOT_LABEL[item.slot as SlotKey] : 'Meal',
                ...(minutes > 0 ? [`${minutes} min`] : []),
              ]}
              done={item.status === 'done'}
              tick
              sync={item.sync}
              onOpen={() => open(item)}
            />
          )
        })}
        {meals.lists.map(({ placed, past }) => (
          <PlacedRow
            key={placed.item.id}
            placed={placed}
            day={day}
            past={past}
            repeat={repeatOf(placed.item)}
            home
          />
        ))}
      </ItemList>
    </HomeSection>
  )
}

const clock = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' })

/** What a workout's row says on Home: its exercises and sets, as it stands. */
function workoutLine(
  w: WorkoutView | undefined,
  template?: { exerciseCount: number; setCount: number },
) {
  if (!w) return []
  if (w.stage === 'in_progress')
    return [`Started ${clock.format(new Date(w.startedAt!))}`, counted(w.setCount, 'set')]
  if (w.stage === 'complete' && w.startedAt && w.endedAt)
    return [duration(w.startedAt, w.endedAt), counted(w.setCount, 'set')]
  const entries = [...w.session, ...w.backlog]
  const exercises = template?.exerciseCount ?? entries.length
  const sets = template?.setCount ?? entries.reduce((n, e) => n + e.plannedSets, 0)
  // Nothing planned in it yet: nothing to say.
  if (exercises === 0) return []
  return [counted(exercises, 'exercise'), counted(sets, 'set')]
}

/** Workout (TDY-002 6): each of the day's workouts, opening it; finished, ticked. */
export function WorkoutSection({ workouts }: { workouts: OnToday[] }) {
  const open = useOpenItem()
  const gym = useGym(queue)
  return (
    <HomeSection icon={DumbbellIcon} colour="coral" title="Workout">
      <ItemList flush>
        {workouts.map(({ placed }) => {
          const w = gym.workouts.find((x) => x.item.id === placed.item.id)
          const template = gym.templates.find((t) => t.item.id === w?.templateId)
          return (
            <ItemRow
              key={placed.item.id}
              leading={<TypeTile colour="coral" icon={DumbbellIcon} size="md" />}
              title={itemTitle(placed.item)}
              meta={workoutLine(w, template)}
              done={placed.item.status === 'done'}
              tick
              sync={placed.item.sync}
              onOpen={() => open(placed.item)}
            />
          )
        })}
      </ItemList>
    </HomeSection>
  )
}
