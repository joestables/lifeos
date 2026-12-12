/** Calls a core database function as the service role. */
export type Rpc = (fn: string, args: Record<string, unknown>) => Promise<unknown>

/** Signs photos' paths in storage: a link for each that is there, else null. */
export type Sign = (paths: string[]) => Promise<Record<string, string | null>>

/** A day for the widget, as src/lib/today-widget.ts makes it. */
export interface PlanDay {
  day: string
  /** For phones before 0.2. */
  cards: unknown[]
  /** Home's sections (WID-002 2). */
  sections: { rows?: { photo?: string | null }[] }[]
}

export interface Plan {
  days: PlanDay[]
  /** A link to each row's photo, its small copy if it has one, by its path. */
  photos: Record<string, string>
  /** The Wardrobe's place, for the weather (ADR-0068). */
  place: { latitude: number; longitude: number } | null
}

/** A photo's small copy (src/data/photos.ts smallPath). */
const smallPath = (path: string) => path.replace(/\.webp$/, '.small.webp')

/**
 * Today's and tomorrow's Home for the device's person (WID-002, ADR-0064),
 * with links to its photos, or null when it hasn't said which device it
 * is; a wrong secret is refused by the database.
 */
export async function plan(
  rpc: Rpc,
  { device, secret }: { device?: unknown; secret?: unknown },
  sign: Sign = async () => ({}),
): Promise<Plan | null> {
  if (typeof device !== 'string' || typeof secret !== 'string') return null
  const rows = (await rpc('device_plan', { p_device: device, p_secret: secret })) as {
    day: string
    cards: unknown[] | null
    sections?: PlanDay['sections'] | null
    place?: Plan['place']
  }[]
  const days = rows.map((r) => ({ day: r.day, cards: r.cards ?? [], sections: r.sections ?? [] }))
  const paths = [
    ...new Set(
      days.flatMap((d) =>
        d.sections.flatMap((s) => (s.rows ?? []).flatMap((r) => (r.photo ? [r.photo] : []))),
      ),
    ),
  ].sort()
  const photos: Record<string, string> = {}
  if (paths.length > 0) {
    // The small copy first; a photo kept before small copies were made, whole.
    const small = await sign(paths.map(smallPath))
    const missing = paths.filter((p) => !small[smallPath(p)])
    const whole = missing.length > 0 ? await sign(missing) : {}
    for (const p of paths) {
      const url = small[smallPath(p)] ?? whole[p]
      if (url) photos[p] = url
    }
  }
  return { days, photos, place: rows[0]?.place ?? null }
}
