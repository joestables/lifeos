import { Extension, type Editor } from '@tiptap/core'
import { Plugin, PluginKey, Selection } from '@tiptap/pm/state'
import type { NoteMedia } from './media'

const URL_ONLY = /^https?:\/\/\S+$/

/** The photos among what was pasted or dropped. */
const photosIn = (files: FileList | null | undefined) =>
  [...(files ?? [])].filter((f) => f.type.startsWith('image/'))

/** Puts photos in where the cursor is, each kept first (NTE-012 1). */
export async function insertPhotos(editor: Editor, media: NoteMedia, files: File[], at?: number) {
  for (const file of files) {
    const id = await media.addPhoto(file)
    if (!id || editor.isDestroyed) continue
    const node = { type: 'notePhoto', attrs: { id } }
    if (at === undefined) editor.chain().focus().insertContent(node).run()
    else editor.chain().insertContentAt(at, node).run()
  }
}

/** Finds what to put a link's title on, once it comes: the first of its kind still waiting. */
function settleTitle(editor: Editor, href: string, title: string) {
  const { state } = editor
  let done = false
  state.doc.descendants((node, pos) => {
    if (done) return false
    if (node.type.name === 'linkCard' && node.attrs.href === href && !node.attrs.title) {
      editor.view.dispatch(
        state.tr.setNodeMarkup(pos, undefined, { href, title }).setMeta('addToHistory', false),
      )
      done = true
    } else if (
      node.isText &&
      node.text === href &&
      node.marks.some((m) => m.type.name === 'link' && m.attrs.href === href)
    ) {
      const link = node.marks.find((m) => m.type.name === 'link')!
      editor.view.dispatch(
        state.tr
          .replaceWith(pos, pos + node.nodeSize, state.schema.text(title, [link]))
          .setMeta('addToHistory', false),
      )
      done = true
    }
    return !done
  })
}

/**
 * Pasting and dropping into a Note (NTE-012, NTE-013): a photo is kept and
 * put in; a web address on an empty line becomes a card, in a sentence
 * linked words, each showing its page's title once found; an address
 * pasted over words links them. Backspace in an empty block, not the
 * only one, takes the block out.
 */
export const NoteInput = Extension.create<{ media: () => NoteMedia }>({
  name: 'noteInput',
  priority: 1100,
  addOptions: () => ({ media: () => ({}) as NoteMedia }),

  addKeyboardShortcuts() {
    return {
      Backspace: ({ editor }) => {
        const { selection, doc } = editor.state
        if (!selection.empty || doc.childCount < 2) return false
        const $from = selection.$from
        const block = $from.node(1)
        if (block.childCount !== 1 || block.textContent !== '' || !block.firstChild?.isTextblock)
          return false
        if (block.firstChild.type.name !== 'paragraph') return false
        const start = $from.before(1)
        const tr = editor.state.tr.delete(start, start + block.nodeSize)
        tr.setSelection(Selection.near(tr.doc.resolve(Math.max(1, start - 1)), -1))
        editor.view.dispatch(tr.scrollIntoView())
        return true
      },
    }
  },

  addProseMirrorPlugins() {
    const editor = this.editor
    const media = this.options.media
    return [
      new Plugin({
        key: new PluginKey('noteInput'),
        props: {
          handlePaste: (view, event) => {
            const photos = photosIn(event.clipboardData?.files)
            if (photos.length) {
              void insertPhotos(editor, media(), photos)
              return true
            }
            const text = event.clipboardData?.getData('text/plain').trim() ?? ''
            if (!URL_ONLY.test(text)) return false
            const { selection, schema } = view.state
            const link = schema.marks.link!.create({ href: text })
            if (!selection.empty) {
              view.dispatch(view.state.tr.addMark(selection.from, selection.to, link))
              return true
            }
            const parent = selection.$from.parent
            if (parent.type.name === 'paragraph' && parent.content.size === 0) {
              const at = selection.$from.before()
              view.dispatch(
                view.state.tr.replaceWith(
                  at,
                  at + parent.nodeSize,
                  schema.nodes.linkCard!.create({ href: text, title: '' }),
                ),
              )
            } else {
              view.dispatch(view.state.tr.replaceSelectionWith(schema.text(text, [link]), false))
            }
            void media()
              .linkTitle(text)
              .then((title) => {
                if (title && !editor.isDestroyed) settleTitle(editor, text, title)
              })
            return true
          },
          handleDrop: (view, event) => {
            const photos = photosIn(event.dataTransfer?.files)
            if (!photos.length) return false
            event.preventDefault()
            const at = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos
            void insertPhotos(editor, media(), photos, at)
            return true
          },
          handleClickOn: (_view, _pos, _node, _nodePos, event) => {
            // On a phone, a link opens its page (NTE-013 3).
            const a = (event.target as HTMLElement).closest('a[href]')
            if (!a || !window.matchMedia('(pointer: coarse)').matches) return false
            window.open(a.getAttribute('href')!, '_blank', 'noopener')
            return true
          },
        },
      }),
    ]
  },
})
