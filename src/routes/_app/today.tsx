import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { addDays, todayIn } from '@lifeos/recurrence'
import { HouseIcon, PlusIcon } from 'lucide-react'
import { useState, type ReactElement } from 'react'
import { CalendarBrokenAlert } from '@/app/google-calendar'
import {
  AddToDay,
  ChooseDay,
  DayNav,
  DayWeather,
  EmptyState,
  Fab,
  HomeColumns,
  PageAction,
  PageHeader,
} from '@/components/lifeos'
import { Button } from '@/components/ui/button'
import { useAlertTimes } from '@/app/alert-times'
import { ADD_CHOICES } from '@/app/add-choices'
import { AddToDayDialog } from '@/app/add-to-day'
import { OutfitSection } from '@/app/day-outfits'
import { MealsSection, ScheduleSection, TasksSection, WorkoutSection } from '@/app/home-sections'
import { useMine } from '@/app/mine'
import { NotificationsOffer } from '@/app/notifications-offer'
import { useTaskFacts } from '@/app/task-facts'
import { TaskRow } from '@/app/task-row'
import { queue, useForecast, useItems, useSettings, useWardrobe, type Item } from '@/data'
import { fromIsoDay, shortDate } from '@/lib/dates'
import { dayTitle } from '@/lib/plan'
import { homeTitle, todayCards, todayList } from '@/lib/today'
import { useNow } from '@/hooks/use-now'

/**
 * Home (views/home.md): a day's Schedule, Tasks, Outfit, Meals and
 * Workout, today unless `day` says another (TDY-007).
 */
export const Route = createFileRoute('/_app/today')({
  validateSearch: (search: Record<string, unknown>): { day?: string } =>
    typeof search.day === 'string' && /^\d{4}-\d\d-\d\d$/.test(search.day)
      ? { day: search.day }
      : {},
  component: Home,
})

function Home() {
  const settings = useSettings(queue)
  const navigate = useNavigate()
  const search = Route.useSearch()
  const { items: visible, isLoading } = useItems(queue)
  // Only what is mine: in one of my Spaces (HSH-005 7).
  const mine = useMine()
  const items = visible.filter(mine)
  const alertsOf = useAlertTimes()
  const facts = useTaskFacts()
  const wardrobe = useWardrobe(queue)
  const forecast = useForecast(wardrobe.place)
  const [adding, setAdding] = useState<string | null>(null)
  // Kept current, so what comes next counts down (TDY-002 2).
  const now = new Date(useNow())
  const today = todayIn(settings.timezone)
  const day = search.day ?? today
  const isToday = day === today
  const list = todayList(items, day, settings.timezone, alertsOf, now, today)
  const { schedule, next, tasks, meals, workouts, outfit } = todayCards(
    list,
    settings.timezone,
    now,
    isToday,
  )
  const repeatOf = (item: Item) => facts.of(item).repeat
  const weather = day >= today ? forecast.days[day] : undefined
  const label = isToday ? 'Today' : shortDate(fromIsoDay(day))

  const go = (to: string) =>
    void navigate({ to: '/today', search: (s) => ({ ...s, day: to === today ? undefined : to }) })

  // A Task as on Plan (PLA-002 3).
  const task = (t: Item) => (
    <TaskRow key={t.id} task={t} now={now} shown={isToday ? undefined : day} {...facts.of(t)} />
  )
  const addTo = (trigger: ReactElement, side: 'top' | 'bottom' = 'bottom') => (
    <AddToDay
      day={label}
      choices={ADD_CHOICES}
      onChoose={setAdding}
      trigger={trigger}
      side={side}
    />
  )

  return (
    <>
      <PageHeader
        title={homeTitle(day, today)}
        eyebrow={
          <ChooseDay day={day} onChooseDay={go}>
            {dayTitle(day)}
          </ChooseDay>
        }
        titleAside={weather && <DayWeather forecast={weather} size="lg" />}
        nav={
          <DayNav
            step="day"
            onPrevious={() => go(addDays(day, -1))}
            onToday={() => go(today)}
            onNext={() => go(addDays(day, 1))}
          />
        }
        actions={addTo(<PageAction label="Add" />)}
      />
      <div className="flex flex-col gap-5 px-5 pb-28 sm:px-9 sm:pb-8">
        <CalendarBrokenAlert />
        <NotificationsOffer />
        {!isLoading && list.count === 0 && (
          <EmptyState icon={HouseIcon} title={isToday ? 'Nothing today' : 'Nothing this day'}>
            {addTo(
              <Button variant="outline" size="sm">
                <PlusIcon /> Add to {label}
              </Button>,
            )}
          </EmptyState>
        )}
        {/* The day in sections, each hidden when empty (TDY-002 1). */}
        <HomeColumns
          left={[
            schedule.length > 0 && (
              <ScheduleSection
                key="schedule"
                schedule={schedule}
                next={next}
                day={day}
                now={now}
                repeatOf={repeatOf}
              />
            ),
            tasks.overdue.length + tasks.day.length > 0 && (
              <TasksSection key="tasks" left={tasks.left}>
                {tasks.overdue.map(task)}
                {tasks.day.map(({ placed }) => task(placed.item))}
              </TasksSection>
            ),
          ]}
          right={[
            outfit && <OutfitSection key="outfit" day={day} />,
            meals.meals.length + meals.lists.length > 0 && (
              <MealsSection key="meals" meals={meals} day={day} repeatOf={repeatOf} />
            ),
            workouts.length > 0 && <WorkoutSection key="workouts" workouts={workouts} />,
          ]}
        />
      </div>
      {addTo(<Fab label="Add" />, 'top')}
      {/* Week's "+" for the day: every Schedulable Type (TDY-004 4). */}
      {adding && (
        <AddToDayDialog type={adding} day={day} today={today} onClose={() => setAdding(null)} />
      )}
    </>
  )
}
