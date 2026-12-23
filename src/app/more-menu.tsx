import { EllipsisIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

const look = { variant: 'ghost', size: 'icon-sm', 'aria-label': 'More' } as const

/** A finger, not a mouse: the `touch` variant's own query (theme.css). */
const touch = window.matchMedia('(pointer: coarse)')

/**
 * A row's "…" menu (patterns.md#lists-of-items). A list has one a row and
 * few are ever opened, so on a phone it is only its button until it is
 * tapped: a menu for each was a good part of drawing a list.
 */
export function MoreMenu({ children }: { children: ReactNode }) {
  const [menu, setMenu] = useState<'none' | 'closed' | 'open'>(() =>
    touch.matches ? 'none' : 'closed',
  )
  if (menu === 'none')
    return (
      <Button {...look} aria-haspopup="menu" aria-expanded={false} onClick={() => setMenu('open')}>
        <EllipsisIcon />
      </Button>
    )
  return (
    <DropdownMenu defaultOpen={menu === 'open'}>
      <DropdownMenuTrigger render={<Button {...look} />}>
        <EllipsisIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">{children}</DropdownMenuContent>
    </DropdownMenu>
  )
}
