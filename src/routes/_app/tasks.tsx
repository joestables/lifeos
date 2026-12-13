import { createFileRoute, redirect } from '@tanstack/react-router'

/** Tasks became Plan in Stage 7b, then Calendar (CAL-001 2): an old link opens Calendar, Recurring kept. */
export const Route = createFileRoute('/_app/tasks')({
  // The address as given, every key: this route keeps none of its own.
  beforeLoad: ({ location }) => {
    const s = location.search as Record<string, unknown>
    throw redirect({
      to: '/calendar',
      search: {
        ...(typeof s.item === 'string' ? { item: s.item } : {}),
        ...(s.view === 'recurring' ? { tab: 'recurring' as const } : {}),
      },
      replace: true,
    })
  },
})
