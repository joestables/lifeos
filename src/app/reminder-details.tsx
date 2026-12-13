import { daysBetween, todayIn } from '@lifeos/recurrence'
import { BellIcon, RepeatIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import {
  AlertEditDialog,
  AlertPills,
  FieldRow,
  FieldRows,
  MoreToggle,
  RepeatField,
  type AlertChoice,
  type AlertLine,
  type Repeat,
} from '@/components/lifeos'
import { toast } from '@/components/ui/sonner'
import {
  addAlert,
  queue,
  removeAlert,
  stopRepeat,
  updateAlert,
  useAlerts,
  useSettings,
  type Item,
} from '@/data'
import { firstAlert, reminderAlertFields, reminderChoice, toCome } from '@/lib/alerts'
import { alertParts, zonedInstant } from '@/lib/dates'
import { alertTimes } from '@/lib/plan'
import { repeatOf, repeatStart, repeatTask, useSeriesById } from './repeat'
import { typeLook } from '@/lib/item-types'

/** The Alert dialog for a Reminder: a date and time still to come, and Alarm (RMD-002). */
export function ReminderAlertDialog({
  value,
  onSave,
  onClose,
  onRemove,
}: {
  value: AlertChoice
  onSave: (choice: AlertChoice) => void
  onClose: () => void
  /** One that may go: any but a Reminder's last (RMD-002 3). */
  onRemove?: () => void
}) {
  const settings = useSettings(queue)
  return (
    <AlertEditDialog
      colour={typeLook('reminder').colour}
      value={value}
      anchors={[]}
      onSave={(choice) =>
        toCome(choice, settings.timezone) ? onSave(choice) : toast('Choose a time still to come')
      }
      onClose={onClose}
      onRemove={onRemove}
    />
  )
}

/**
 * A Reminder's Alerts (RMD-002): each at its date and time, opened to change
 * it or make it an Alarm, removed with × but for the last; "Add an alert".
 */
export function ReminderAlerts({ item }: { item: Item }) {
  const settings = useSettings(queue)
  const now = new Date()
  const alerts = useAlerts(queue).filter((a) => a.item_id === item.id)
  const [editing, setEditing] = useState<{ id?: string; choice: AlertChoice } | null>(null)
  const day = item.do_on ?? todayIn(settings.timezone)
  const lines = alerts
    .map((a) => ({ a, t: alertTimes(item, [a], settings.timezone, now)[0] }))
    .filter((x) => x.t !== undefined)
    .sort((x, y) => x.t!.at - y.t!.at)
  const snoozed = (id: string) => {
    const a = alerts.find((x) => x.id === id)
    return !!a?.snoozed_until && Date.parse(a.snoozed_until) > now.getTime()
  }

  const save = (choice: AlertChoice) => {
    const fields = reminderAlertFields(choice, day)
    if (editing?.id) updateAlert(item.id, editing.id, fields)
    else addAlert(item.id, fields)
    setEditing(null)
  }

  return (
    <>
      <AlertPills
        alerts={lines.map(({ a, t }): AlertLine => {
          const { day, at } = alertParts(new Date(t!.at).toISOString(), now)
          return {
            id: a.id,
            day,
            label: at,
            note: snoozed(a.id) ? 'Snoozed' : undefined,
            alarm: a.alarm,
          }
        })}
        onOpen={(id) => {
          const t = lines.find((x) => x.a.id === id)?.t
          if (t) setEditing({ id, choice: reminderChoice(t) })
        }}
        onAdd={() =>
          setEditing({
            choice: firstAlert(day, settings.timezone, settings.defaultAlertTime),
          })
        }
      />
      {editing && (
        <ReminderAlertDialog
          value={editing.choice}
          onSave={save}
          onClose={() => setEditing(null)}
          onRemove={
            editing.id && lines.length > 1
              ? () => {
                  removeAlert(item.id, editing.id!)
                  setEditing(null)
                }
              : undefined
          }
        />
      )}
    </>
  )
}

/**
 * A Reminder's fields as rows (components.md#fieldrows): Remind me, its
 * times grouped by day, then More: its Repeat. No notes or Space: a
 * Reminder is a title and its times, mine alone (RMD-001 1, 2).
 */
export function ReminderFields({
  alerts,
  repeat,
  more: shownMore,
}: {
  alerts: ReactNode
  repeat: ReactNode
  /** Open under More, when its MoreToggle is elsewhere: a new one's, by Save. */
  more?: boolean
}) {
  const [own, setOwn] = useState(false)
  const more = shownMore ?? own
  return (
    <div className="flex flex-col gap-2">
      <FieldRows>
        <FieldRow icon={<BellIcon />} label="Remind me">
          {alerts}
        </FieldRow>
        {more && (
          <>
            <FieldRow icon={<RepeatIcon />} label="Repeat">
              {repeat}
            </FieldRow>
          </>
        )}
      </FieldRows>
      {shownMore === undefined && <MoreToggle open={own} onOpenChange={setOwn} />}
    </div>
  )
}

/** Everything about a Reminder (RMD-001), each change kept as it is made. */
export function ReminderDetails({ item }: { item: Item }) {
  const settings = useSettings(queue)
  const alerts = useAlerts(queue)
  const series = useSeriesById()
  const repeat = repeatOf(item, series)
  const today = todayIn(settings.timezone)
  const setRepeatTo = (next: Repeat | null) => {
    if (!next) return stopRepeat(item.id)
    repeatTask(item, next, {
      timezone: settings.timezone,
      alerts: alerts
        .filter((a) => a.item_id === item.id && a.anchor === 'do_on')
        .map((a) => ({
          anchor: 'do_on',
          offset_days: a.offset_days,
          at_time: a.at_time,
          alarm: a.alarm,
        })),
    })
  }
  return (
    <ReminderFields
      alerts={<ReminderAlerts item={item} />}
      repeat={
        <RepeatField
          size="sm"
          aria-label="Repeat"
          value={repeat}
          scheduleOnly
          startsOn={repeatStart(item, today)}
          describeFrom={series.get(item.series_id ?? '')?.starts_on}
          onChange={setRepeatTo}
        />
      }
    />
  )
}

/** A draft Alert in New reminder: a date and time, before Save. */
export interface DraftReminderAlert {
  id: string
  choice: AlertChoice
}

/** New reminder's Alerts before Save (RMD-001 4): changed, removed but for the last, added. */
export function DraftReminderAlerts({
  alerts,
  onChange,
  day,
}: {
  alerts: DraftReminderAlert[]
  onChange: (alerts: DraftReminderAlert[]) => void
  day: string
}): ReactNode {
  const settings = useSettings(queue)
  const now = new Date()
  const [editing, setEditing] = useState<{ id?: string; choice: AlertChoice } | null>(null)
  const dayOf = (a: DraftReminderAlert) =>
    a.choice.kind === 'fixed' && a.choice.day ? a.choice.day : day
  const sorted = [...alerts].sort(
    (a, b) => daysBetween(dayOf(b), dayOf(a)) || a.choice.time.localeCompare(b.choice.time),
  )
  return (
    <>
      <AlertPills
        alerts={sorted.map((a): AlertLine => {
          const { day: on, at } = alertParts(
            zonedInstant(dayOf(a), a.choice.time, settings.timezone),
            now,
          )
          return { id: a.id, day: on, label: at, alarm: a.choice.alarm }
        })}
        onOpen={(id) => {
          const a = alerts.find((x) => x.id === id)
          if (a) setEditing({ id, choice: a.choice })
        }}
        onAdd={() =>
          setEditing({ choice: firstAlert(day, settings.timezone, settings.defaultAlertTime) })
        }
      />
      {editing && (
        <ReminderAlertDialog
          value={editing.choice}
          onSave={(choice) => {
            onChange(
              editing.id
                ? alerts.map((a) => (a.id === editing.id ? { ...a, choice } : a))
                : [...alerts, { id: crypto.randomUUID(), choice }],
            )
            setEditing(null)
          }}
          onClose={() => setEditing(null)}
          onRemove={
            editing.id && alerts.length > 1
              ? () => {
                  onChange(alerts.filter((a) => a.id !== editing.id))
                  setEditing(null)
                }
              : undefined
          }
        />
      )}
    </>
  )
}
