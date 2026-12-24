import { createFileRoute, Outlet, redirect, useNavigate } from '@tanstack/react-router'
import {
  CalendarDaysIcon,
  ChefHatIcon,
  CloudOffIcon,
  DumbbellIcon,
  HouseIcon,
  ShirtIcon,
  StickyNoteIcon,
} from 'lucide-react'
import { memo, useEffect, useMemo } from 'react'
import { AppShell, PopupChat, type DrawerPage } from '@/components/lifeos'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { ChatProvider } from '@/app/chat'
import { takeWaiting, useFillShared } from '@/app/share-actions'
import { CookTimerAlerts } from '@/app/cooking-timers'
import { TodayWidgetFeed } from '@/app/today-widget-feed'
import { isAndroidApp } from '@/native/platform'
import { useChatState } from '@/app/open-chat'
import { useMine } from '@/app/mine'
import { ItemPopup } from '@/app/items'
import { DeleteRepeating } from '@/app/delete-repeating-dialog'
import { useOpenSearch } from '@/app/open-search'
import { SearchProvider } from '@/app/search'
import {
  authReady,
  clearRefused,
  queue,
  useAuth,
  useItems,
  useOnline,
  useSettings,
  useSyncCounts,
} from '@/data'
import { deviceReady } from '@/data/kept-cache'
import { todayIn } from '@lifeos/recurrence'
import { useAlertTimes } from '@/app/alert-times'
import { todayList } from '@/lib/today'

/**
 * The drawer's pages, in ADR-0026's order: the Meal plan and Shopping are
 * Recipes' tabs (ADR-0069), Week and Plan one Calendar (ADR-0071), and a
 * page joins once its stage builds it.
 */
const PAGES: DrawerPage[] = [
  { to: '/today', label: 'Home', colour: 'none', icon: HouseIcon },
  { to: '/calendar', label: 'Calendar', colour: 'blue', icon: CalendarDaysIcon },
  { to: '/notes', label: 'Notes', colour: 'yellow', icon: StickyNoteIcon },
  { to: '/gym', label: 'Gym', colour: 'coral', icon: DumbbellIcon },
  { to: '/recipes', label: 'Recipes', colour: 'green', icon: ChefHatIcon },
  { to: '/wardrobe', label: 'Wardrobe', colour: 'orange', icon: ShirtIcon },
]

/**
 * Every signed-in page: the AppShell, an Item open over any page with
 * ?item=<id> (ITM-001), and the offline notice (OFF-005).
 */
export const Route = createFileRoute('/_app')({
  validateSearch: (search: Record<string, unknown>): { item?: string; new?: 'note' } => ({
    ...(typeof search.item === 'string' ? { item: search.item } : {}),
    // A new Note, opened before it is kept (patterns.md#notes).
    ...(search.new === 'note' ? { new: 'note' as const } : {}),
  }),
  beforeLoad: async () => {
    // What the device keeps is read meanwhile, so the page is drawn once, with it.
    const [auth] = await Promise.all([authReady(), deviceReady()])
    if (auth.status !== 'signed-in') throw redirect({ to: '/sign-in' })
  },
  component: SignedIn,
})

function SignedIn() {
  const auth = useAuth()
  const navigate = useNavigate()
  const { item, new: isNew } = Route.useSearch()
  const { items, outOfDate } = useItems(queue)
  const mine = useMine()
  const settings = useSettings(queue)
  const alertsOf = useAlertTimes()
  // How much is on Home today, done and past too.
  const today = todayIn(settings.timezone)
  const waiting = useMemo(
    () => todayList(items.filter(mine), today, settings.timezone, alertsOf).count,
    [items, mine, today, settings.timezone, alertsOf],
  )
  const online = useOnline()

  useEffect(() => {
    if (auth.status === 'signed-out') void navigate({ to: '/sign-in' })
  }, [auth.status, navigate])
  // A share that arrived signed out carries on now (ADR-0055).
  useEffect(() => {
    const shared = auth.status === 'signed-in' ? takeWaiting() : null
    if (shared) void navigate({ to: '/share', search: shared, replace: true })
  }, [auth.status, navigate])
  useFillShared()
  if (auth.status !== 'signed-in') return null

  return (
    <ChatProvider>
      <SearchProvider>
        <Shell
          name={auth.me.name}
          item={item}
          isNew={isNew === 'note'}
          outOfDate={outOfDate}
          online={online}
          waiting={waiting}
        />
      </SearchProvider>
    </ChatProvider>
  )
}

/**
 * The AppShell and what is open over any page. Drawn again only when what
 * it shows changes: every write reaches SignedIn, few reach here, and none
 * of those redraw the page inside.
 */
const Shell = memo(function Shell({
  name,
  item,
  isNew,
  outOfDate,
  online,
  waiting,
}: {
  name: string
  item?: string
  /** A new Note, not kept yet. */
  isNew: boolean
  outOfDate: boolean
  online: boolean
  /** How much is on Home today, beside it in the drawer (TDY-005). */
  waiting: number
}) {
  const sync = useSyncCounts(queue)
  const { open: chatOpen, toggle } = useChatState()
  const popup = useMemo(() => ({ open: chatOpen, onChat: toggle }), [chatOpen, toggle])
  const openSearch = useOpenSearch()
  const pages = useMemo(
    () => PAGES.map((p) => (p.to === '/today' && waiting > 0 ? { ...p, count: waiting } : p)),
    [waiting],
  )
  const page = useMemo(
    () => (
      <>
        <Outlet />
        <PopupChat.Provider value={popup}>
          <ItemPopup id={item} isNew={isNew} />
        </PopupChat.Provider>
        <DeleteRepeating />
        <CookTimerAlerts />
        {isAndroidApp() && <TodayWidgetFeed />}
      </>
    ),
    [item, isNew, popup],
  )
  return (
    <AppShell
      onChat={toggle}
      onSearch={openSearch}
      pages={pages}
      me={{ name, space: 'Personal' }}
      sync={sync}
      onClearRefused={() => void clearRefused()}
      notice={
        outOfDate && (
          <Alert>
            <CloudOffIcon />
            <AlertTitle>{online ? "Can't refresh" : 'Offline'}</AlertTitle>
            <AlertDescription>These may be out of date</AlertDescription>
          </Alert>
        )
      }
    >
      {page}
    </AppShell>
  )
})
