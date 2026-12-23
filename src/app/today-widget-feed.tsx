import { todayIn } from '@lifeos/recurrence'
import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import { queue, useGym, useItems, usePhotoUrls, useSettings, useWardrobe, type Item } from '@/data'
import { workoutLine } from '@/lib/gym'
import { widgetDays, type WidgetFacts } from '@/lib/today-widget'
import { whenIdle } from '@/lib/when-idle'
import { useAlertTimes } from './alert-times'
import { clothesTitle } from './day-actions'
import { useMealPlan } from './meal-actions'

/**
 * In the Android app, hands the Today widget today's and tomorrow's Home
 * (WID-002, ADR-0064): each day's sections and rows, the links to their
 * photos and the Wardrobe's place for the weather, whenever they change
 * on the phone, so it shows a change within seconds, offline too.
 * Mounted once in the app; renders nothing. It reads the Gym, the Wardrobe
 * and the Meal plan, so it starts once the page the app opened on is drawn,
 * and what I change shows on the page before the widget's is worked out.
 */
export function TodayWidgetFeed() {
  const [started, setStarted] = useState(false)
  useEffect(() => whenIdle(() => setStarted(true), 3000), [])
  return started ? <Feed /> : null
}

function Feed() {
  const settings = useSettings(queue)
  const { items: itemsNow, isLoading } = useItems(queue)
  const items = useDeferredValue(itemsNow)
  const today = todayIn(settings.timezone)
  const alertsOf = useAlertTimes()
  const wardrobe = useWardrobe(queue)
  const plan = useMealPlan()
  const gym = useGym(queue)

  const facts = useMemo<WidgetFacts>(
    () => ({
      clothesOf: (day) => {
        const entries = wardrobe.days.get(day)
        if (!entries?.length) return undefined
        return {
          title: clothesTitle(entries),
          garments: entries
            .flatMap((e) => e.garments)
            .map((g) => ({
              id: g.item.id,
              category: g.category?.name ?? '',
              colour: { name: g.colour?.name ?? '', hex: g.colour?.hex ?? '' },
              brand: g.brand?.name ?? '',
              ...(g.photo && { photo: g.photo.path }),
            })),
        }
      },
      mealOf: (item: Item) => {
        const meal = plan.byId.get(item.id)
        if (!meal) return undefined
        const fields = plan.variationOf(meal)?.fields
        return {
          title: plan.name(meal),
          minutes: (fields?.prep_min ?? 0) + (fields?.cook_min ?? 0),
          ...(meal.picture && { photo: meal.picture }),
        }
      },
      workoutOf: (item: Item) => {
        const w = gym.workouts.find((x) => x.item.id === item.id)
        const template = gym.templates.find((t) => t.item.id === w?.templateId)
        return workoutLine(w, template)
      },
    }),
    [wardrobe.days, plan, gym.workouts, gym.templates],
  )

  const days = useMemo(
    () =>
      isLoading ? null : widgetDays(items, today, settings.timezone, alertsOf, new Date(), facts),
    [isLoading, items, today, settings.timezone, alertsOf, facts],
  )
  const paths = useMemo(
    () =>
      (days ?? []).flatMap((d) =>
        d.sections.flatMap((s) => s.rows.flatMap((r) => (r.photo ? [r.photo] : []))),
      ),
    [days],
  )
  // Signed links, small copy first; a copy only on this phone (blob:) can't reach the widget.
  const links = usePhotoUrls(paths, 'small')
  const photos = Object.fromEntries([...links].filter(([, url]) => url.startsWith('https:')))
  const place = wardrobe.place
    ? { latitude: wardrobe.place.latitude, longitude: wardrobe.place.longitude }
    : null

  const sent = days && JSON.stringify({ days, photos, place })
  useEffect(() => {
    if (!sent) return
    void import('@/native/lifeos').then(({ LifeosNative }) =>
      LifeosNative.setPlan(JSON.parse(sent)).catch(() => undefined),
    )
  }, [sent])
  return null
}
