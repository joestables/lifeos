import { BellIcon, CalendarDaysIcon, FlagIcon, RepeatIcon, TextIcon } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import {
  DateField,
  FieldRow,
  FieldRows,
  MoreToggle,
  NotesPill,
  RepeatField,
  TimeField,
  TitleField,
  type Repeat,
} from '@/components/lifeos'
import { LabelPicker } from '@/components/lifeos/LabelPicker'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import {
  addLabel,
  createLabel,
  queue,
  removeLabel,
  stopRepeat,
  updateItem,
  useFoodSpaces,
  useLabels,
  useAlerts,
  useSettings,
  type Item,
  type ItemFields,
} from '@/data'
import { isoDayOf } from '@/lib/dates'
import { TaskFor } from './event-details'
import { useKeptText } from './kept-text'
import { ItemAlerts } from './item-alerts'
import { repeatOf, repeatStart, repeatTask, useSeriesById, useTickDone } from './repeat'
import { ItemSpaceField } from './space-field'
import { labelIn } from './draft-labels'

/** A Task's checkbox and title, edited in place (TSK-002). */
export function TaskTitle({ item }: { item: Item }) {
  const [title, setTitle, flush] = useKeptText(item.id, 'title', item.title)
  const tickDone = useTickDone()
  return (
    <div className="flex items-start gap-3 pt-1">
      <Checkbox
        colour="blue"
        aria-label="Done"
        className="mt-1 size-5"
        checked={item.status === 'done'}
        onCheckedChange={(on) => (on ? tickDone(item) : updateItem(item.id, { status: 'active' }))}
      />
      <TitleField value={title} onValueChange={setTitle} onBlur={flush} className="flex-1 pt-0" />
    </div>
  )
}

export function Field({
  label,
  htmlFor,
  children,
}: {
  label: string
  htmlFor?: string
  children: ReactNode
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
    </div>
  )
}

/** An Item's Labels as Badges, and "Add" to open the LabelPicker (ITM-005). */
export function LabelsField({
  labels,
  chosen,
  onToggle,
  onCreate,
}: {
  /** Mine, A to Z. */
  labels: { id: string; name: string }[]
  chosen: ReadonlySet<string>
  onToggle: (id: string, on: boolean) => void
  onCreate: (name: string) => void
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {labels
        .filter((l) => chosen.has(l.id))
        .map((l) => (
          <Badge key={l.id}>{l.name}</Badge>
        ))}
      <LabelPicker
        trigger={
          <Button variant="ghost" size="sm" className="text-muted-foreground">
            Add
          </Button>
        }
        labels={labels}
        chosen={chosen}
        onToggle={onToggle}
        onCreate={onCreate}
      />
    </div>
  )
}

/** An Item's own Labels, each change kept at once: a Thought's (ITM-005). */
export function ItemLabels({ item }: { item: Item }) {
  const { labels, itemLabels } = useLabels(queue)
  const { personal } = useFoodSpaces(queue)
  const chosen = new Set(itemLabels.filter((r) => r.item_id === item.id).map((r) => r.label_id))
  return (
    <LabelsField
      labels={labels
        .filter(labelIn(item.space_id, personal))
        .sort((a, b) => a.name.localeCompare(b.name))}
      chosen={chosen}
      onToggle={(id, on) => (on ? addLabel(item.id, id) : removeLabel(item.id, id))}
      onCreate={(name) => addLabel(item.id, createLabel(name, item.space_id))}
    />
  )
}

/** A Task's dates and status, as its fields show them. */
export interface TaskDates {
  do_on: string | null
  do_at: string | null
  due_on: string | null
  status: string
}

/**
 * A Task's fields (TSK-002), for a Task kept as it is changed or a new one
 * kept on Save, as rows (components.md#fieldrows): its essentials, Due and
 * Remind me, then More: Do on and its time, Repeat, Notes, Important (a
 * new one's), Space, and the Events it is for; no Labels or sub-tasks
 * (PLA-007). A time needs a day, so a time on its own asks for one.
 */
export function TaskFields({
  notes,
  onNotesChange,
  onNotesBlur,
  dates,
  onDates,
  repeat,
  onRepeat,
  startsOn,
  describeFrom,
  alerts,
  forEvent,
  important,
  space,
  more: shownMore,
}: {
  /** Open under More, when its MoreToggle is elsewhere: a new one's, by Save. */
  more?: boolean
  /** Where it is, the last row (HSH-005 1). */
  space?: ReactNode
  notes: string
  onNotesChange: (notes: string) => void
  onNotesBlur?: () => void
  dates: TaskDates
  onDates: (patch: ItemFields) => void
  repeat: Repeat | null
  onRepeat: (repeat: Repeat | null) => void
  startsOn: string
  describeFrom?: string
  /** Its Alerts as pills. */
  alerts: ReactNode
  /** The Events it is for (EVT-006 3). */
  forEvent?: ReactNode
  /** A new one's star, as a row; an opened one's is in its header. */
  important?: ReactNode
}) {
  const [own, setOwn] = useState(false)
  const more = shownMore ?? own
  // The do-on Calendar, opened by hand or to ask for a time's day.
  const [dayOpen, setDayOpen] = useState(false)
  const pendingTime = useRef<string | null>(null)
  const today = isoDayOf(new Date())

  const setDoOn = (day: string | null) => {
    const patch: ItemFields = { do_on: day }
    if (day === null) patch.do_at = null
    else if (pendingTime.current) patch.do_at = pendingTime.current
    // A date makes a Someday Task active again (TSK-007).
    if (day !== null && dates.status === 'idea') patch.status = 'active'
    pendingTime.current = null
    onDates(patch)
  }
  const setTime = (time: string) => {
    if (!time) return onDates({ do_at: null })
    // A time needs a day: ask for it (TSK-002).
    if (!dates.do_on) {
      pendingTime.current = time
      setDayOpen(true)
      return
    }
    onDates({ do_at: time })
  }

  return (
    <div className="flex flex-col gap-2">
      <FieldRows>
        <FieldRow icon={<FlagIcon />} label="Due">
          <DateField
            size="sm"
            aria-label="Due"
            value={dates.due_on}
            late={dates.status !== 'done' && dates.due_on !== null && dates.due_on < today}
            onChange={(day) => onDates({ due_on: day })}
          />
        </FieldRow>
        <FieldRow icon={<BellIcon />} label="Remind me">
          {alerts}
        </FieldRow>
        {more && (
          <>
            <FieldRow icon={<CalendarDaysIcon />} label="Do on">
              <DateField
                size="sm"
                aria-label="Do on"
                value={dates.do_on}
                onChange={setDoOn}
                open={dayOpen}
                onOpenChange={(open) => {
                  setDayOpen(open)
                  if (!open) pendingTime.current = null
                }}
              />
              <TimeField
                size="sm"
                aria-label="Time"
                none
                value={dates.do_at?.slice(0, 5) ?? ''}
                onChange={setTime}
              />
            </FieldRow>
            <FieldRow icon={<RepeatIcon />} label="Repeat">
              <RepeatField
                size="sm"
                aria-label="Repeat"
                value={repeat}
                startsOn={startsOn}
                describeFrom={describeFrom}
                onChange={onRepeat}
              />
            </FieldRow>
            <FieldRow icon={<TextIcon />} label="Notes">
              <NotesPill value={notes} onChange={onNotesChange} onBlur={onNotesBlur} />
            </FieldRow>
            {important}
            {space}
          </>
        )}
      </FieldRows>
      {more && forEvent}
      {shownMore === undefined && <MoreToggle open={own} onOpenChange={setOwn} />}
    </div>
  )
}

/**
 * Everything about a Task (TSK-002), each change kept as it is made. A
 * change to one occurrence of a repeat is to that one alone; a new repeat
 * applies from it on (TSK-011).
 */
export function TaskDetails({ item }: { item: Item }) {
  const [notes, setNotes, flushNotes] = useKeptText(item.id, 'body', item.body ?? '')
  const settings = useSettings(queue)
  const alerts = useAlerts(queue)
  const series = useSeriesById()
  const repeat = repeatOf(item, series)

  const setRepeatTo = (next: Repeat | null) => {
    if (!next) return stopRepeat(item.id)
    repeatTask(item, next, {
      timezone: settings.timezone,
      alerts: alerts
        .filter((r) => r.item_id === item.id && r.anchor && !r.is_default)
        .map((r) => ({
          anchor: r.anchor!,
          offset_days: r.offset_days,
          at_time: r.at_time,
          alarm: r.alarm,
        })),
    })
  }

  return (
    <TaskFields
      notes={notes}
      onNotesChange={setNotes}
      onNotesBlur={flushNotes}
      dates={item}
      onDates={(patch) => updateItem(item.id, patch)}
      repeat={repeat}
      onRepeat={setRepeatTo}
      startsOn={repeatStart(item, isoDayOf(new Date()))}
      describeFrom={series.get(item.series_id ?? '')?.starts_on}
      alerts={<ItemAlerts item={item} />}
      forEvent={<TaskFor task={item} />}
      space={
        <ItemSpaceField
          item={item}
          onChange={(space) => updateItem(item.id, { space_id: space })}
        />
      }
    />
  )
}
