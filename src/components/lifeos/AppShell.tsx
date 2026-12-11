import { Link, useRouterState } from '@tanstack/react-router'
import { SearchIcon, SettingsIcon, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { glassClasses } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar'
import type { TypeColour } from './colours'
import { BrandMark } from './BrandMark'
import { CaptureButton, type CaptureLook } from './CaptureButton'
import { PullToRefresh } from './PullToRefresh'
import { ShellCapture, ShellCaptureLook, ShellPages, ShellSearch } from './shell-context'
import { SyncStatus } from './SyncStatus'

export interface DrawerPage {
  to: string
  label: string
  /** The colour of the Types the page is about; 'none' for Inbox and Plan. */
  colour: TypeColour
  icon: LucideIcon
  /** Not built yet: shown at half opacity under "Later". */
  later?: boolean
  count?: number
}

interface ShellProps {
  pages: DrawerPage[]
  me: { name: string; space: string }
  sync: { pending: number; failed: number }
  /** Clears changes the server refused, once seen (OFF-004). */
  onClearRefused?: () => void
  /** Shown at the top of every page: the offline notice (OFF-005). */
  notice?: ReactNode
  /** Opens capture (CAP-002): "New" at the top right, in the PageHeader on a computer, the top bar on a phone. */
  onCapture?: () => void
  /** How "New" looks: 'ghost', or one of Stage 7b's draft directions. */
  captureLook?: CaptureLook
  /** Opens Search (SRC-001): at the top right of every page, beside Capture. */
  onSearch?: () => void
  /** Pulled down from the top of a page on a phone. */
  onRefresh?: () => void
  children: ReactNode
}

const SETTINGS = { to: '/settings', label: 'Settings' }

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('')

function Brand() {
  return (
    <div className="flex items-center gap-2.5 text-[16px] font-[750] tracking-[-0.02em] text-foreground">
      <BrandMark />
      LifeOS
    </div>
  )
}

function Drawer({
  pages,
  me,
  sync,
  onClearRefused,
  onSearch,
}: Omit<ShellProps, 'children' | 'notice' | 'onCapture'>) {
  const { isMobile, setOpenMobile } = useSidebar()
  const now = pages.filter((p) => !p.later)
  const later = pages.filter((p) => p.later)
  const close = () => isMobile && setOpenMobile(false)
  return (
    <>
      <SidebarHeader>
        <div className="flex h-8 items-center justify-between pl-1.5 max-md:h-12">
          <Brand />
        </div>
        {/* A phone's Search, in the drawer: its top bar keeps the menu and Capture alone. */}
        {isMobile && onSearch && (
          <button
            type="button"
            onClick={() => {
              close()
              onSearch()
            }}
            className={cn(
              glassClasses,
              'mt-1 flex h-10 w-full items-center gap-2.5 rounded-full px-3.5 text-left text-base text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring-soft [&_svg]:size-4',
            )}
          >
            <SearchIcon aria-hidden />
            Search
          </button>
        )}
      </SidebarHeader>
      <SidebarContent>
        <nav aria-label="Pages">
          <SidebarMenu>
            {now.map((page) => (
              <SidebarMenuItem key={page.to} data-colour={page.colour}>
                <SidebarMenuButton render={<Link to={page.to} onClick={close} />}>
                  <page.icon />
                  {page.label}
                  {page.count !== undefined && <SidebarMenuBadge>{page.count}</SidebarMenuBadge>}
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
          {later.length > 0 && (
            <SidebarGroup>
              <SidebarGroupLabel>Later</SidebarGroupLabel>
              <SidebarMenu>
                {later.map((page) => (
                  <SidebarMenuItem key={page.to} data-colour={page.colour}>
                    <SidebarMenuButton render={<span />} aria-disabled>
                      <page.icon />
                      {page.label}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          )}
        </nav>
      </SidebarContent>
      <SidebarFooter>
        <SyncStatus pending={sync.pending} failed={sync.failed} onClear={onClearRefused} />
        <Link
          to="/settings"
          onClick={close}
          aria-label={`${me.name}, Settings`}
          className="flex items-center gap-2.5 rounded-control p-2 outline-none hover:bg-sidebar-accent focus-visible:ring-3 focus-visible:ring-ring-soft aria-[current=page]:bg-sidebar-accent"
        >
          <Avatar>
            <AvatarFallback>{initials(me.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold text-foreground">{me.name}</div>
            <div className="text-xs text-muted-foreground">{me.space}</div>
          </div>
          <SettingsIcon aria-hidden className="mr-1 size-4 shrink-0 text-muted-foreground" />
        </Link>
      </SidebarFooter>
    </>
  )
}

/** The colour of the page at `path`: the drawer page it is under, or none. */
function pageColour(pages: DrawerPage[], path: string): TypeColour {
  return pages.find((p) => path === p.to || path.startsWith(`${p.to}/`))?.colour ?? 'none'
}

/**
 * Every page sits in one: the drawer (shadcn's Sidebar, floating glass on a
 * computer) and the page area, which scrolls in a ScrollArea over the wash
 * of the page's colour. On a phone, a top bar that stays at the top (the
 * menu button; Capture), and the drawer is a left Sheet, floating glass as
 * a computer's, with Search under the name.
 */
export function AppShell({
  children,
  onCapture,
  captureLook = 'pen',
  onSearch,
  onRefresh = () => window.location.reload(),
  notice,
  ...drawer
}: ShellProps) {
  const path = useRouterState({ select: (s) => s.location.pathname })
  return (
    <SidebarProvider data-wash={pageColour(drawer.pages, path)}>
      <Sidebar>
        <Drawer {...drawer} onSearch={onSearch} />
      </Sidebar>
      <SidebarInset>
        <div className="box-content flex h-16 shrink-0 items-center gap-2 px-2.5 pt-[env(safe-area-inset-top)] md:hidden">
          <SidebarTrigger />
          {onCapture && (
            <CaptureButton look={captureLook} className="ml-auto h-11" onClick={onCapture} />
          )}
        </div>
        <ShellPages.Provider value={[...drawer.pages, SETTINGS]}>
          <ShellCaptureLook.Provider value={captureLook}>
            <ShellSearch.Provider value={onSearch}>
              <ShellCapture.Provider value={onCapture}>
                <PullToRefresh onRefresh={onRefresh}>
                  <ScrollArea
                    className="flex-1"
                    viewportClassName="pb-[env(safe-area-inset-bottom)]"
                    restorationId="page"
                  >
                    {notice && <div className="px-5 pt-3 sm:px-9 sm:pt-6">{notice}</div>}
                    <div data-slot="page">{children}</div>
                  </ScrollArea>
                </PullToRefresh>
              </ShellCapture.Provider>
            </ShellSearch.Provider>
          </ShellCaptureLook.Provider>
        </ShellPages.Provider>
      </SidebarInset>
    </SidebarProvider>
  )
}
