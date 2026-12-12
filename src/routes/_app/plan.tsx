import { createFileRoute, redirect } from '@tanstack/react-router'

/**
 * Plan became Calendar on 12 December (CAL-001 2): an old link opens
 * Calendar, Recurring kept, its day and "+" too (Plan's, from before Week).
 */
export const Route = createFileRoute('/_app/plan')({
  // The address as given, every key: this route keeps none of its own.
  beforeLoad: ({ location }) => {
    const s = location.search as Record<string, unknown>
    const day = typeof s.day === 'string' && /^\d{4}-\d\d-\d\d$/.test(s.day) ? s.day : undefined
    const add = s.add === true || s.add === 'true' || s.add === 1 || s.add === '1'
    throw redirect({
      to: '/calendar',
      search: {
        // An Item open over the page stays open over Calendar (ITM-001).
        ...(typeof s.item === 'string' ? { item: s.item } : {}),
        ...(s.tab === 'recurring' ? { tab: 'recurring' as const } : {}),
        ...(day ? { day } : {}),
        ...(add ? { add: true as const } : {}),
      },
      replace: true,
    })
  },
})
