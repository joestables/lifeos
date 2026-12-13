import { previewLines } from './markdown-preview'

/**
 * About how tall a NoteCard is, in lines, from what it shows: its photo,
 * padding and title, each body line (a long one wraps, a divider is less
 * than one), and its Labels. Worked out from the Note rather than
 * measured, so the cards are placed once and never jump.
 */
export function noteCardSize({
  title,
  body,
  photo,
  labels = [],
}: {
  title: string
  body: string | null
  photo?: string
  labels?: string[]
}): number {
  const lines = previewLines(body, 9)
  const text = (i: number) =>
    lines[i]!.text.map((t) => t.text)
      .join('')
      .trim()
  const shown = lines.length > 0 && title === text(0)
  let rows = 0
  for (let i = shown ? 1 : 0; i < Math.min(lines.length, shown ? 9 : 8); i++)
    rows += lines[i]!.kind === 'divider' ? 0.5 : Math.max(1, Math.ceil(text(i).length / 28))
  return (
    (photo !== undefined ? 7 : 0) +
    2 +
    Math.ceil(title.length / 22) +
    Math.min(rows, 12) +
    (labels.length > 0 ? 1.5 : 0)
  )
}
