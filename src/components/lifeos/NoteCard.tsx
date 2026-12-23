import { Children, isValidElement, memo, useCallback, useState } from 'react'
import type * as React from 'react'
import { CheckIcon, PinIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { GlassIcons } from '@/components/ui/button'
import { Toggle } from '@/components/ui/toggle'
import { previewLines, type Inline, type PreviewLine } from '@/lib/markdown-preview'
import { noteCardSize } from '@/lib/note-size'
import { cn } from '@/lib/utils'
import { StoredPicture } from './StoredPicture'

function Runs({ runs }: { runs: Inline[] }) {
  return runs.map((r, i) => (
    <span
      key={i}
      className={cn(
        r.bold && 'font-semibold',
        r.italic && 'italic',
        (r.underline || r.link) && 'underline underline-offset-2',
        r.link && 'text-tc-text',
      )}
    >
      {r.text}
    </span>
  ))
}

function Line({ line }: { line: PreviewLine }) {
  if (line.kind === 'divider')
    return <span aria-hidden className="my-1.5 block h-px w-full bg-border" />
  return (
    <span
      className={cn(
        'flex items-start gap-2',
        line.kind === 'heading' && 'font-bold text-foreground',
        line.kind === 'heading' && line.level === 1 && 'text-base',
      )}
    >
      {line.kind === 'check' && (
        <span
          aria-hidden
          className={cn(
            'mt-[3px] grid size-3.5 shrink-0 place-items-center rounded-xs border-[1.5px] border-input-strong',
            line.done && 'border-primary bg-primary text-primary-foreground',
          )}
        >
          {line.done && <CheckIcon className="size-2.5" strokeWidth={3} />}
        </span>
      )}
      {line.kind === 'bullet' && <span aria-hidden>•</span>}
      {line.kind === 'number' && <span className="tabular-nums">{line.n}.</span>}
      <span className={cn('min-w-0', line.kind === 'check' && line.done && 'line-through')}>
        <Runs runs={line.text} />
      </span>
    </span>
  )
}

/** The start of a Note's body as it reads: worked out and drawn again only when it changes. */
const Preview = memo(function Preview({ title, body }: { title: string; body: string | null }) {
  // Without a title the first line stands in, so it isn't shown twice.
  const lines: PreviewLine[] = previewLines(body, 9)
  const first = lines[0]
  const shown =
    first !== undefined &&
    title ===
      first.text
        .map((t) => t.text)
        .join('')
        .trim()
  if (lines.length <= (shown ? 1 : 0)) return null
  return (
    <span className="flex flex-col gap-[3px] text-sm leading-[1.5] break-words text-muted-foreground">
      {lines.slice(shown ? 1 : 0, shown ? 9 : 8).map((line, i) => (
        <Line key={i} line={line} />
      ))}
    </span>
  )
})

/**
 * A Note on the Notes page (components.md): its first photo, its title,
 * the start of its body as it reads, and its Labels. A pinned one's pin is
 * at its top right, pressing it unpins; on a computer an unpinned one shows
 * its pin while hovered (NTE-003). The rest of the card opens it.
 */
export function NoteCard({
  title,
  body,
  photo,
  labels = [],
  pinned = false,
  onPin,
  onOpen,
}: {
  title: string
  /** Markdown in blocks (ADR-0046, ADR-0072). */
  body: string | null
  /** Its first photo's address: empty while it is fetched, its place kept. */
  photo?: string
  labels?: string[]
  pinned?: boolean
  onPin?: (on: boolean) => void
  onOpen: () => void
}) {
  return (
    <div
      data-slot="note-card"
      className="group/card relative flex min-w-0 flex-col overflow-hidden rounded-lg bg-card shadow-card"
    >
      {photo !== undefined && (
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          {photo && (
            <StoredPicture src={photo} alt="" className="absolute inset-0 size-full object-cover" />
          )}
        </div>
      )}
      {onPin && (
        <GlassIcons.Provider value={photo !== undefined ? 'icon-sm' : false}>
          <Toggle
            aria-label="Pin"
            pressed={pinned}
            onPressedChange={onPin}
            className={cn(
              'absolute top-2 right-2 z-10',
              // Over a photo, so frosted on a phone too.
              photo !== undefined && '[backdrop-filter:var(--backdrop)]',
              !pinned &&
                'opacity-0 group-hover/card:opacity-100 focus-visible:opacity-100 pointer-coarse:hidden',
            )}
          >
            <PinIcon />
          </Toggle>
        </GlassIcons.Provider>
      )}
      <div className="flex min-w-0 flex-col gap-2 p-3.5 sm:p-4">
        <button
          type="button"
          onClick={onOpen}
          className={cn(
            'text-left font-bold break-words outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:ring-3 focus-visible:after:ring-ring-soft',
            onPin && photo === undefined && 'pr-7',
          )}
        >
          {title}
        </button>
        <Preview title={title} body={body} />
        {labels.length > 0 && (
          <span className="flex flex-wrap gap-1.5">
            {labels.map((l) => (
              <Badge key={l} variant="outline">
                {l}
              </Badge>
            ))}
          </span>
        )}
      </div>
    </div>
  )
}

/** The narrowest a column of NoteCards gets on a computer, and the gap between them. */
const MIN_COLUMN = 200
const GAP = 14

/**
 * NoteCards as a masonry (components.md, like Keep): as many columns as fit
 * at 200px or more (2 on a phone), each card going under the shortest
 * column so far, so cards of different heights fit together with no gaps.
 * In reading order, near enough: left to right, then down.
 */
export function NoteGrid({ children }: { children: React.ReactNode }) {
  const cards = Children.toArray(children).filter(
    isValidElement<Parameters<typeof noteCardSize>[0]>,
  )
  const [columns, setColumns] = useState(2)

  // The grid's width decides how many columns fit.
  const grid = useCallback((el: HTMLDivElement | null) => {
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(([e]) => {
      const width = e!.contentRect.width
      setColumns(Math.max(2, Math.floor((width + GAP) / (MIN_COLUMN + GAP))))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const placed: React.ReactElement[][] = Array.from({ length: columns }, () => [])
  const filled = Array<number>(columns).fill(0)
  for (const c of cards) {
    const shortest = filled.indexOf(Math.min(...filled))
    placed[shortest]!.push(c)
    filled[shortest]! += noteCardSize(c.props)
  }

  return (
    <div ref={grid} className="flex items-start gap-2.5 sm:gap-3.5">
      {placed.map((column, i) => (
        <div key={i} className="flex min-w-0 flex-1 flex-col gap-2.5 sm:gap-3.5">
          {column}
        </div>
      ))}
    </div>
  )
}
