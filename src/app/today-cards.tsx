import {
  CalendarIcon,
  DumbbellIcon,
  MapPinIcon,
  SquareCheckBigIcon,
  UtensilsIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'
import {
  FeatureRow,
  ItemList,
  PanelHeading,
  RecipePhoto,
  Text,
  TypeTile,
  UpNext,
} from '@/components/lifeos'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { queue, useGym, usePhotoUrls, type Item, type WorkoutView } from '@/data'
import { eventTimes } from '@/lib/events'
import { counted, duration } from '@/lib/gym'
import { itemTitle, typeLook } from '@/lib/item-types'
import { SLOT_LABEL, type SlotKey } from '@/lib/meals'
import { untilText, type OnToday, type TodayCards } from '@/lib/today'
import { alertBits, repeatBit } from './item-meta'
import { useOpenItem } from './item-navigation'
import { useMealPlan } from './meal-actions'
import { PlacedRow } from './placed-row'
import { ReminderRow } from './reminder-row'

/** A Card of Today's (TDY-002): its heading, then its rows. */
function TodayCard({ children, className }: { children: ReactNode; className?: string }) {
  return <Card className={className ?? 'gap-1 px-5 pt-4 pb-2'}>{children}</Card>
}

/**
 * Up next (TDY-002 2, 3): what comes next, large, with how long until it;
 * then the rest of the day's Events and Reminders in time order, their
 * time leading, those gone by greyed.
 */
export function UpNextCard({
  next,
  day,
  timezone,
  now,
  repeatOf,
}: {
  next: TodayCards['next']
  day: string
  timezone: string
  now: Date
  repeatOf: (item: Item) => string | undefined
}) {
  const open = useOpenItem()
  const { lead, rest } = next
  const item = lead?.on.placed.item
  const look = item && typeLook(item.type)
  const repeat = item && repeatOf(item)
  const times = item?.starts_at ? eventTimes(item, timezone) : null
  const place = item?.place?.trim()
  return (
    <TodayCard>
      <PanelHeading title="Up next" icon={CalendarIcon} colour="blue">
        {lead && look && (
          <Badge variant="type" data-colour={look.colour} className="tabular-nums">
            {untilText(lead, now)}
          </Badge>
        )}
      </PanelHeading>
      {lead && item && look && (
        <UpNext
          colour={look.colour}
          time={lead.time}
          until={times && times.endDay === day ? `to ${times.endTime}` : undefined}
          title={itemTitle(item)}
          detail={[
            ...(lead.on.placed.alerts ? alertBits(lead.on.placed.alerts) : []),
            ...(place
              ? [
                  <span key="place" className="inline-flex items-center gap-1">
                    <MapPinIcon aria-hidden className="size-3.5" />
                    {place}
                  </span>,
                ]
              : []),
            ...(repeat ? [repeatBit(repeat)] : []),
          ]}
          onOpen={() => open(item)}
        />
      )}
      {rest.length > 0 && (
        <ItemList flush>
          {rest.map(({ placed, past }) =>
            placed.alerts ? (
              <ReminderRow
                key={placed.item.id}
                item={placed.item}
                alerts={placed.alerts}
                repeat={repeatOf(placed.item)}
                past={past}
                time={placed.alerts[0]?.time ?? ''}
              />
            ) : (
              <PlacedRow
                key={placed.item.id}
                placed={placed}
                day={day}
                past={past}
                repeat={repeatOf(placed.item)}
                timed
              />
            ),
          )}
        </ItemList>
      )}
    </TodayCard>
  )
}

/** Tasks (TDY-002 5): overdue first, then the day's; how many are left. */
export function TasksCard({ left, children }: { left: number; children: ReactNode }) {
  return (
    <TodayCard>
      <PanelHeading title="Tasks" icon={SquareCheckBigIcon} colour="blue">
        {left > 0 && (
          <Text size="sm" tone="muted" className="tabular-nums">
            {left} left
          </Text>
        )}
      </PanelHeading>
      <ItemList flush>{children}</ItemList>
    </TodayCard>
  )
}

/**
 * Meals (TDY-002 4): Dinner, or the day's last Meal, leads with its
 * picture, slot, name, and its Recipe's time and servings; then the other
 * Meals and the day's Shopping lists.
 */
export function MealsCard({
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
  const lead = meals.lead?.placed.item
  const meal = lead && plan.byId.get(lead.id)
  const photos = usePhotoUrls([meal?.picture], 'small')
  const fields = meal && plan.variationOf(meal)?.fields
  const minutes = (fields?.prep_min ?? 0) + (fields?.cook_min ?? 0)
  return (
    <TodayCard>
      <PanelHeading title="Meals" icon={UtensilsIcon} colour="green" />
      {lead && (
        <FeatureRow
          colour="green"
          picture={
            <RecipePhoto
              src={meal?.picture && photos.get(meal.picture)}
              className="w-24 rounded-row"
            />
          }
          eyebrow={lead.slot ? SLOT_LABEL[lead.slot as SlotKey] : 'Meal'}
          title={meal ? plan.name(meal) : itemTitle(lead)}
          meta={[
            ...(minutes > 0 ? [`${minutes} min`] : []),
            ...(meal?.servings ? [`serves ${meal.servings}`] : []),
          ]}
          done={lead.status === 'done'}
          onOpen={() => open(lead)}
        />
      )}
      {meals.rest.length > 0 && (
        <ItemList flush>
          {meals.rest.map(({ placed, past }: OnToday) => (
            <PlacedRow
              key={placed.item.id}
              placed={placed}
              day={day}
              past={past}
              repeat={repeatOf(placed.item)}
            />
          ))}
        </ItemList>
      )}
    </TodayCard>
  )
}

const clock = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' })

/** What a workout's row says on Today: its exercises and sets, as it stands. */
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

/** Workout (TDY-002 1): each of the day's workouts, opening it. */
export function WorkoutsCard({ workouts }: { workouts: OnToday[] }) {
  const open = useOpenItem()
  const gym = useGym(queue)
  return (
    <TodayCard className="gap-0 px-5 py-3">
      {workouts.map(({ placed }) => {
        const w = gym.workouts.find((x) => x.item.id === placed.item.id)
        const template = gym.templates.find((t) => t.item.id === w?.templateId)
        return (
          <FeatureRow
            key={placed.item.id}
            colour="coral"
            picture={<TypeTile colour="coral" icon={DumbbellIcon} size="lg" />}
            eyebrow="Workout"
            title={itemTitle(placed.item)}
            meta={workoutLine(w, template)}
            chevron
            done={placed.item.status === 'done'}
            onOpen={() => open(placed.item)}
          />
        )
      })}
    </TodayCard>
  )
}
