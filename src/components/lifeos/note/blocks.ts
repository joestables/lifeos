import type { Editor } from '@tiptap/core'
import { TextSelection } from '@tiptap/pm/state'

/** Where the block at an index starts. */
function startOf(doc: Editor['state']['doc'], index: number): number {
  let pos = 0
  for (let i = 0; i < index; i++) pos += doc.child(i).nodeSize
  return pos
}

/** Which block a position is in. */
export function blockIndexAt(editor: Editor, pos: number): number {
  return editor.state.doc.resolve(Math.min(pos + 1, editor.state.doc.content.size)).index(0)
}

/**
 * Moves the block at `from` to end up at index `to` (NTE-011 3), the
 * cursor at its start; one change to undo.
 */
export function moveBlock(editor: Editor, from: number, to: number): void {
  const { state } = editor
  const count = state.doc.childCount
  if (from === to || to < 0 || to >= count) return
  const node = state.doc.child(from)
  const at = startOf(state.doc, from)
  const tr = state.tr.delete(at, at + node.nodeSize)
  const into = startOf(tr.doc, to)
  tr.insert(into, node)
  tr.setSelection(TextSelection.near(tr.doc.resolve(into + 1)))
  editor.view.dispatch(tr.scrollIntoView())
  editor.view.focus()
}

/**
 * Takes a block out (NTE-011 4): the last one left is emptied instead, as
 * a Note is at least one block. Whether it held anything.
 */
export function deleteBlock(editor: Editor, index: number): boolean {
  const { state } = editor
  const node = state.doc.child(index)
  const had = node.textContent.trim() !== '' || node.childCount > 1 || node.firstChild?.isAtom
  const at = startOf(state.doc, index)
  const tr =
    state.doc.childCount === 1
      ? state.tr.replaceWith(
          at,
          at + node.nodeSize,
          state.schema.nodes.noteBlock!.create(null, state.schema.nodes.paragraph!.create()),
        )
      : state.tr.delete(at, at + node.nodeSize)
  const near = Math.min(at, tr.doc.content.size - 1)
  tr.setSelection(TextSelection.near(tr.doc.resolve(Math.max(1, near)), -1))
  editor.view.dispatch(tr)
  return Boolean(had)
}

/** Adds an empty block under the last, ready to type in (NTE-011 1). */
export function addBlock(editor: Editor): void {
  const { state } = editor
  const end = state.doc.content.size
  const tr = state.tr.insert(
    end,
    state.schema.nodes.noteBlock!.create(null, state.schema.nodes.paragraph!.create()),
  )
  tr.setSelection(TextSelection.near(tr.doc.resolve(end + 2)))
  editor.view.dispatch(tr.scrollIntoView())
  editor.view.focus()
}
