import { useRef, useState } from 'react'
import { ItemDialog, MoreToggle, RepeatField, TitleField, type Repeat } from '@/components/lifeos'
import { Button } from '@/components/ui/button'
import { toast } from '@/components/ui/sonner'
import {
  addAlert,
  archiveItem,
  createItem,
  queue,
  stopRepeat,
  useSettings,
  type ItemFields,
} from '@/data'
import { typeLook } from '@/lib/item-types'
import { firstAlert, reminderAlertFields } from '@/lib/alerts'
import { draftItem } from './item-navigation'
import type { DraftProps } from './new-draft'
import { repeatTask } from './repeat'
import { DraftReminderAlerts, ReminderFields, type DraftReminderAlert } from './reminder-details'

const REMINDER = typeLook('reminder')

/**
 * A new Reminder (RMD-001 4): a day's "+". A title, one Alert to start
 * (an hour from now today, else my default time that day) and more if
 * wanted; under More, a Repeat. Nothing is kept until Save.
 */
export function NewReminderDialog({
  day,
  onClose,
  draft,
  onDraft,
  typeSwitch,
}: DraftProps & { day: string; onClose: () => void }) {
  const settings = useSettings(queue)
  const titleRef = useRef<HTMLTextAreaElement>(null)
  const { title } = draft
  const setTitle = (title: string) => onDraft({ title })
  // A Task's repeat after it is done isn't a Reminder's (RMD-001 2).
  const repeat = draft.repeat?.mode === 'schedule' ? draft.repeat : null
  const setRepeat = (repeat: Repeat | null) => onDraft({ repeat })
  const [alerts, setAlerts] = useState<DraftReminderAlert[]>(() => [
    {
      id: crypto.randomUUID(),
      choice: firstAlert(day, settings.timezone, settings.defaultAlertTime),
    },
  ])
  const dirty = title.trim() !== '' || alerts.length > 1 || repeat !== null

  const save = () => {
    if (!title.trim()) return titleRef.current?.focus()
    // Its day is its first Alert's (ADR-0065 2).
    const days = alerts.map((a) => (a.choice.kind === 'fixed' && a.choice.day ? a.choice.day : day))
    const first = days.sort()[0] ?? day
    const fields: ItemFields = { title: title.trim(), do_on: first }
    const id = createItem('reminder', fields)
    const own = alerts.map((a) => reminderAlertFields(a.choice, first))
    for (const f of own) addAlert(id, f)
    if (repeat) {
      repeatTask({ ...draftItem(id, 'reminder'), ...fields }, repeat, {
        timezone: settings.timezone,
        alerts: own.map((f) => ({
          anchor: 'do_on',
          offset_days: f.offset_days ?? 0,
          at_time: f.at_time ?? null,
          alarm: f.alarm ?? false,
        })),
      })
    }
    onClose()
    toast('Reminder saved', {
      action: {
        label: 'Undo',
        onClick: () => {
          if (repeat) stopRepeat(id)
          archiveItem(id)
        },
      },
    })
  }

  return (
    <ItemDialog
      open
      onOpenChange={(open) => !open && onClose()}
      colour={REMINDER.colour}
      icon={REMINDER.icon}
      typeLabel="New reminder"
      typeSwitch={typeSwitch}
      title="New reminder"
      keepOnOutsideClick={dirty}
      titleField={
        <TitleField
          inputRef={titleRef}
          autoFocus
          value={title}
          onValueChange={setTitle}
          onEnter={save}
        />
      }
      footer={
        <>
          <MoreToggle
            open={draft.more}
            onOpenChange={(more) => onDraft({ more })}
            className="mr-auto self-center"
          />
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save} disabled={!title.trim()}>
            Save
          </Button>
        </>
      }
    >
      <ReminderFields
        more={draft.more}
        alerts={<DraftReminderAlerts alerts={alerts} onChange={setAlerts} day={day} />}
        repeat={
          <RepeatField
            size="sm"
            aria-label="Repeat"
            value={repeat}
            scheduleOnly
            startsOn={day}
            onChange={setRepeat}
          />
        }
      />
    </ItemDialog>
  )
}
