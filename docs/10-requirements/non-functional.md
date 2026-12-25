# Non-functional requirements

*Not yet written as requirements. This page records the constraints and
decisions known so far.*

## Performance

- **Visibility costs a few milliseconds.** Benchmarked on 10 October 2026
  (`scripts/bench-can-read.sh`: 7,600 seeded Items, 600 links, two people in
  a Household), median of 20 runs through row-level security: a week of Plan
  3–4 ms; every live Item 5–6 ms (5,600 and 3,200 rows). Checking one hop
  per row had cost 150–430 ms for every Item, so the policies work the rule
  out as sets, once per query
  ([ADR-0017](../20-architecture/adr/0017-enforcing-visibility.md)). Re-run
  on 18 October with Recipes seen through a Household (ADR-0052; 8,500
  Items, 1,200 links): a week of Plan 4–6 ms; every live Item 8–9 ms; a
  member reading 300 of my Recipes through the Household 5 ms. Re-run it
  when the rule or the data grows.
- **A change shows in well under a second on a phone.** Measured on
  14 November 2026 in Chrome held to a quarter of this machine's speed,
  against the stand-in with 990 Items (300 Tasks on Plan): ticking a Task
  on Plan took 2.2–3.7 s to answer and is now about 0.4 s; on Today 1.5 s,
  now 0.3 s. Opening a page cold fell by about a third (Today 3.1 s to
  2.1 s, Plan 3.8 s to 2.6 s, Notes 2.1 s to 1.5 s, Week 2.0 s to 1.4 s).
  What keeps it so:
  - a list's row is drawn again only when what it shows changes (`TaskRow`),
    and reads my settings and the series when pressed (`settingsNow`,
    `seriesNow`), not by listening to every write;
  - the Items with unsent writes laid over them are worked out once for
    everything that reads them, and the write queue says nothing when it
    reads itself and finds the same;
  - a formatter for a timezone is made once (`zonedParts`, `zonedInstant`,
    `todayIn`), never per Item.
- **A first visit fetches what the page needs.** The same day: Today's
  scripts and styles fell from 500 KB in 67 files to 443 KB in 48
  (compressed). The shared components are no longer sent whole to every
  page (the body map, the Gym's charts and a Recipe's editor load with the
  pages that use them), the Calendar loads once the page is idle, and
  React, Supabase, TanStack and Base UI are files of their own, cached for
  a year (`vercel.json`), so a deploy sends a device only the app's own
  code. The design-system pages are not kept offline.
- **The library's photos come quickly, and once.** On 15 November 2026 the
  library fetched every Recipe's photo whole to show it on a card: Joe's 19
  photos, 184 KB and about 1,200px each, 3.5 MB; and none was kept for
  offline, because a picture asked for without CORS can't be, so each came
  again once the browser's hour was up. Now
  ([ADR-0052](../20-architecture/adr/0052-food-in-the-database.md)):
  - a card shows a photo's small copy (640px at most), as do a Meal, a
    Recipe's page and its Dialogs;
  - a picture loads as it nears the screen (a library of 124 on a phone
    fetched 18), and is decoded off the page's thread;
  - the service worker keeps each picture by its path, so it is fetched
    once however often its link changes (checked in Chrome: a second link
    to the same file made no request);
  - a card is drawn again only when what it shows changes (`LibraryCard`):
    in Chrome at a quarter speed with 124 Recipes, a letter typed in the
    search paints in 25–50 ms and a heart in 80 ms.
- **The app opens at once, and is drawn once.** Measured on 23 December 2026
  in Chrome held to a quarter of this machine's speed, phone-sized, with as
  much as Joe's account holds (about 420 Items, 27 Recipes, 20 workouts),
  the old build and the new taken in turn. Opened again, Home's Tasks showed
  after 1.2 s and now 0.9 s (the Android app 1.2 s to 0.9 s); a first visit
  2.6 s to 2.2 s; opening a page for the first time took about a quarter to
  a third less for Calendar and Home, and as long as before for Recipes and
  the Wardrobe; each frame of scrolling Recipes took the compositor 10.2 ms
  and now 3.5 ms. What keeps it so (`tests/e2e/opening.spec.ts`):
  - **the Notes editor is never part of opening** (595 KB in all to 449 KB,
    compressed): sharing a library with Base UI, it had been sent with every
    page since Notes became blocks. What the editor and every page share has
    groups of its own (`vite.config.ts`). The Notes page loads it ahead;
  - **the opening frame** is in `index.html`, so something shows before any
    code has loaded ([patterns](../30-design/patterns.md#opening)), and the
    first page's own files and the font are named there too, after the
    styles and at a low priority, or they hold the frame back;
  - **what the device keeps is read as the code starts**, and Home waits for
    it (a second at most), so its first drawing has my Items in it
    ([ADR-0042](../20-architecture/adr/0042-data-layer.md));
  - **the other pages' code loads once the first is drawn** and the device
    is idle (`preloadPages`);
  - a write redraws the drawer and top bar only when what they show changes,
    and a sent write is folded in and leaves the queue as one change;
  - on a phone, a row's "…" is only a button until it is tapped (`MoreMenu`),
    and the actions that show on hover aren't drawn;
  - on a touch screen a control in the page has no blur behind it
    ([tokens](../30-design/tokens.md#colour-glass));
  - in the Android app, the Today widget's data is worked out after the page
    is drawn;
  - a moment's day and time in a timezone is worked out once (`zonedParts`).
- **The Android app is slower than the web, by its web view.** Joe, 25 December
  2026: the website and the installed web app feel fast on his phone, the app
  doesn't. LifeOS's own code is nearly the same work in both (Chrome at a quarter
  speed, average of 12: a tick 435 ms on the web and 496 ms as the app). A
  trial with Chrome showing LifeOS waits for him
  ([ADR-0076](../20-architecture/adr/0076-the-android-app-in-chrome.md)).
- A plain reminder in Chat must be faster than Google Tasks or setting a phone alarm
  ([vision](../00-foundation/vision.md)).
- Shared Shopping lists update live; elsewhere, data refreshes on focus.

## Offline

See [offline](cross-cutting/offline.md).

## Privacy

- Anyone can sign up, but nobody sees another person's Items until one has
  invited the other into a Household and the invitation is accepted
  ([ADR-0039](../20-architecture/adr/0039-accounts-contacts-households.md)).
- Everything is personal data: if backups are taken, they go to private,
  encrypted storage ([backups](../40-operations/backups.md)).
- `ops.events` records the screen and the last few actions, never the content
  of your Items.
- The capture address (Stage 10) can only create Items in its owner's Personal Space and
  can read nothing.
- AI sees only what the person asking may see, and Chat is sent only what a
  message needs ([ADR-0073](../20-architecture/adr/0073-chat.md)). A Routine
  runs signed in as its person, for that run alone
  ([ADR-0074](../20-architecture/adr/0074-routines.md)).
- Your data is exportable: everything you can see, as JSON, on demand.
- Browser walks never run against real data.
- A device keeps one person's data at a time: when someone else signs in
  there, what it kept for the last person goes first, and their unsent
  writes are never sent as anyone else
  ([ACC-003](cross-cutting/spaces-and-sharing.md#acc-003--sign-out)).

## Accessibility

Not yet written.

## Alert reliability

- Web Push on Android, desktop and iOS home-screen apps (iOS 16.4+, no action
  buttons).
- On the Android app (Stage 7), Alerts are set on the phone to the
  minute, and an Alert marked Alarm rings
  ([REM-010](cross-cutting/reminders.md#rem-010--on-time-on-the-android-app),
  [REM-011](cross-cutting/reminders.md#rem-011--an-alarm)).
- The web is unchanged by the Android app: every browser and screenshot
  test passes as before
  ([AND-005](cross-cutting/android.md#and-005--the-web-stays-as-it-is)).
- Deliveries are logged (`core.alert_deliveries`), sent within a minute,
  once per device, and missed after 12 hours
  ([ADR-0044](../20-architecture/adr/0044-reminder-delivery.md),
  Provisionally agreed).

## Free-tier constraints

- No downloadable backups, and none taken for now (Joe's choice).
- 1 GB of file storage: photos are resized on the device before upload.
- The project pauses after a week idle.
