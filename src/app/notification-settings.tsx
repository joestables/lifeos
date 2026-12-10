import {
  AlarmClockIcon,
  CalendarIcon,
  ClockIcon,
  EllipsisIcon,
  LaptopIcon,
  SmartphoneIcon,
  SquareCheckIcon,
  SunriseIcon,
} from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { CardRow, TimeField, Text } from '@/components/lifeos'
import { Button } from '@/components/ui/button'
import { Card, CardTitle } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { toast } from '@/components/ui/sonner'
import { Switch } from '@/components/ui/switch'
import { queue, removeDevice, setDevice, updateSettings, useDevices, useSettings } from '@/data'
import { isAndroidApp } from '@/native/platform'
import { deviceLabel, pushSupport, turnOnNotifications, useThisDevice } from './notifications'

/** A settings group: its title, then its CardRows, a hairline between each. */
function Titled({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card className="gap-0 px-2 py-1.5">
      <div className="px-3 pt-2 pb-1">
        <CardTitle>{title}</CardTitle>
      </div>
      {children}
    </Card>
  )
}

/** A device's icon from its name ("Android · Chrome"): a phone, or a computer. */
const deviceIcon = (label: string) =>
  /^(Android|iPhone)/.test(label) ? <SmartphoneIcon /> : <LaptopIcon />

/** Why this device can't turn notifications on, in a few words (REM-001 3). */
const WHY_NOT = {
  'ios-browser': 'Add LifeOS to your Home Screen first',
  unsupported: 'Not available in this browser',
  denied: "Blocked in this browser's settings",
} as const

/**
 * Notifications (REM-001): turn them on for this device, and each of my
 * devices with its switch, or removed.
 */
export function NotificationsCard() {
  const { devices } = useDevices(queue)
  const { endpoint, refresh } = useThisDevice()
  const support = pushSupport()
  const [denied, setDenied] = useState(
    () => support === 'ok' && !isAndroidApp() && Notification.permission === 'denied',
  )
  const thisOne = devices.find((d) => d.endpoint === endpoint && d.gone_at === null)

  const turnOn = async () => {
    const result = await turnOnNotifications()
    if (result === 'denied') setDenied(true)
    if (result === 'failed') toast("Couldn't turn notifications on. Try again")
    refresh()
  }

  const why = support !== 'ok' ? WHY_NOT[support] : denied ? WHY_NOT.denied : undefined

  return (
    <Titled title="Notifications">
      {!thisOne && (
        <CardRow icon={deviceIcon(deviceLabel())} label="This device">
          {why ? (
            <Text size="sm" tone="muted">
              {why}
            </Text>
          ) : (
            <Button variant="outline" size="sm" onClick={() => void turnOn()}>
              Turn on
            </Button>
          )}
        </CardRow>
      )}
      {devices.map((d) => (
        <CardRow
          key={d.id}
          icon={deviceIcon(d.label)}
          label={d.label || 'A device'}
          value={
            d.gone_at !== null
              ? "Can't be reached"
              : d.id === thisOne?.id
                ? 'This device'
                : undefined
          }
        >
          <Switch
            aria-label={`Notifications on ${d.label || 'this device'}`}
            checked={d.enabled && d.gone_at === null}
            disabled={d.gone_at !== null}
            onCheckedChange={(on) => setDevice(d.id, on)}
          />
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="ghost" size="icon-sm" aria-label={`${d.label} options`} />}
            >
              <EllipsisIcon />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem variant="destructive" onClick={() => removeDevice(d.id)}>
                Remove
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardRow>
      ))}
      {isAndroidApp() && thisOne && <FullScreenAlarms />}
    </Titled>
  )
}

/**
 * In the Android app, while Android hasn't allowed Alarms full screen over
 * the lock screen: "Full-screen alarms", Not allowed, Allow
 * (patterns.md#the-android-app, REM-011 2). Asked again on return.
 */
function FullScreenAlarms() {
  const [allowed, setAllowed] = useState(true)
  useEffect(() => {
    const ask = () =>
      void import('@/native/lifeos').then(({ LifeosNative }) =>
        LifeosNative.alarmsState().then(
          (s) => setAllowed(s.fullScreen),
          () => setAllowed(true),
        ),
      )
    ask()
    const onShow = () => !document.hidden && ask()
    document.addEventListener('visibilitychange', onShow)
    return () => document.removeEventListener('visibilitychange', onShow)
  }, [])
  if (allowed) return null
  return (
    <CardRow icon={<AlarmClockIcon />} label="Full-screen alarms" value="Not allowed">
      <Button
        variant="outline"
        size="sm"
        onClick={() =>
          void import('@/native/lifeos').then(({ LifeosNative }) => LifeosNative.allowFullScreen())
        }
      >
        Allow
      </Button>
    </CardRow>
  )
}

/** A time in Settings, kept as it is chosen. */
function SettingTime({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (time: string) => void
}) {
  return (
    <TimeField
      aria-label={label}
      size="sm"
      value={value.slice(0, 5)}
      onChange={(t) => t && t !== value.slice(0, 5) && onChange(t)}
    />
  )
}

/** Alerts (REM-007, REM-008): my default time, the defaults by Type, the morning digest. */
export function AlertsCard() {
  const settings = useSettings(queue)
  return (
    <Titled title="Alerts">
      <CardRow icon={<ClockIcon />} label="Default time">
        <SettingTime
          key={settings.defaultAlertTime}
          label="Default time"
          value={settings.defaultAlertTime}
          onChange={(time) => updateSettings({ default_alert_time: time })}
        />
      </CardRow>
      <CardRow icon={<SquareCheckIcon />} label="Dated tasks">
        <Switch
          aria-label="Remind me of dated tasks"
          checked={settings.taskAlerts}
          onCheckedChange={(on) => updateSettings({ alert_defaults: { task: on } })}
        />
      </CardRow>
      <CardRow icon={<CalendarIcon />} label="Events, 30 min before">
        <Switch
          aria-label="Remind me 30 minutes before events"
          checked={settings.eventAlerts}
          onCheckedChange={(on) => updateSettings({ alert_defaults: { event: on } })}
        />
      </CardRow>
      <CardRow icon={<SunriseIcon />} label="Morning digest">
        <Switch
          aria-label="Morning digest"
          checked={settings.digestOn}
          onCheckedChange={(on) => updateSettings({ digest_on: on })}
        />
      </CardRow>
      {settings.digestOn && (
        <CardRow icon={<ClockIcon />} label="Digest time">
          <SettingTime
            key={settings.digestTime}
            label="Digest time"
            value={settings.digestTime}
            onChange={(time) => updateSettings({ digest_time: time })}
          />
        </CardRow>
      )}
    </Titled>
  )
}
