import { PlusIcon } from 'lucide-react'
import type * as React from 'react'
import { useRouterState } from '@tanstack/react-router'
import { useContext, useEffect, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { useBack } from '@/hooks/use-back'
import { cn } from '@/lib/utils'
import { BackLink } from './BackLink'
import { SearchButton } from './SearchButton'
import { CaptureButton } from './CaptureButton'
import { Fab } from './Fab'
import { ShellCapture, ShellCaptureLook, ShellPages, ShellSearch } from './shell-context'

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
 * One per page: the title and, on a computer, Search and Capture at the top
 * right, glass.
 * The page's main action ("New task") is a Fab on a phone; on a computer
 * it is a PageAction beside the page's Tabs (components.md).
 */
export function PageHeader({
  title,
  action,
  back,
  eyebrow,
  trailing,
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
  /** Controls at the title's end (Cooking's servings and Finish). */
  trailing?: ReactNode
}) {
  usePageTitle(title)
  const backTo = useBack(back)
  const capture = useContext(ShellCapture)
  const search = useContext(ShellSearch)
  const look = useContext(ShellCaptureLook)
  return (
    <header className="flex items-end gap-3 px-5 pt-3 pb-5 sm:px-9 sm:pt-[30px] sm:pb-[18px]">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {backTo && <BackLink label={backTo.label} onClick={backTo.onClick} />}
        {eyebrow && <span className="pt-1 text-sm font-semibold text-tc-text">{eyebrow}</span>}
        <h1
          data-slot="page-title"
          className="truncate text-[28px] leading-[1.15] font-[750] tracking-[-0.028em] sm:text-h1"
        >
          {title}
        </h1>
      </div>
      {trailing}
      {!trailing && (capture || search) && (
        <div className="hidden items-center gap-2 self-start md:flex">
          {search && <SearchButton onClick={search} />}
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
