import { AlarmClockIcon, CalendarDaysIcon, ClockIcon, PlusIcon } from 'lucide-react'
import { Fragment, useId, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { DateField } from './DateField'
import { FieldRow, FieldRows } from './FieldRows'
import { TimeField } from './TimeField'
import type { TypeColour } from './colours'
import { keyOf, whenChoices, whenWords, type AlertAnchor, type AlertChoice } from './alert-words'

export type { AlertAnchor, AlertChoice } from './alert-words'

/** An Alert as its pill shows it. */
export interface AlertLine {
  id: string
  /** What the pill says: "Fri 18 Oct 09:00", "30 min before". */
  label: string
  /** Rings as an Alarm on the Android app (REM-011): an alarm clock in its pill. */
  alarm?: boolean
  /** A Reminder's: the day it is on, its pills grouped under it (RMD-002). */
  day?: string
  /** "Snoozed", muted after it. */
  note?: string
}

/**
 * An Item's Alerts as pills, in its Remind me row (components.md#alertpills):
 * each the small Select's glass pill, an alarm clock leading an Alarm's,
 * opening the Remind me dialog; then a round "+" adding one. A Reminder's
 * are grouped by day, the day muted before its times.
 */
export function AlertPills({
  alerts,
  onOpen,
  onAdd,
}: {
  alerts: AlertLine[]
  onOpen: (id: string) => void
  onAdd: () => void
}) {
  const pill = (r: AlertLine, text: string) => (
    <Button
      key={r.id}
      variant="outline"
      size="sm"
      className="min-w-0 gap-1 px-2.5 tabular-nums"
      aria-label={`Alert ${r.day ? `${r.day} ` : ''}${text}${r.alarm ? ', alarm' : ''}${r.note ? `, ${r.note}` : ''}`}
      onClick={() => onOpen(r.id)}
    >
      {r.alarm && <AlarmClockIcon className="size-3.5" aria-hidden />}
      <span className="truncate">{text}</span>
      {r.note && <span className="text-muted-foreground">{r.note}</span>}
    </Button>
  )
  const add = (
    <Button variant="outline" size="icon-sm" aria-label="Add an alert" onClick={onAdd}>
      <PlusIcon />
    </Button>
  )
  const days = [...new Set(alerts.map((r) => r.day).filter((d) => d !== undefined))]
  if (days.length === 0)
    return (
      <>
        {alerts.map((r) => pill(r, r.label))}
        {add}
      </>
    )
  return (
    <div className="flex flex-col items-end gap-1.5">
      {days.map((day, i) => (
        <div key={day} className="flex flex-wrap items-center justify-end gap-1.5">
          <span className="text-sm text-muted-foreground">{day}</span>
          {alerts.filter((r) => r.day === day).map((r) => pill(r, r.label))}
          {i === days.length - 1 && add}
        </div>
      ))}
    </div>
  )
}

/**
 * Making or changing an Alert (REM-003, EVT-003, RMD-002), "Remind me"
 * (components.md#remindmedialog): rows as the Item's own popup. When, a
 * small Select of what the Item's dates allow and On a set day; the Day,
 * for a set day; the Time, but for minutes before an Event; then Alarm. A
 * Reminder's (no `anchors`) is its Day, Time and Alarm. Remove, where it
 * may go; Cancel (not on a phone) and Done.
 */
export function AlertEditDialog({
  value,
  anchors,
  onSave,
  onClose,
  onRemove,
  colour,
}: {
  /** The Item's Type's colour, as a TypeScope gives it: its icons and Done (components.md#remindmedialog). */
  colour?: Exclude<TypeColour, 'none'>
  value: AlertChoice
  /** The Item's dates an Alert can hang on; none for a Reminder's. */
  anchors: AlertAnchor[]
  onSave: (choice: AlertChoice) => void
  onClose: () => void
  /** An Alert already made that may go. */
  onRemove?: () => void
}) {
  const ids = useId()
  const [choice, setChoice] = useState<AlertChoice>(value)
  const choices = whenChoices(anchors, choice.time)
  if (!choices.some((c) => keyOf(c) === keyOf(value)) && value.kind !== 'fixed') choices.push(value)
  const options = [
    ...choices.map((c) => ({ value: keyOf(c), label: whenWords(c) })),
    { value: 'fixed', label: whenWords({ kind: 'fixed', day: null, time: '' }) },
  ]
  const valid =
    choice.kind === 'before' ||
    (/^\d\d:\d\d$/.test(choice.time) && (choice.kind !== 'fixed' || choice.day !== null))

  const choose = (key: string) => {
    const keep = { time: choice.time, alarm: choice.alarm }
    if (key === 'fixed')
      return setChoice({ kind: 'fixed', day: choice.kind === 'fixed' ? choice.day : null, ...keep })
    const c = choices.find((x) => keyOf(x) === key)
    if (c) setChoice({ ...c, ...keep })
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-[420px]">
        <div data-colour={colour} className="contents">
          <DialogHeader>
            <DialogTitle>Remind me</DialogTitle>
          </DialogHeader>
          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault()
              if (valid) onSave(choice)
            }}
          >
            <FieldRows>
              {anchors.length > 0 && (
                <FieldRow icon={<CalendarDaysIcon />} label="When" labelId={`${ids}-when`}>
                  <Select
                    value={keyOf(choice)}
                    items={options}
                    onValueChange={(key) => choose(String(key))}
                  >
                    <SelectTrigger size="sm" aria-labelledby={`${ids}-when`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {options.map((o) => (
                        <Fragment key={o.value}>
                          {o.value === 'fixed' && <SelectSeparator />}
                          <SelectItem value={o.value}>{o.label}</SelectItem>
                        </Fragment>
                      ))}
                    </SelectContent>
                  </Select>
                </FieldRow>
              )}
              {choice.kind === 'fixed' && (
                <FieldRow icon={<CalendarDaysIcon />} label="Day">
                  <DateField
                    size="sm"
                    aria-label="Day"
                    placeholder="Choose a day"
                    value={choice.day}
                    onChange={(day) => setChoice({ ...choice, day })}
                  />
                </FieldRow>
              )}
              {choice.kind !== 'before' && (
                <FieldRow icon={<ClockIcon />} label="Time">
                  <TimeField
                    size="sm"
                    aria-label="Time"
                    value={choice.time}
                    onChange={(time) => setChoice({ ...choice, time })}
                  />
                </FieldRow>
              )}
              <FieldRow icon={<AlarmClockIcon />} label="Alarm">
                <Switch
                  aria-label="Alarm"
                  checked={choice.alarm ?? false}
                  onCheckedChange={(alarm) => setChoice({ ...choice, alarm })}
                />
              </FieldRow>
            </FieldRows>
            <DialogFooter className="flex-nowrap">
              {onRemove && (
                <Button
                  type="button"
                  variant="ghost-destructive"
                  className="mr-auto px-2"
                  onClick={onRemove}
                >
                  Remove
                </Button>
              )}
              <Button type="button" variant="outline" className="max-sm:hidden" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" className="max-sm:flex-1" disabled={!valid}>
                Done
              </Button>
            </DialogFooter>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  )
}
