import type { Editor } from '@tiptap/core'
import { useEditorState } from '@tiptap/react'
import {
  BoldIcon,
  Heading1Icon,
  Heading2Icon,
  HeadingIcon,
  ImageIcon,
  ItalicIcon,
  LinkIcon,
  ListChecksIcon,
  ListIcon,
  ListOrderedIcon,
  MinusIcon,
  UnderlineIcon,
} from 'lucide-react'
import { useRef, type ReactNode } from 'react'
import { Toggle } from '@/components/ui/toggle'
import { cn } from '@/lib/utils'
import { useNoteMedia } from './media'
import { insertPhotos } from './note-input'

/** One of the bar's toggles: pressed, the Type's tint behind its icon, never a filled icon. */
function Tool({
  label,
  pressed = false,
  onPress,
  children,
}: {
  label: string
  pressed?: boolean
  onPress: () => void
  children: ReactNode
}) {
  return (
    <Toggle
      aria-label={label}
      pressed={pressed}
      // Pressing a tool keeps the cursor where it is, and a phone's keyboard up.
      onMouseDown={(e) => e.preventDefault()}
      onPressedChange={onPress}
      className="data-pressed:bg-selected data-pressed:[&_svg]:fill-none data-pressed:[&_svg]:animate-none"
    >
      {children}
    </Toggle>
  )
}

const Rule = () => <span aria-hidden className="mx-0.5 h-5 w-px shrink-0 bg-border" />

/** What the bar shows pressed, for where the cursor is. */
function useActive(editor: Editor) {
  return useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive('bold'),
      italic: e.isActive('italic'),
      underline: e.isActive('underline'),
      link: e.isActive('link'),
      h1: e.isActive('heading', { level: 1 }),
      h2: e.isActive('heading', { level: 2 }),
      bullets: e.isActive('bulletList'),
      numbers: e.isActive('orderedList'),
      checks: e.isActive('taskList'),
    }),
  })
}

/** None → Heading → Small heading → none (NTE-004 1). */
function nextHeading(editor: Editor, active: { h1: boolean; h2: boolean }) {
  const chain = editor.chain().focus()
  if (active.h1) chain.setHeading({ level: 2 }).run()
  else if (active.h2) chain.setParagraph().run()
  else chain.setHeading({ level: 1 }).run()
}

/**
 * The format bar (components.md), while a Note is written (NTE-004): a
 * popup's surface as a pill of 32px Toggles. Bold, italic, underline;
 * heading (none → Heading → Small heading); bulleted, numbered and check
 * lists; photo; divider. `selection`, the small bar over selected text on
 * a computer: bold, italic, underline, link and heading.
 */
export function FormatBar({
  editor,
  selection = false,
  onLink,
  className,
}: {
  editor: Editor
  selection?: boolean
  /** The selection bar's Link: asks for the address. */
  onLink?: () => void
  className?: string
}) {
  const active = useActive(editor)
  const media = useNoteMedia()
  const file = useRef<HTMLInputElement>(null)
  const run = (fn: (c: ReturnType<Editor['chain']>) => ReturnType<Editor['chain']>) => () =>
    void fn(editor.chain().focus()).run()
  const Heading = active.h1 ? Heading1Icon : active.h2 ? Heading2Icon : HeadingIcon

  return (
    <div
      role="toolbar"
      aria-label={selection ? 'Format selection' : 'Format'}
      className={cn(
        'flex w-max max-w-full items-center gap-0.5 overflow-x-auto rounded-full bg-popover p-1 text-popover-foreground shadow-pop [backdrop-filter:var(--backdrop)] [scrollbar-width:none]',
        className,
      )}
    >
      <Tool label="Bold" pressed={active.bold} onPress={run((c) => c.toggleBold())}>
        <BoldIcon />
      </Tool>
      <Tool label="Italic" pressed={active.italic} onPress={run((c) => c.toggleItalic())}>
        <ItalicIcon />
      </Tool>
      <Tool label="Underline" pressed={active.underline} onPress={run((c) => c.toggleUnderline())}>
        <UnderlineIcon />
      </Tool>
      <Rule />
      {selection && (
        <Tool label="Link" pressed={active.link} onPress={() => onLink?.()}>
          <LinkIcon />
        </Tool>
      )}
      <Tool
        label={active.h1 ? 'Small heading' : active.h2 ? 'No heading' : 'Heading'}
        pressed={active.h1 || active.h2}
        onPress={() => nextHeading(editor, active)}
      >
        <Heading />
      </Tool>
      {!selection && (
        <>
          <Tool
            label="Bulleted list"
            pressed={active.bullets}
            onPress={run((c) => c.toggleBulletList())}
          >
            <ListIcon />
          </Tool>
          <Tool
            label="Numbered list"
            pressed={active.numbers}
            onPress={run((c) => c.toggleOrderedList())}
          >
            <ListOrderedIcon />
          </Tool>
          <Tool label="Checklist" pressed={active.checks} onPress={run((c) => c.toggleTaskList())}>
            <ListChecksIcon />
          </Tool>
          <Rule />
          <Tool label="Photo" onPress={() => file.current?.click()}>
            <ImageIcon />
          </Tool>
          <Tool label="Divider" onPress={run((c) => c.setHorizontalRule())}>
            <MinusIcon />
          </Tool>
          <input
            ref={file}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => {
              const files = [...(e.target.files ?? [])]
              e.target.value = ''
              void insertPhotos(editor, media, files)
            }}
          />
        </>
      )}
    </div>
  )
}
