import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createRouter, RouterProvider } from '@tanstack/react-router'
import { listenToServiceWorker } from '@/app/notifications'
import { preloadPages } from '@/app/preload-pages'
import { reloadForNewCode } from '@/app/reload'
import { trackBack } from '@/hooks/use-back'
import { loadingAhead } from '@/lib/load-ahead'
import { RouteError } from '@/app/RouteError'
import { noteAction, startReporting } from '@/data'
import { isAndroidApp } from '@/native/platform'
import { DataProvider } from '@/data/DataProvider'
import { readDevice } from '@/data/kept-cache'
import { routeTree } from './routeTree.gen'
import '@/styles/theme.css'

// Asked for first: it is read while the page's code loads.
void readDevice()

// Opening another page starts it at its top; the same page with other
// search params (a tab, an Item opened over it) stays where it is; Back
// puts a page back where it was (Joe, 3 November).
let samePage = true
const pageBox = () =>
  samePage ? null : document.querySelector('[data-scroll-restoration-id="page"]')

const router = createRouter({
  routeTree,
  defaultErrorComponent: RouteError,
  // Each page's code starts loading as a finger touches its link.
  defaultPreload: 'intent',
  // Back returns to the same place on the page (ITM-001); the page scrolls in
  // AppShell's ScrollArea, marked data-scroll-restoration-id="page".
  scrollRestoration: true,
  scrollToTopSelectors: [pageBox],
})
router.subscribe('onBeforeNavigate', ({ fromLocation, toLocation }) => {
  samePage = fromLocation?.pathname === toLocation.pathname
})
// A page's BackLink goes where the browser's Back goes (useBack).
trackBack(router)

startReporting()
// A page's code from before a deploy: the new code is loaded instead, on
// the page being opened.
window.addEventListener('vite:preloadError', (e) => {
  // Not for a page no one has opened: it is asked for again when it is.
  if (loadingAhead()) return
  if (reloadForNewCode(router.latestLocation.href)) e.preventDefault()
})
router.subscribe('onResolved', ({ toLocation }) => noteAction(`navigate ${toLocation.pathname}`))
// The opening frame (index.html) has done its work once a page is drawn.
const stopFraming = router.subscribe('onRendered', () => {
  stopFraming()
  document.getElementById('frame')?.remove()
})
// The other pages' code, once the first page signed in to has been drawn.
const stopWaiting = router.subscribe('onRendered', ({ toLocation }) => {
  if (toLocation.pathname === '/sign-in' || toLocation.pathname === '/privacy') return
  stopWaiting()
  void preloadPages(router)
})
// A tapped notification opens its Item here (REM-006).
listenToServiceWorker((url) => void router.navigate({ href: url }))
// Inside the Android app only (ADR-0061): Back, links into the app, updates.
if (isAndroidApp())
  void import('@/native/app').then(({ startAndroidApp }) =>
    startAndroidApp((href) => void router.navigate({ href })),
  )

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

const root = document.getElementById('root')
if (!root) throw new Error('No #root element')

createRoot(root).render(
  <StrictMode>
    <DataProvider>
      <RouterProvider router={router} />
    </DataProvider>
  </StrictMode>,
)
