import {
  NodeViewContent,
  NodeViewWrapper,
  useEditorState,
  type ReactNodeViewProps,
} from '@tiptap/react'
import { ArrowDownIcon, ArrowUpIcon, GripVerticalIcon, Trash2Icon } from 'lucide-react'
import { useRef, useState } from 'react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import { toast } from '@/components/ui/sonner'
import { cn } from '@/lib/utils'
import { blockIndexAt, deleteBlock, moveBlock } from './blocks'

/** How far the grip is pulled before it drags rather than presses. */
const DRAG = 6

/**
 * Where a dragged block would go: the index it is put before, from the
 * blocks' places on the screen.
 */
function dropIndex(blocks: Element[], y: number): number {
  const i = blocks.findIndex((b) => {
    const r = b.getBoundingClientRect()
    return y < r.top + r.height / 2
  })
  return i === -1 ? blocks.length : i
}

/**
 * A block of a Note as it is written (components.md, NoteEditor): a soft
 * well, and its BlockGrip at its left: hovered on a computer, while being
 * written on a phone. Dragging the grip moves the block (by pointer, so a
 * finger drags it too); pressing it opens Move up, Move down and Delete
 * block (NTE-011).
 */
export function BlockView({ editor, getPos }: ReactNodeViewProps) {
  const grip = useRef<HTMLButtonElement>(null)
  const [menu, setMenu] = useState(false)
  const drag = useRef<{ y: number; on: boolean; from: number; to: number } | null>(null)
  const dragged = useRef(false)

  const index = () => {
    const pos = getPos()
    return pos === undefined ? -1 : blockIndexAt(editor, pos)
  }
  const blocks = () => [...editor.view.dom.children].filter((c) => c.querySelector('[data-block]'))
  const mark = (to: number | null) => {
    const all = blocks()
    all.forEach((b, i) => {
      if (to === i) b.setAttribute('data-drop', 'before')
      else if (to === all.length && i === all.length - 1) b.setAttribute('data-drop', 'after')
      else b.removeAttribute('data-drop')
    })
  }

  const count = editor.state.doc.childCount
  const at = index()
  // The block being written: on a phone, its grip shows.
  const writing = useEditorState({
    editor,
    selector: ({ editor: e }) => (e.isFocused ? blockIndexAt(e, e.state.selection.from) : -1),
  })

  return (
    <NodeViewWrapper className="group/block relative">
      <DropdownMenu open={menu} onOpenChange={setMenu}>
        <button
          ref={grip}
          type="button"
          contentEditable={false}
          aria-label="Block"
          data-slot="block-grip"
          className={cn(
            'absolute top-2.5 -left-7 z-10 grid h-7 w-6 cursor-grab touch-none place-items-center rounded-sm text-muted-foreground opacity-0 transition-opacity outline-none select-none hover:bg-accent focus-visible:opacity-100 focus-visible:ring-3 focus-visible:ring-ring-soft active:cursor-grabbing pointer-fine:group-hover/block:opacity-100',
            // On a phone, at the well's top right, over its edge.
            'pointer-coarse:-top-3 pointer-coarse:right-3 pointer-coarse:left-auto pointer-coarse:h-6 pointer-coarse:w-8 pointer-coarse:rounded-full pointer-coarse:bg-popover pointer-coarse:shadow-card',
            writing === at && 'pointer-coarse:opacity-100',
            menu && 'opacity-100',
          )}
          onPointerDown={(e) => {
            if (e.button !== 0) return
            e.currentTarget.setPointerCapture(e.pointerId)
            dragged.current = false
            drag.current = { y: e.clientY, on: false, from: index(), to: index() }
          }}
          onPointerMove={(e) => {
            const d = drag.current
            if (!d) return
            if (!d.on && Math.abs(e.clientY - d.y) < DRAG) return
            d.on = true
            dragged.current = true
            d.to = dropIndex(blocks(), e.clientY)
            mark(d.to)
          }}
          onPointerUp={() => {
            const d = drag.current
            drag.current = null
            mark(null)
            if (!d?.on) return
            const to = d.to > d.from ? d.to - 1 : d.to
            moveBlock(editor, d.from, to)
          }}
          onPointerCancel={() => {
            drag.current = null
            mark(null)
          }}
          onClick={() => {
            if (dragged.current) return void (dragged.current = false)
            setMenu(true)
          }}
        >
          <GripVerticalIcon className="size-4" />
        </button>
        <DropdownMenuContent anchor={grip} align="start">
          <DropdownMenuItem disabled={at <= 0} onClick={() => moveBlock(editor, at, at - 1)}>
            <ArrowUpIcon /> Move up
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={at < 0 || at >= count - 1}
            onClick={() => moveBlock(editor, at, at + 1)}
          >
            <ArrowDownIcon /> Move down
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onClick={() => {
              if (deleteBlock(editor, at))
                toast('Block deleted', {
                  action: { label: 'Undo', onClick: () => editor.commands.undo() },
                })
            }}
          >
            <Trash2Icon /> Delete block
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <NodeViewContent data-block="" className="note-block" />
    </NodeViewWrapper>
  )
}
