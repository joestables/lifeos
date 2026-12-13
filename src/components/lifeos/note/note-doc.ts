import type { JSONContent } from '@tiptap/core'
import { MarkdownManager } from '@tiptap/markdown'
import { joinBlocks, splitBlocks } from '@/lib/note-body'
import { noteExtensions } from './extensions'

let manager: MarkdownManager | undefined
const markdown = () => (manager ??= new MarkdownManager({ extensions: noteExtensions }))

const EMPTY: JSONContent = { type: 'paragraph' }

/** A Note's body, as the editor holds it: its blocks (ADR-0072). */
export function bodyToDoc(body: string | null): JSONContent {
  return {
    type: 'doc',
    content: splitBlocks(body).map((block) => {
      const content = block ? (markdown().parse(block).content ?? []) : []
      return { type: 'noteBlock', content: content.length ? content : [EMPTY] }
    }),
  }
}

/** The editor's blocks, kept as Markdown. */
export function docToBody(doc: JSONContent): string {
  return joinBlocks(
    (doc.content ?? []).map((block) =>
      markdown()
        .serialize({ type: 'doc', content: block.content ?? [] })
        .trimEnd(),
    ),
  )
}
