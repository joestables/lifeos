import { createFileRoute, redirect } from '@tanstack/react-router'

/**
 * Shopping became Recipes' Shop tab (ADR-0069), and its other lists, Lists,
 * went with ADR-0072: a bookmark or an old link opens the Shop, or Notes.
 */
export const Route = createFileRoute('/_app/shopping/')({
  beforeLoad: ({ search }) => {
    throw redirect(
      (search as Record<string, unknown>).tab === 'lists'
        ? { to: '/notes', replace: true }
        : { to: '/recipes', search: { tab: 'shop' }, replace: true },
    )
  },
})
