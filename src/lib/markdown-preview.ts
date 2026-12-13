/** One line of a Note's start, as its card shows it (ADR-0046, ADR-0072). */
export type PreviewLine =
  | { kind: 'check'; done: boolean; text: Inline[] }
  | { kind: 'bullet'; text: Inline[] }
  | { kind: 'number'; n: string; text: Inline[] }
  | { kind: 'heading'; level: 1 | 2; text: Inline[] }
  | { kind: 'divider'; text: Inline[] }
  | { kind: 'text'; text: Inline[] }

/** A run of text, bold, italic, underlined or a link's words. */
export interface Inline {
  text: string
  bold?: boolean
  italic?: boolean
  underline?: boolean
  link?: boolean
}

type Marks = Omit<Inline, 'text'>

/** Bold, italic, underline and links (a link shown by its words, ADR-0072). */
const RUN =
  /\[([^\]]*)\]\([^)]*\)|(\*\*\*|___)(.+?)\2|(\*\*|__)(.+?)\4|\+\+(.+?)\+\+|(\*|_)(.+?)\7/g

function read(text: string, marks: Marks, out: Inline[]) {
  let at = 0
  const plain = (s: string) => {
    if (s) out.push({ text: s.replace(/\\([\\*_[\]()#+\-.!`])/g, '$1'), ...marks })
  }
  for (const m of text.matchAll(RUN)) {
    plain(text.slice(at, m.index))
    if (m[1] !== undefined) read(m[1], { ...marks, link: true }, out)
    else if (m[3] !== undefined) read(m[3], { ...marks, bold: true, italic: true }, out)
    else if (m[5] !== undefined) read(m[5], { ...marks, bold: true }, out)
    else if (m[6] !== undefined) read(m[6], { ...marks, underline: true }, out)
    else read(m[8]!, { ...marks, italic: true }, out)
    at = m.index + m[0].length
  }
  plain(text.slice(at))
}

/** Reads a line's bold, italic, underline and links. */
export function readInline(line: string): Inline[] {
  const out: Inline[] = []
  read(line, {}, out)
  return out
}

/** Lines a card leaves out: blocks' edges and photos (the first photo shows above). */
const UNSHOWN = /^(<!--.*-->|!\[[^\]]*\]\([^)]*\))$/

/** The first lines of a Markdown body, blank lines, photos and blocks' edges left out. */
export function previewLines(markdown: string | null, max = 8): PreviewLine[] {
  const lines: PreviewLine[] = []
  for (const raw of (markdown ?? '').split('\n')) {
    if (lines.length >= max) break
    const line = raw.trim()
    if (!line || UNSHOWN.test(line)) continue
    let m: RegExpMatchArray | null
    if ((m = line.match(/^[-*+] \[( |x|X)\] ?(.*)$/)))
      lines.push({ kind: 'check', done: m[1] !== ' ', text: readInline(m[2]!) })
    else if (/^(-{3,}|\*{3,}|_{3,})$/.test(line)) lines.push({ kind: 'divider', text: [] })
    else if ((m = line.match(/^[-*+] (.*)$/)))
      lines.push({ kind: 'bullet', text: readInline(m[1]!) })
    else if ((m = line.match(/^(\d+)[.)] (.*)$/)))
      lines.push({ kind: 'number', n: m[1]!, text: readInline(m[2]!) })
    else if ((m = line.match(/^(#{1,6}) (.*)$/)))
      lines.push({
        kind: 'heading',
        level: m[1]!.length === 1 ? 1 : 2,
        text: readInline(m[2]!),
      })
    else lines.push({ kind: 'text', text: readInline(line) })
  }
  return lines
}

/** A line as plain words: what stands in for a missing title (NTE-001). */
export const plainLine = (line: string) => {
  const [first] = previewLines(line, 1)
  return first ? first.text.map((t) => t.text).join('') : ''
}
