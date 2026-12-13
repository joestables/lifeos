import { mergeAttributes, Node } from '@tiptap/core'
import { Markdown } from '@tiptap/markdown'
import { TaskItem, TaskList } from '@tiptap/extension-list'
import StarterKit from '@tiptap/starter-kit'
import { photoIdOf, photoSrc } from '@/lib/note-body'

/**
 * A block of a Note (ADR-0072): any mix of text, headings, lists, photos,
 * dividers and links. Kept between `<!-- block -->` lines (note-body.ts);
 * the editor's own Markdown is each block's inside.
 */
export const NoteBlock = Node.create({
  name: 'noteBlock',
  content: 'block+',
  defining: true,
  // Backspace at a block's start doesn't run it into the one before.
  isolating: true,
  parseHTML: () => [{ tag: 'div[data-note-block]' }],
  renderHTML: ({ HTMLAttributes }) => [
    'div',
    mergeAttributes(HTMLAttributes, { 'data-note-block': '' }),
    0,
  ],
  renderMarkdown: (node, helpers) => helpers.renderChildren(node.content ?? [], '\n\n'),
})

/** A Note's body: its blocks, at least one. */
const NoteDocument = Node.create({
  name: 'doc',
  topNode: true,
  content: 'noteBlock+',
  renderMarkdown: (node, h) => (node.content ? h.renderChildren(node.content, '\n\n') : ''),
})

const PHOTO_LINE = /^!\[[^\]\n]*\]\(photo:([0-9a-f-]{36})\)[ \t]*(?:\n+|$)/

/**
 * A photo in a Note (NTE-012): `![](photo:<id>)` on a line of its own,
 * its file kept in Storage under the Note. Its block's width, its own
 * height.
 */
export const NotePhoto = Node.create({
  name: 'notePhoto',
  group: 'block',
  atom: true,
  draggable: false,
  selectable: true,
  addAttributes: () => ({ id: { default: null } }),
  parseHTML: () => [
    {
      tag: 'img[data-note-photo]',
      getAttrs: (el) => ({ id: el.getAttribute('data-note-photo') }),
    },
  ],
  renderHTML: ({ node }) => ['img', { 'data-note-photo': node.attrs.id as string, alt: '' }],
  markdownTokenizer: {
    name: 'notePhoto',
    level: 'block',
    start: (src: string) => src.search(/!\[[^\]\n]*\]\(photo:/),
    tokenize: (src: string) => {
      const m = PHOTO_LINE.exec(src)
      return m ? { type: 'notePhoto', raw: m[0], id: m[1] } : undefined
    },
  },
  parseMarkdown: (token) => ({
    type: 'notePhoto',
    attrs: { id: photoIdOf(photoSrc(String(token.id))) ?? null },
  }),
  renderMarkdown: (node) => `![](${photoSrc(String(node.attrs?.id))})`,
})

const LINK_LINE = /^\[((?:\\.|[^\]\\\n])*)\]\((https?:\/\/[^\s)]+)\)[ \t]*(?:\n+|$)/

const escapeTitle = (t: string) => t.replace(/([\\[\]])/g, '\\$1')

/**
 * A link on a line of its own, drawn as a card of its page's title and
 * site (NTE-013): `[title](url)` alone on its line.
 */
export const LinkCard = Node.create({
  name: 'linkCard',
  group: 'block',
  atom: true,
  selectable: true,
  addAttributes: () => ({ href: { default: '' }, title: { default: '' } }),
  parseHTML: () => [
    {
      tag: 'a[data-link-card]',
      getAttrs: (el) => ({ href: el.getAttribute('href'), title: el.textContent }),
    },
  ],
  renderHTML: ({ node }) => [
    'a',
    { 'data-link-card': '', href: node.attrs.href as string },
    (node.attrs.title as string) || (node.attrs.href as string),
  ],
  markdownTokenizer: {
    name: 'linkCard',
    level: 'block',
    start: (src: string) => src.search(/^\[/m),
    tokenize: (src: string) => {
      const m = LINK_LINE.exec(src)
      return m
        ? { type: 'linkCard', raw: m[0], title: m[1]!.replace(/\\(.)/g, '$1'), href: m[2] }
        : undefined
    },
  },
  parseMarkdown: (token) => ({
    type: 'linkCard',
    attrs: { href: String(token.href), title: String(token.title) },
  }),
  renderMarkdown: (node) => {
    const href = String(node.attrs?.href ?? '')
    return `[${escapeTitle(String(node.attrs?.title || href))}](${href})`
  },
})

/**
 * What a Note's body can hold (NTE-004, ADR-0046, ADR-0072): blocks of
 * paragraphs, two sizes of heading, bulleted, numbered and check lists,
 * photos, dividers and links, in bold, italic or underlined, kept as
 * Markdown.
 */
export const noteExtensions = [
  StarterKit.configure({
    document: false,
    heading: { levels: [1, 2] },
    blockquote: false,
    codeBlock: false,
    code: false,
    strike: false,
    link: { openOnClick: false, autolink: true, defaultProtocol: 'https' },
    dropcursor: false,
  }),
  NoteDocument,
  NoteBlock,
  NotePhoto,
  LinkCard,
  TaskList,
  TaskItem.configure({
    nested: true,
    a11y: { checkboxLabel: (node) => (node.textContent ? `Done: ${node.textContent}` : 'Done') },
  }),
  Markdown,
]
