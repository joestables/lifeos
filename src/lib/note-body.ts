/**
 * A Note's body as kept (ADR-0072): Markdown in blocks, each block's
 * Markdown on its own between lines of `<!-- block -->`; a photo is
 * `![](photo:<its id>)`, its file at `<the Note's id>/<its id>.webp` in the
 * photos bucket.
 */

/** The line between two blocks. */
export const BLOCK_MARK = '<!-- block -->'

const MARK_LINE = /\n*^[ \t]*<!-- block -->[ \t]*$\n*/m

/** A body's blocks, each its own Markdown; a new Note's is one empty block. */
export function splitBlocks(body: string | null): string[] {
  return (body ?? '').split(new RegExp(MARK_LINE.source, 'gm')).map((b) => b.trim())
}

/** Blocks back into one body. */
export function joinBlocks(blocks: readonly string[]): string {
  return blocks.map((b) => b.trim()).join(`\n\n${BLOCK_MARK}\n\n`)
}

const PHOTO = /!\[[^\]]*\]\(photo:([0-9a-f-]{36})\)/g

/** The ids of a body's photos, in order. */
export function photoIds(body: string | null): string[] {
  return [...(body ?? '').matchAll(PHOTO)].map((m) => m[1]!)
}

/** Where a photo's file is kept. */
export const photoPath = (noteId: string, photoId: string) => `${noteId}/${photoId}.webp`

/** A photo's `src` in the body. */
export const photoSrc = (photoId: string) => `photo:${photoId}`

/** A photo's id from its `src`, or undefined for any other. */
export const photoIdOf = (src: string | null | undefined) =>
  src?.match(/^photo:([0-9a-f-]{36})$/)?.[1]

/** A link's site, as people say it: its host without "www." (NTE-013). */
export const siteOf = (href: string) => {
  try {
    return new URL(href).hostname.replace(/^www\./, '')
  } catch {
    return href
  }
}
