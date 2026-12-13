import { addDays, describeRule, parseRule, todayIn, type Weekday } from '@lifeos/recurrence'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import {
  BellRingIcon,
  CalendarIcon,
  RepeatIcon,
  SquareCheckBigIcon,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useMemo, useState, type ReactElement, type ReactNode } from 'react'
import {
  type AddChoice,
  AddToDay,
  CalendarColumns,
  DayNav,
  EmptyState,
  Fab,
  HomeSection,
  ItemList,
  ItemRow,
  MonthGrid,
  PageAction,
  PageHeader,
  TabsRow,
  TypeScope,
  TypeTile,
  WeekdayDots,
} from '@/components/lifeos'
import { Card } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAlertTimes } from '@/app/alert-times'
import { useSyncOnOpen } from '@/app/google-source'
import { NewEventDialog } from '@/app/event-details'
import { useOpenItem } from '@/app/item-navigation'
import { useMine } from '@/app/mine'
import { NewReminderDialog } from '@/app/new-reminder'
import { NewTaskDialog } from '@/app/new-task'
import { PlacedRow } from '@/app/placed-row'
import { ReminderRow } from '@/app/reminder-row'
import { useTaskFacts } from '@/app/task-facts'
import { TaskRow } from '@/app/task-row'
import { useIsMobile } from '@/hooks/use-mobile'
import { queue, useItems, useSettings, type Item, type RepeatMode, type Series } from '@/data'
import {
  agendaDays,
  calendarDays,
  dayMarks,
  monthWeeks,
  otherMonth,
  overdueTasks,
  unscheduledTasks,
  type OnDay,
} from '@/lib/calendar'
import { dateName, fromIsoDay, shortDate } from '@/lib/dates'
import { itemTitle, typeLook } from '@/lib/item-types'
import { isPast } from '@/lib/plan'
import { recurringEntries, startTime } from '@/lib/plan-lists'

type Tab = 'calendar' | 'unscheduled' | 'recurring'
const TABS: { value: Tab; label: string }[] = [
  { value: 'calendar', label: 'Calendar' },
  { value: 'unscheduled', label: 'Unscheduled' },
  { value: 'recurring', label: 'Recurring' },
]
const isTab = (v: unknown): v is Tab => TABS.some((t) => t.value === v)

/** What Add adds (CAL-008): a Task, an Event or a Reminder. */
const NEW: AddChoice[] = (['task', 'event', 'reminder'] as const).map((key) => {
  const t = typeLook(key)
  return { key, label: t.label, colour: t.colour as AddChoice['colour'], icon: t.icon }
})

export interface CalendarSearch {
  tab?: Exclude<Tab, 'calendar'>
  /** The day chosen; today when not said. */
  day?: string
  /** Opened with Add pressed, as the Today widget's "+" asks (WID-002 8). */
  add?: true
}

/** Calendar (views/calendar.md): my Tasks, Events and Reminders by day, what has no date, what repeats. */
export const Route = createFileRoute('/_app/calendar')({
  validateSearch: (search: Record<string, unknown>): CalendarSearch => ({
    ...(isTab(search.tab) && search.tab !== 'calendar' ? { tab: search.tab } : {}),
    ...(typeof search.day === 'string' && /^\d{4}-\d\d-\d\d$/.test(search.day)
      ? { day: search.day }
      : {}),
    ...(search.add === true || search.add === 'true' || search.add === 1 || search.add === '1'
      ? { add: true as const }
      : {}),
  }),
  component: Calendar,
})

const longWeekday = new Intl.DateTimeFormat('en-GB', { weekday: 'long' })
const dayMonth = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' })
const monthYear = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' })

/** A day's heading (CAL-003 3): "Today" over "Fri 11 Dec", else its weekday over "13 Dec". */
function dayHeading(day: string, now: Date): { title: string; aside: string } {
  const name = dateName(day, now)
  const d = fromIsoDay(day)
  return ['Today', 'Tomorrow', 'Yesterday'].includes(name)
    ? { title: name, aside: shortDate(d) }
    : { title: longWeekday.format(d), aside: dayMonth.format(d) }
}

/** A day's rows, or "Nothing this day", on one glass Card. */
function DayCard({ children }: { children: ReactNode[] }) {
  return children.length > 0 ? (
    <ItemList flush>{children}</ItemList>
  ) : (
    <p className="py-3 text-sm text-muted-foreground">Nothing this day</p>
  )
}

/** The weekdays a weekly rule falls on (CAL-007 2), or none. */
function weekdaysOf(rule: string): Weekday[] {
  try {
    const r = parseRule(rule)
    return r.frequency === 'weekly' ? r.byDay.map((d) => d.day) : []
  } catch {
    return []
  }
}

function Calendar() {
  const search = Route.useSearch()
  const tab: Tab = search.tab ?? 'calendar'
  const navigate = useNavigate()
  const isMobile = useIsMobile()
  const settings = useSettings(queue)
  const { items: visible, isLoading } = useItems(queue)
  // Only what is mine: in one of my Spaces (HSH-005 7).
  const mine = useMine()
  const items = useMemo(() => visible.filter(mine), [visible, mine])
  const facts = useTaskFacts()
  const alertsOf = useAlertTimes()
  const open = useOpenItem()
  // Google is asked for changes as Calendar opens (GCL-003), as Week was.
  useSyncOnOpen()
  const tz = settings.timezone
  const now = new Date()
  const today = todayIn(tz)
  const day = search.day ?? today
  const [adding, setAdding] = useState<string | null>(null)

  // Asked from outside (the Today widget, WID-002 8): Add open on the day,
  // each time it is asked, Calendar already open or not.
  const [addOpen, setAddOpen] = useState(false)
  const [asked, setAsked] = useState(false)
  if (search.add && !asked) {
    setAsked(true)
    setAddOpen(true)
  } else if (!search.add && asked) setAsked(false)
  useEffect(() => {
    if (search.add)
      void navigate({
        to: '/calendar',
        search: { tab: search.tab, day: search.day },
        replace: true,
      })
  }, [search.add, search.tab, search.day, navigate])

  const goTo = (next: string) =>
    void navigate({
      to: '.',
      search: (prev) => ({ ...prev, day: next === today ? undefined : next }),
      replace: true,
    })
  // A month's arrows choose its first day, or today in this month (CAL-002 3).
  const toMonth = (by: -1 | 1) => {
    const first = otherMonth(day, by)
    goTo(first.slice(0, 7) === today.slice(0, 7) ? today : first)
  }

  const weeks = monthWeeks(day)
  const from = weeks[0]![0]! < day ? weeks[0]![0]! : day
  const lastOfGrid = weeks[weeks.length - 1]![6]!
  const agendaEnd = addDays(day, 13)
  const to = lastOfGrid > agendaEnd ? lastOfGrid : agendaEnd
  const days = calendarDays(items, from, to, tz, alertsOf)
  const marks = dayMarks(days, today)

  const row = (p: OnDay, on: string) => {
    const gone = on < today
    if (p.item.type === 'task') {
      const f = facts.of(p.item)
      return (
        <TaskRow
          key={`${p.item.id}-${p.role}`}
          task={p.item}
          now={now}
          {...f}
          role={p.role}
          past={gone}
        />
      )
    }
    if (p.alerts)
      return (
        <ReminderRow
          key={p.item.id}
          item={p.item}
          alerts={p.alerts}
          repeat={facts.of(p.item).repeat}
          past={gone || isPast(p.item, now, p)}
        />
      )
    return (
      <PlacedRow
        key={p.item.id}
        placed={p}
        day={on}
        past={gone || isPast(p.item, now, p)}
        repeat={facts.of(p.item).repeat}
      />
    )
  }

  const daySection = (d: string) => {
    const h = dayHeading(d, now)
    return (
      <HomeSection
        key={d}
        colour="blue"
        title={h.title}
        aside={h.aside}
        tone={d === today ? 'today' : undefined}
      >
        <DayCard>{(days.get(d) ?? []).map((p) => row(p, d))}</DayCard>
      </HomeSection>
    )
  }

  const addTo = (
    trigger: ReactElement,
    side?: 'top' | 'bottom',
    control?: { open: boolean; onOpenChange: (open: boolean) => void },
  ) => (
    <AddToDay
      day={dateName(day, now)}
      choices={NEW}
      onChoose={setAdding}
      trigger={trigger}
      side={side}
      {...control}
    />
  )

  let body: ReactNode
  if (tab === 'calendar') {
    const month = (
      <MonthGrid
        weeks={weeks}
        month={day}
        today={today}
        chosen={day}
        marks={marks}
        onChoose={goTo}
        compact={!isMobile}
        onPrevious={isMobile ? undefined : () => toMonth(-1)}
        onNext={isMobile ? undefined : () => toMonth(1)}
      />
    )
    if (isMobile) {
      body = (
        <>
          <div className="flex items-center gap-3">
            <h2 className="min-w-0 flex-1 truncate text-h2">{monthYear.format(fromIsoDay(day))}</h2>
            <DayNav
              step="month"
              onPrevious={() => toMonth(-1)}
              onToday={() => goTo(today)}
              onNext={() => toMonth(1)}
            />
          </div>
          {month}
          {daySection(day)}
        </>
      )
    } else {
      const overdue = day === today ? overdueTasks(items, today) : []
      body = (
        <CalendarColumns
          agenda={
            <>
              {overdue.length > 0 && (
                <HomeSection colour="blue" title="Overdue" tone="danger">
                  <ItemList flush>
                    {overdue.map((t) => (
                      <TaskRow key={t.id} task={t} now={now} {...facts.of(t)} role="none" />
                    ))}
                  </ItemList>
                </HomeSection>
              )}
              {agendaDays(days, day).map(daySection)}
            </>
          }
          month={month}
        />
      )
    }
  } else if (tab === 'unscheduled') {
    const tasks = unscheduledTasks(items)
    body =
      tasks.length === 0 ? (
        !isLoading && <EmptyState icon={SquareCheckBigIcon} title="Every task has a date" />
      ) : (
        <Card className="max-w-reading gap-0 px-4 py-1">
          <ItemList flush>
            {tasks.map((t) => (
              <TaskRow key={t.id} task={t} now={now} {...facts.of(t)} />
            ))}
          </ItemList>
        </Card>
      )
  } else {
    const r = recurringEntries(items, facts.series, today, tz, alertsOf, now)
    const rule = (s: Series) => describeRule(s.rule, s.starts_on, s.mode as RepeatMode)
    const recurring = (item: Item, icon: LucideIcon, series: Series, next: string, at?: string) => (
      <ItemRow
        key={item.id}
        leading={<TypeTile colour="blue" icon={icon} />}
        title={itemTitle(item)}
        meta={[
          <span key="r" className="inline-flex flex-wrap items-center gap-x-1 gap-y-1.5">
            <RepeatIcon className="size-3.5" aria-label="Repeats" />
            {rule(series)}
            {at && ` · ${at}`}
            {weekdaysOf(series.rule).length > 0 && (
              <WeekdayDots on={weekdaysOf(series.rule)} className="basis-full" />
            )}
          </span>,
        ]}
        trailing={
          <span className="text-sm font-semibold whitespace-nowrap text-muted-foreground tabular-nums">
            {shortDate(fromIsoDay(next))}
          </span>
        }
        sync={item.sync}
        onOpen={() => open(item)}
      />
    )
    const sections: { title: string; icon: LucideIcon; rows: ReactNode[] }[] = [
      {
        title: 'Tasks',
        icon: SquareCheckBigIcon,
        rows: r.tasks.map(({ task, series }) =>
          recurring(
            task,
            SquareCheckBigIcon,
            series,
            task.do_on ?? task.due_on ?? today,
            task.do_at?.slice(0, 5),
          ),
        ),
      },
      {
        title: 'Events',
        icon: CalendarIcon,
        rows: r.events.map((e) =>
          recurring(e.placed.item, CalendarIcon, e.series, e.day, startTime(e.placed.item, tz)),
        ),
      },
      {
        title: 'Reminders',
        icon: BellRingIcon,
        rows: r.reminders.map((e) =>
          recurring(e.item, BellRingIcon, e.series, e.day, e.alerts[0]?.time),
        ),
      },
    ].filter((s) => s.rows.length > 0)
    body =
      sections.length === 0 ? (
        !isLoading && <EmptyState icon={RepeatIcon} title="Nothing repeats" />
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-3">
          {sections.map((s) => (
            <HomeSection
              key={s.title}
              colour="blue"
              icon={s.icon}
              title={s.title}
              aside={String(s.rows.length)}
            >
              <ItemList flush>{s.rows}</ItemList>
            </HomeSection>
          ))}
        </div>
      )
  }

  return (
    <TypeScope colour="blue">
      <PageHeader title="Calendar" />
      <div className="flex flex-col gap-5 px-5 pb-28 sm:px-9 sm:pb-8">
        <TabsRow>
          <Tabs
            value={tab}
            onValueChange={(value: Tab) =>
              void navigate({
                to: '.',
                search: (prev) => ({ ...prev, tab: value === 'calendar' ? undefined : value }),
                replace: true,
              })
            }
          >
            <TabsList aria-label="View">
              {TABS.map((t) => (
                <TabsTrigger key={t.value} value={t.value}>
                  {t.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <div className="ml-auto hidden items-center gap-3 md:flex">
            {tab === 'calendar' && (
              <DayNav
                step="week"
                onPrevious={() => goTo(addDays(day, -7))}
                onToday={() => goTo(today)}
                onNext={() => goTo(addDays(day, 7))}
              />
            )}
            {!isMobile &&
              addTo(<PageAction label="Add" />, undefined, {
                open: addOpen,
                onOpenChange: setAddOpen,
              })}
          </div>
        </TabsRow>
        {body}
      </div>
      {isMobile && addTo(<Fab label="Add" />, 'top', { open: addOpen, onOpenChange: setAddOpen })}
      {adding === 'task' && (
        <NewTaskDialog doOn={tab === 'unscheduled' ? null : day} onClose={() => setAdding(null)} />
      )}
      {adding === 'event' && <NewEventDialog day={day} onClose={() => setAdding(null)} />}
      {adding === 'reminder' && <NewReminderDialog day={day} onClose={() => setAdding(null)} />}
    </TypeScope>
  )
}
