import { PlusIcon } from 'lucide-react'
import type * as React from 'react'
import { useRouterState } from '@tanstack/react-router'
import { useContext, useEffect, type ReactNode } from 'react'
import { Button, GlassIcons } from '@/components/ui/button'
import { useBack } from '@/hooks/use-back'
import { cn } from '@/lib/utils'
import { BackLink } from './BackLink'
import { CaptureButton } from './CaptureButton'
import { Fab } from './Fab'
import { ShellCapture, ShellCaptureLook, ShellPages } from './shell-context'

/**
 * The browser's title for a page (Joe, 15 November): "LifeOS - Recipes -
 * Katsu curry", the drawer's page it is under, then its own title where
 * that says more.
 */
function usePageTitle(title: ReactNode) {
  const pages = useContext(ShellPages)
  const path = useRouterState({ select: (s) => s.location.pathname })
  const section = pages.find((p) => path === p.to || path.startsWith(`${p.to}/`))?.label
  const own = typeof title === 'string' ? title.trim() : ''
  const name = ['LifeOS', section, own && own !== section ? own : undefined]
    .filter(Boolean)
    .join(' - ')
  useEffect(() => {
    document.title = name
  }, [name])
}

/**
 * One per page: the title and, on a computer, Capture at the top right,
 * glass (after the main action of a page without Tabs), or the page's own
 * controls in its place. Search is in the drawer.
 * The page's main action ("New task") is a Fab on a phone; on a computer
 * it is a PageAction beside the page's Tabs (components.md).
 */
/** A page's title (`text-h1`; 28px on a phone): in its PageHeader, or in its hero. */
export function PageTitle({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <h1
      data-slot="page-title"
      className={cn(
        'truncate text-[28px] leading-[1.15] font-[750] tracking-[-0.028em] sm:text-h1',
        className,
      )}
    >
      {children}
    </h1>
  )
}

export function PageHeader({
  title,
  action,
  back,
  eyebrow,
  trailing,
  actions,
  hero = false,
  nav,
  titleAside,
}: {
  title: ReactNode
  /** The page's main action: its Fab on a phone. */
  action?: { label: string; onClick: () => void }
  /**
   * A page reached from another (Recently deleted, from Settings): back to
   * it. Where the browser's Back would go elsewhere, the link goes there
   * instead, named for that page (useBack).
   */
  back?: { label: string; onClick: () => void }
  /** A line over the title in the Type's text colour ("Cooking · Air fryer"). */
  eyebrow?: ReactNode
  /**
   * The page's own controls, in Capture's place at the top right (Cooking's
   * servings and Finish; a shop's "…"): a ghost icon button or a Toggle
   * there is a 40px glass circle.
   */
  trailing?: ReactNode
  /**
   * On a computer, a page without Tabs: its main action before Capture
   * (All templates' "New template"; Equipment's "New equipment").
   */
  actions?: ReactNode
  /** The page draws its title in its hero (a Recipe): the header keeps its BackLink and buttons. */
  hero?: boolean
  /**
   * Going from day to day (Home's DayNav): on a phone at the eyebrow's
   * end, on a computer first at the top right.
   */
  nav?: ReactNode
  /** Beside the title: Home's weather. */
  titleAside?: ReactNode
}) {
  usePageTitle(title)
  const backTo = useBack(back)
  const capture = useContext(ShellCapture)
  const look = useContext(ShellCaptureLook)
  return (
    <header className="flex items-end gap-3 px-5 pt-3 pb-5 sm:px-9 sm:pt-[30px] sm:pb-[18px]">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {backTo && <BackLink label={backTo.label} onClick={backTo.onClick} />}
        {nav ? (
          <div className="flex min-h-8 items-center gap-3 pt-1">
            <span className="min-w-0 flex-1 text-sm font-semibold text-tc-text">{eyebrow}</span>
            <div className="md:hidden">{nav}</div>
          </div>
        ) : (
          eyebrow && <span className="pt-1 text-sm font-semibold text-tc-text">{eyebrow}</span>
        )}
        {!hero &&
          (titleAside ? (
            <div className="flex min-w-0 items-center gap-4">
              <PageTitle className="shrink-0">{title}</PageTitle>
              {titleAside}
            </div>
          ) : (
            <PageTitle>{title}</PageTitle>
          ))}
      </div>
      {trailing && (
        <GlassIcons.Provider value="icon">
          <div data-slot="page-trailing" className="flex items-center gap-2 self-start">
            {trailing}
          </div>
        </GlassIcons.Provider>
      )}
      {!trailing && (capture || actions || nav) && (
        <div className="hidden items-center gap-2 self-start md:flex">
          {nav}
          {actions}
          {capture && <CaptureButton look={look} onClick={capture} />}
        </div>
      )}
      {action && <Fab label={action.label} onClick={action.onClick} />}
    </header>
  )
}

/**
 * A page's main action on a computer ("New task"): a small primary button
 * just after the page's Tabs, a little further from them than they are from
 * each other. Hidden on a phone, where the Fab has it.
 */
export function PageAction({
  label,
  className,
  ...props
}: Omit<React.ComponentProps<typeof Button>, 'children'> & { label: string }) {
  return (
    <Button size="sm" className={cn('hidden md:inline-flex', className)} {...props}>
      <PlusIcon /> {label}
    </Button>
  )
}

/** A page's Tabs and, after them, its PageAction. */
export function TabsRow({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('flex min-w-0 items-center gap-4', className)}>{children}</div>
}
