import { isTextSelection } from '@tiptap/core'
import { Placeholder } from '@tiptap/extensions'
import {
  EditorContent,
  ReactNodeViewRenderer,
  useEditor,
  useEditorState,
  type Editor,
} from '@tiptap/react'
import { BubbleMenu } from '@tiptap/react/menus'
import { ExternalLinkIcon, PencilIcon, PlusIcon, UnlinkIcon } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { addBlock } from './blocks'
import { BlockView } from './BlockView'
import { LinkCard, NoteBlock, noteExtensions, NotePhoto } from './extensions'
import { FormatBar } from './FormatBar'
import { LinkCardView } from './LinkCardView'
import { NoteMediaContext, type NoteMedia } from './media'
import { bodyToDoc, docToBody } from './note-doc'
import { NoteInput } from './note-input'
import { PhotoView } from './PhotoView'
import './note-editor.css'

/** How far the keyboard covers the page, so the format bar sits above it. */
function useKeyboardInset(): number {
  const [inset, setInset] = useState(0)
  useEffect(() => {
    const vv = window.visualViewport
    if (!vv) return
    const measure = () => setInset(Math.max(0, window.innerHeight - vv.height - vv.offsetTop))
    vv.addEventListener('resize', measure)
    vv.addEventListener('scroll', measure)
    measure()
    return () => {
      vv.removeEventListener('resize', measure)
      vv.removeEventListener('scroll', measure)
    }
  }, [])
  return inset
}

/** The small bar over selected text, or over a link, on a computer (NTE-004 2, NTE-013 3). */
function SelectionBar({ editor }: { editor: Editor }) {
  const [asking, setAsking] = useState(false)
  const [href, setHref] = useState('')
  const link = useEditorState({
    editor,
    selector: ({ editor: e }) =>
      e.isActive('link') ? String(e.getAttributes('link').href ?? '') : null,
  })
  const ask = () => {
    setHref(link ?? '')
    setAsking(true)
  }
  const done = () => {
    setAsking(false)
    const to = href.trim()
    const chain = editor.chain().focus().extendMarkRange('link')
    if (!to) chain.unsetLink().run()
    else chain.setLink({ href: /^[a-z]+:/i.test(to) ? to : `https://${to}` }).run()
  }

  return (
    <BubbleMenu
      editor={editor}
      options={{ placement: 'top', offset: 8 }}
      shouldShow={({ editor: e, state, from, to }) => {
        if (!e.isEditable || !window.matchMedia('(pointer: fine)').matches) return false
        if (asking) return true
        if (e.isActive('link')) return true
        return from !== to && isTextSelection(state.selection)
      }}
    >
      {asking ? (
        <div className="flex w-72 items-center gap-1 rounded-full bg-popover p-1 shadow-pop [backdrop-filter:var(--backdrop)]">
          <Input
            size="sm"
            autoFocus
            aria-label="Link"
            placeholder="Paste a link"
            value={href}
            onChange={(e) => setHref(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                done()
              } else if (e.key === 'Escape') {
                setAsking(false)
                editor.commands.focus()
              }
            }}
            className="rounded-full"
          />
          <Button size="sm" onClick={done}>
            Done
          </Button>
        </div>
      ) : link !== null && editor.state.selection.empty ? (
        <div
          role="toolbar"
          aria-label="Link"
          className="flex items-center gap-0.5 rounded-full bg-popover p-1 shadow-pop [backdrop-filter:var(--backdrop)]"
        >
          <Button
            variant="ghost"
            size="sm"
            render={<a href={link} target="_blank" rel="noreferrer" />}
            nativeButton={false}
          >
            <ExternalLinkIcon /> Open
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label="Change link" onClick={ask}>
            <PencilIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Remove link"
            onClick={() => editor.chain().focus().extendMarkRange('link').unsetLink().run()}
          >
            <UnlinkIcon />
          </Button>
        </div>
      ) : (
        <FormatBar editor={editor} selection onLink={ask} />
      )}
    </BubbleMenu>
  )
}

/**
 * A Note being written (components.md): its title, then its blocks, then
 * Add a block and its Labels; the format bar while writing, above the
 * keyboard on a phone and at the popup's foot on a computer (NTE-004,
 * NTE-011). Kept as blocks of Markdown (ADR-0072); changes are reported
 * as they happen, and the caller keeps them.
 */
export default function NoteEditor({
  title,
  body,
  onTitleChange,
  onBodyChange,
  media,
  autoFocusTitle = false,
  footer,
}: {
  title: string
  body: string
  onTitleChange: (title: string) => void
  onBodyChange: (markdown: string) => void
  media: NoteMedia
  autoFocusTitle?: boolean
  /** Its Labels and the LabelPicker. */
  footer?: ReactNode
}) {
  const onBody = useRef(onBodyChange)
  useEffect(() => {
    onBody.current = onBodyChange
  }, [onBodyChange])
  const [content] = useState(() => bodyToDoc(body))
  const extensions = useMemo(
    () => [
      ...noteExtensions.map((e) =>
        e === NoteBlock
          ? NoteBlock.extend({ addNodeView: () => ReactNodeViewRenderer(BlockView) })
          : e === NotePhoto
            ? NotePhoto.extend({ addNodeView: () => ReactNodeViewRenderer(PhotoView) })
            : e === LinkCard
              ? LinkCard.extend({ addNodeView: () => ReactNodeViewRenderer(LinkCardView) })
              : e,
      ),
      NoteInput.configure({ media: () => media }),
      // "Note" in an empty Note's one block.
      Placeholder.configure({
        placeholder: ({ editor: e }) => (e.isEmpty ? 'Note' : ''),
        includeChildren: true,
      }),
    ],
    // A Note's media are the same while it is open.
    [media],
  )
  const editor = useEditor({
    extensions,
    content,
    editorProps: {
      attributes: {
        class: 'note-doc',
        'aria-label': 'Note',
        role: 'textbox',
        'aria-multiline': 'true',
      },
    },
    onUpdate: ({ editor }) => onBody.current(docToBody(editor.getJSON())),
  })
  const writing = useEditorState({ editor, selector: ({ editor: e }) => e?.isFocused ?? false })
  const inset = useKeyboardInset()

  return (
    <NoteMediaContext.Provider value={media}>
      <div className="flex flex-col gap-3.5">
        <input
          aria-label="Title"
          placeholder="Title"
          autoComplete="off"
          // A new Note starts with its title ready to type (patterns.md#notes).
          autoFocus={autoFocusTitle}
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && editor) {
              e.preventDefault()
              // At once, not on the next frame as commands.focus() does: what is
              // typed straight after Enter must land in the body.
              editor.view.focus()
              editor.commands.setTextSelection(2)
            }
          }}
          className="w-full bg-transparent text-[22px] md:pl-7 leading-[1.2] font-[750] tracking-[-0.025em] outline-none placeholder:text-muted-foreground"
        />
        <EditorContent editor={editor} className="md:pl-7" />
        <Button
          variant="outline"
          size="sm"
          className="self-start md:ml-7"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => editor && addBlock(editor)}
        >
          <PlusIcon /> Add a block
        </Button>
        {footer}
        {editor && (
          <>
            <SelectionBar editor={editor} />
            {/* On a computer, at the popup's foot. */}
            <div className="sticky bottom-0 z-10 -mb-2 flex pt-1 pb-2 max-md:hidden">
              <FormatBar editor={editor} />
            </div>
            {/* On a phone, above the keyboard while writing. */}
            <div
              className={cn(
                'fixed inset-x-0 z-50 flex justify-center px-3 pb-2 md:hidden',
                !writing && 'hidden',
              )}
              style={{ bottom: `calc(${inset}px + env(safe-area-inset-bottom, 0px))` }}
            >
              <FormatBar editor={editor} />
            </div>
            {/* Room to scroll the Note's foot out from under it. */}
            <div aria-hidden className={cn('h-16 shrink-0 md:hidden', !writing && 'hidden')} />
          </>
        )}
      </div>
    </NoteMediaContext.Provider>
  )
}
