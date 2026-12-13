import { NodeViewWrapper, type ReactNodeViewProps } from '@tiptap/react'
import { GlobeIcon } from 'lucide-react'
import { siteOf } from '@/lib/note-body'
import { cn } from '@/lib/utils'

/**
 * A link on a line of its own (NTE-013): a card of its page's title and
 * its site, opening the page; its address until the title is found.
 */
export function LinkCardView({ node, selected }: ReactNodeViewProps) {
  const href = String(node.attrs.href)
  const title = String(node.attrs.title || '')
  return (
    <NodeViewWrapper>
      <a
        data-link-card=""
        href={href}
        target="_blank"
        rel="noreferrer"
        contentEditable={false}
        draggable={false}
        className={cn(
          'flex items-center gap-3 rounded-sm bg-card px-3 py-2.5 shadow-card no-underline outline-none',
          selected && 'ring-3 ring-ring-soft',
        )}
      >
        <span className="grid size-8 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
          <GlobeIcon aria-hidden className="size-4" />
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-semibold text-foreground">{title || href}</span>
          <span className="truncate text-xs text-muted-foreground">{siteOf(href)}</span>
        </span>
      </a>
    </NodeViewWrapper>
  )
}
