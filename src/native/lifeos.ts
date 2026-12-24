import { registerPlugin } from '@capacitor/core'
import type { WidgetDay } from '@/lib/today-widget'

/** LifeOS's own native plugin (ADR-0061; `LifeosNativePlugin.kt`). */
interface LifeosNative {
  /** Keeps the screen on, or lets it sleep (AND-003 5). */
  keepAwake(options: { on: boolean }): Promise<void>
  /**
   * Whether Android lets LifeOS notify, and this phone's FCM token when it
   * does (REM-001 4, ADR-0063).
   */
  notificationsState(): Promise<{ state: 'granted' | 'denied' | 'prompt'; token?: string }>
  /**
   * Asks Android to let LifeOS notify, keeps where Done and Snooze are sent,
   * and answers with this phone's FCM token; rejects with "denied".
   */
  enableNotifications(options: { actionUrl: string; apikey: string }): Promise<{ token: string }>
  /**
   * Keeps which device this phone is and its secret, and sets its Alerts
   * from `alertsUrl` from now on (REM-010, ADR-0063).
   */
  setDevice(options: { device: string; secret: string; alertsUrl: string }): Promise<void>
  /** Whether this phone knows which device it is, to set its own Reminders. */
  deviceState(): Promise<{ hasDevice: boolean }>
  /** Fetches and sets the phone's Reminders again (the app opening). */
  syncReminders(): Promise<void>
  /**
   * Ends this phone's FCM token and forgets its device and Reminders, so
   * nothing more arrives (signing out, or someone else signing in: ACC-003).
   */
  resetNotifications(): Promise<void>
  /**
   * Whether Android lets an Alarm show full screen over the lock screen
   * (REM-011 2; from Android 14 it may need allowing).
   */
  alarmsState(): Promise<{ fullScreen: boolean }>
  /** Opens Android's setting for full-screen alarms. */
  allowFullScreen(): Promise<void>
  /** Sets the running Cooking timers' ends on the phone, to the second (REM-010 5). */
  setTimers(options: { timers: NativeTimer[] }): Promise<void>
  /**
   * Today's and tomorrow's Home for the Today widget (WID-002, ADR-0064):
   * each day's sections (and cards, for versions before 0.2), links to the
   * rows' photos by path, and the Wardrobe's place for the weather.
   */
  setPlan(options: {
    days: WidgetDay[]
    photos: Record<string, string>
    place: { latitude: number; longitude: number } | null
  }): Promise<void>
  /** What was shared to the app from Android's share sheet, once: its `/share` path (AND-004). */
  takeShare(): Promise<{ path?: string }>
  /** Back to the app shared from, LifeOS left as it was. */
  leave(): Promise<void>
  /** Whether this phone can hear me: its own speech recogniser (CHT-012; from 0.3.0). */
  speechState(): Promise<{ available: boolean }>
  /**
   * Listens until I pause: `speech` has the words so far. Rejects with why
   * there are none: "nothing", "offline", "denied", "failed" or "stopped".
   */
  listen(options: { language: string }): Promise<{ words: string }>
  /** I've finished: what was heard is answered. */
  stopListening(): Promise<void>
  /** Nothing more is wanted. */
  cancelListening(): Promise<void>
  addListener(
    event: 'speech',
    listener: (heard: { words: string }) => void,
  ): Promise<{ remove: () => Promise<void> }>
  /** Something new was shared while the app was open: take it. */
  addListener(event: 'share', listener: () => void): Promise<{ remove: () => Promise<void> }>
}

/** A Cooking timer's end as the phone sets it: when, and what it says. */
export interface NativeTimer {
  key: string
  /** Milliseconds since 1970. */
  at: number
  title: string
  body: string
  url: string
}

export const LifeosNative = registerPlugin<LifeosNative>('LifeosNative')
