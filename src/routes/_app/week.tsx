import { createFileRoute, redirect } from '@tanstack/react-router'

/**
 * Week became Calendar on 12 December (CAL-001 2): an old link (the Today
 * widget's "+", a notification) opens Calendar on its day, Add open if asked.
 */
export const Route = createFileRoute('/_app/week')({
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
        ...(day ? { day } : {}),
        ...(add ? { add: true as const } : {}),
      },
      replace: true,
    })
  },
})
