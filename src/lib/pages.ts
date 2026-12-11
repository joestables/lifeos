/** The page numbers to show, from 0, with null for a gap. */
export function numbersShown(page: number, pages: number): (number | null)[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i)
  const near = [0, page - 1, page, page + 1, pages - 1].filter((n) => n >= 0 && n < pages)
  const out: (number | null)[] = []
  for (const n of [...new Set(near)].sort((a, b) => a - b)) {
    const last = out[out.length - 1]
    if (typeof last === 'number' && n - last > 1) out.push(null)
    out.push(n)
  }
  return out
}
