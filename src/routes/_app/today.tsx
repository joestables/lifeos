import { createFileRoute, Link } from '@tanstack/react-router'
import { todayIn } from '@lifeos/recurrence'
import { PlusIcon, SunIcon } from 'lucide-react'
import { useState } from 'react'
import { CalendarBrokenAlert } from '@/app/google-calendar'
import {
  AddToDay,
  CardRow,
  EmptyState,
  Fab,
  PageHeader,
  TodayColumns,
  TypeTile,
} from '@/components/lifeos'
import { Button } from '@/components/ui/button'
import { useAlertTimes } from '@/app/alert-times'
import { ADD_CHOICES } from '@/app/add-choices'
import { AddToDayDialog } from '@/app/add-to-day'
import { TodayOutfitCard } from '@/app/day-outfits'
import { useMine } from '@/app/mine'
import { NotificationsOffer } from '@/app/notifications-offer'
import { MealsCard, TasksCard, UpNextCard, WorkoutsCard } from '@/app/today-cards'
import { useTaskFacts } from '@/app/task-facts'
import { TaskRow } from '@/app/task-row'
import { queue, useItems, useSettings, type Item } from '@/data'
import { typeLook } from '@/lib/item-types'
import { dayTitle } from '@/lib/plan'
import { todayCards, todayList } from '@/lib/today'
import { useNow } from '@/hooks/use-now'

/** Everything on today, and overdue Tasks, in Cards by what they are (views/today.md). */
export const Route = createFileRoute('/_app/today')({ component: Today })

const THOUGHT = typeLook('thought')

function Today() {
  const settings = useSettings(queue)
  const { items: visible, isLoading } = useItems(queue)
  // Only what is mine: in one of my Spaces (HSH-005 7).
  const mine = useMine()
  const items = visible.filter(mine)
  const alertsOf = useAlertTimes()
  const facts = useTaskFacts()
  const [adding, setAdding] = useState<string | null>(null)
  // Kept current, so Up next counts down (TDY-002 2).
  const now = new Date(useNow())
  const today = todayIn(settings.timezone)
  const list = todayList(items, today, settings.timezone, alertsOf, now)
  const cards = todayCards(list, settings.timezone, now)
  const toSort = items.filter(
    (i) => i.type === 'thought' && i.archived_at === null && i.status === 'active',
  ).length
  const repeatOf = (item: Item) => facts.of(item).repeat

  // A Task as on Plan (PLA-002 3).
  const task = (t: Item) => <TaskRow key={t.id} task={t} now={now} {...facts.of(t)} />
  const { next, tasks, meals, workouts, outfit } = cards

  // How many Thoughts wait, never which (TDY-001 3).
  const thoughts = toSort > 0 && (
    <CardRow
      key="thoughts"
      pill
      render={<Link to="/notes" search={{ tab: 'thoughts' }} />}
      icon={<TypeTile colour={THOUGHT.colour} icon={THOUGHT.icon} size="sm" />}
      label={toSort === 1 ? '1 thought to sort' : `${toSort} thoughts to sort`}
    />
  )

  return (
    <>
      <PageHeader title="Today" eyebrow={dayTitle(today)} />
      <div className="flex flex-col gap-5 px-5 pb-28 sm:px-9 sm:pb-8">
        <CalendarBrokenAlert />
        <NotificationsOffer />
        {!isLoading && list.count === 0 && (
          <EmptyState icon={SunIcon} title="Nothing today">
            <AddToDay
              day="Today"
              choices={ADD_CHOICES}
              onChoose={setAdding}
              trigger={
                <Button variant="outline" size="sm">
                  <PlusIcon /> Add to Today
                </Button>
              }
            />
          </EmptyState>
        )}
        {/* The day in Cards, each hidden when empty (TDY-002 1). */}
        <TodayColumns
          left={[
            (next.lead || next.rest.length > 0) && (
              <UpNextCard
                key="next"
                next={next}
                day={today}
                timezone={settings.timezone}
                now={now}
                repeatOf={repeatOf}
              />
            ),
            tasks.overdue.length + tasks.day.length > 0 && (
              <TasksCard key="tasks" left={tasks.left}>
                {tasks.overdue.map(task)}
                {tasks.day.map(({ placed }) => task(placed.item))}
              </TasksCard>
            ),
          ]}
          right={[
            (meals.lead || meals.rest.length > 0) && (
              <MealsCard key="meals" meals={meals} day={today} repeatOf={repeatOf} />
            ),
            workouts.length > 0 && <WorkoutsCard key="workouts" workouts={workouts} />,
            outfit && <TodayOutfitCard key="outfit" day={today} />,
            thoughts,
          ]}
        />
      </div>
      <AddToDay
        day="Today"
        choices={ADD_CHOICES}
        onChoose={setAdding}
        trigger={<Fab label="Add to Today" />}
        side="top"
      />
      {/* Week's "+" for today: every Schedulable Type (TDY-004 4). */}
      {adding && (
        <AddToDayDialog type={adding} day={today} today={today} onClose={() => setAdding(null)} />
      )}
    </>
  )
}
