# Runbook

*Provisionally agreed ([ADR-0035](../20-architecture/adr/0035-preventing-catching-fixing-bugs.md)).
Filled in as each piece is built.*

## Stage 1 cut-over from v1

1. Pause the v1 project. It stops working at once, Recipes and Gym included.
   Joe chose not to take a `pg_dump` first. A paused free project can, as
   far as is known, be restored, or its backup downloaded, from the
   dashboard for about 90 days.
2. Create the v2 project in London (eu-west-2).
3. Delete v1 once it is clearly not needed.

Done 9 October 2026.

## Noticing problems

- **`ops.events`** is the one errors table (schema `ops`, not exposed to the
  API):
  - the app reports uncaught errors, screens that crash, and writes the
    server refused, through `core.report_event`, with the screen, the build
    and the last ten actions — pages visited and the kind of control
    clicked, never its text or the content of your Items
    (`src/data/report.ts`). A report that can't be sent waits for the next
    try;
  - Edge Functions, `pg_cron` jobs and Integration syncs report failures to
    the same table;
  - not reported: the browser's "ResizeObserver loop" notice (harmless),
    and a page's code gone with a new deploy, which reloads instead (nor
    the router's own error for the page opened while that reload is on its
    way, which has no code to show);
  - a write sent twice (a reload while the first was on its way) whose own
    id is then taken was already applied, so it isn't refused.
- It is queryable by Claude through the Supabase MCP, so "what broke this
  week?" is one question.
- **No in-app bug reporting.** Joe reports a problem by telling Claude, which
  reads `ops.events` to find it.
- **A nightly health check** (`pg_cron`, 03:00 UTC, `ops.health_check()`)
  looks at the last day's events (not the AI's uses, which are counted
  there too), failed jobs and the heartbeats of jobs
  outside the database (from Stage 2, Alert sending and the nightly
  series run; from Stage 3, Google Calendar connections that aren't
  syncing), and records what it finds in `ops.health_runs`. **Nobody is
  notified** (Joe, 10 October): Joe checks, or asks Claude "any problems?",
  and Claude reads `ops.health_runs` and `ops.events`. Notifications can be
  added later. A broken Integration also shows on Today.
- **A nightly smoke walk** of production with the test account, confirming
  that sign-in, capture and Today still work, is deferred until the roadmap
  is complete (Joe, 12 October 2026).

## Notifications

Alerts, the morning digest and overdue nudges
([ADR-0044](../20-architecture/adr/0044-reminder-delivery.md)):

- **Each minute** the `pg_cron` job `minute-notifications` runs
  `core_private.notifications_tick()`: it queues what has come due in
  `core.alert_deliveries`, one row per notification and device, and when
  rows wait it calls `send-notifications` through `pg_net` with the Vault
  secret `push_secret`.
- **`send-notifications`** claims rows, sends each by Web Push with the
  VAPID keys in Vault (it makes them the first time it runs), or, for the
  Android app's devices (`kind` `fcm`), by Firebase Cloud Messaging with
  the service account's key in Vault (`fcm_service_account`;
  [ADR-0063](../20-architecture/adr/0063-notifications-on-the-android-app.md)), and records
  each result: *sent*, *failed* (tried again next minute), *gone* (the
  device stops being sent to and `ops.events` gets `push_device_gone`),
  *skipped* (done or deleted meanwhile, or the digest had nothing to say)
  or *missed* (over 12 hours late). The Android app's Alerts are
  recorded *on device* and not sent: it sets them itself; and devices
  whose Alerts, or what today's or tomorrow's Home shows, changed are sent a "look
  again" FCM message (`core.claim_looks`). Its heartbeat is `send-notifications`.
- **`device-alerts`** (the Android app, with its device's secret) hands
  it its Alerts from 12 hours ago to a week ahead, each with what its
  notification says (`core.device_alerts`); `notification-action` also
  takes Done and Snooze for one of those (`alert`), proved the same way
  (`core.act_on_alert`). **`device-reminders`**, its name before 0.1.13,
  answers 410 Gone (ADR-0065 4); it can be deleted in Supabase's dashboard
  (Edge Functions), which no tool Claude has can do.
- **`device-plan`** (the Android app, with its device's secret) hands the
  Today widget today's and tomorrow's Home, its cards and its sections
  (`core.device_plan`, TDY-006, WID-002), the Wardrobe's place for the
  weather, and links to its rows' photos, signed for 7 days through
  Storage's API with the service role.
- **`notification-action`** does Done and Snooze from a notification's
  buttons, proved by the delivery's token; the service worker keeps a press
  made with no signal and sends it later. It also ticks or unticks a Task
  from the widget's ring (`item`, `done`), proved by the device's secret
  (`core.item_for_tick`, `core.tick_item`).
- **Checking it:** `select status, count(*) from core.alert_deliveries
  where created_at > now() - interval '1 day' group by 1`; the 03:00 health
  check reports rows waiting over an hour. A real notification on each
  phone and computer is checked by hand.
- **Deploying them:** Claude deploys the three functions through the
  Supabase MCP without JWT checks (each checks its own secret or token);
  `notification-action` with `packages/recurrence`'s files.

## Google Calendar

Connecting and syncing are LifeOS's own
([ADR-0047](../20-architecture/adr/0047-google-calendar-sync.md)), in four
Edge Functions deployed by Claude through the Supabase MCP, sharing
`supabase/functions/calendar-sync/run.ts` and `supabase.ts`:

- **`calendar-connect`** (the app, as me): starts connecting
  (`core.calendar_begin` makes a one-time state; Google's consent page asks
  for Calendar, offline, every time), finishes connecting with the code
  the callback sent me back with (`core.calendar_finish`, only for the
  person who began; then lists and reads my calendars once), disconnects
  (revokes the token at
  Google, then `core.calendar_disconnected`), and syncs when Calendar opens, at
  most once a minute. It doesn't ask the gateway to check the token, which
  would refuse the browser's preflight; every database call carries the
  person's token, so the database checks it.
- **`calendar-callback`** (Google's redirect): trades the code for tokens
  with the client secret and connects no one itself: it keeps the refresh
  token in Vault against the state (`core.calendar_received`, the state
  good once for 15 minutes) and sends me back to Settings, only at the
  app's own addresses, with `?calendar=finish&code=…` for the app to finish
  as me, or `cancelled`, `expired` or `failed`. The app's own addresses
  (`allowedReturn` in `calendar-sync/run.ts`): `joestables.uk` (and
  `www.`), the old `lifeos-bice-mu.vercel.app`, previews, localhost, and
  the Android app's `uk.joestables.lifeos://settings` (ADR-0062);
  with no good address, `https://joestables.uk/settings`.
- **Deploying** `calendar-connect` and `calendar-callback`: from 25 October
  each as one bundled file, `node scripts/bundle-function.mjs <name> out.js`,
  sent through the Supabase MCP without JWT checks.
- **`calendar-sync`** (every five minutes, `pg_cron` job `calendar-sync`,
  through `pg_net` with `calendar_secret` from Vault, only while a calendar
  is on): a fresh access token per connection; Google refusing it marks the
  connection broken (`core.calendar_broken`, an `ops.events` row, Today's
  notice, the health check); the calendar list refreshed; each calendar
  that is on read from its sync token, or from four weeks back (first time,
  after a 410, and weekly so repeats reach 12 weeks ahead); then instances
  a changed repeat no longer has go (`core.calendar_prune`).
- **`calendar-push`** (two-way, [ADR-0048](../20-architecture/adr/0048-google-calendar-two-way.md);
  `pg_cron` job `calendar-push` every minute, waking it through `pg_net`
  with `calendar_secret` only while `core_private.calendar_outbox` has a
  row due): claims up to 50 jobs (`core.calendar_outbox_claim`), sends
  each Event, or repeating Event as one Google repeating event, to its
  calendar, and records it (`core.calendar_sent`, keeping Google's id and
  `etag`; a change made meanwhile stays waiting) or the failure
  (`core.calendar_unpushed`, tried again after 5 minutes, doubling to 6
  hours). A refused token breaks the connection as the sync does, and its
  jobs wait, a quarter of an hour at a time. A new Event's chosen calendar
  is in `core_private.event_calendars`. A shared Event's job for each other
  member (`copy`) goes to their default calendar, kept in
  `core_private.event_copies` (a repeat's in `series_copies`); one they
  deleted in Google is `dropped` and not sent again (GCL-007). It is deployed with `calendar-sync`'s
  `run.ts` and `supabase.ts` and `packages/recurrence/src/days.ts`.
- **Checking it:** `select * from core.connections`;
  `select name, level, new_events, synced_until from core.calendar_links`;
  what waits or failed:
  `select * from core_private.calendar_outbox where sent_at is null or error is not null order by id desc`;
  the jobs' runs in `cron.job_run_details`; the functions' logs
  (`get_logs`, edge functions).
- **Secrets:** the client's ID and secret are Edge Function secrets
  (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, entered by Joe); each refresh
  token, and `calendar_secret`, are in Vault.

## The AI service

`ai`, an Edge Function deployed by Claude through the Supabase MCP without
JWT checks (it asks Auth who the token is), from 26 October as one bundled
file, `node scripts/bundle-function.mjs ai out.js` (`rules.ts`, `schema.ts`,
`run.ts` and `packages/food`'s `imported.ts` and `units.ts`)
([ADR-0054](../20-architecture/adr/0054-the-ai-service-and-import.md)):

- **Tasks:** `status` (can the AI be used, and how much of today's
  allowance is left), `recipe.import` (RCP-014; also what Import from a
  link in a Draft Variation uses), `recipe.fill_lines` (RCP-007 5: the
  Variation's method is sent, and only then) and `meal.ingredients`
  (MPL-006 2: a link's lines and servings only). Gemini's free tier
  only: the key and the optional settings are in
  [integration setup](integration-setup.md#gemini-stage-4).
- **The allowance:** each use is an `ai` row in `ops.events`
  (`core.ai_take`, as the service role), with the prompt's version and never
  what was sent; a day is a UTC day. A failure is an `ai_failed` row with
  why, which the nightly health check reports; a use isn't a problem, so
  it doesn't.
- **Checking it:** `select kind, message, count(*) from ops.events where
  source = 'edge' and kind like 'ai%' and at > now() - interval '1 day'
  group by 1, 2`. Many `ai_failed` with 429 mean the free quota is used
  up; Google's limits change, so set `AI_DAILY_ALLOWANCE` from what AI
  Studio shows.
- **Speed:** the model is Flash-Lite, then Flash when it is busy or out
  of quota. Each answer is asked for with little thinking (Gemini 3's
  `thinkingLevel: low`, else 2.5's `thinkingBudget: 0`, else the model's
  default) and may take 100 seconds at most, so the function answers
  before its own limit; too slow is said as "took too long". Each call's
  model, thinking and time are in the function's logs (`ai: gemini …`).
  The first live imports (23 October) timed out at two minutes with the
  model's default thinking.
- **A bad import** is traced to its prompt by the version in its `ai` row
  (`PROMPT_VERSION` in `rules.ts`).
- **Deploying it from GitHub** (from 23 December): once pushed, an
  `index.ts` of one line, `import
  'https://raw.githubusercontent.com/joestables/lifeos/<commit>/supabase/functions/ai/index.ts'`,
  is all that is sent: Supabase bundles what it imports as it deploys. Always
  a full commit, never a branch. It needs the repository public.
- **`link-preview`** (not AI, nothing counted): a link's name and picture,
  the picture as a data URL, for a typed Meal (MPL-006 6) and a shared Idea
  (RCP-003 1); asked for `picture: false`, only the name, a link's title
  pasted into a Note (NTE-013). Deployed by Claude through the Supabase MCP without JWT
  checks (it asks Auth who the token is), as one file:
  `node scripts/bundle-function.mjs link-preview out.js` bundles only the
  code it uses from the `ai` function's `run.ts`, leaving the prompts and
  schemas out (from 25 October; before, the six files were sent as they
  are).

## Chat

The `ai` function's tasks `chat` and `chat.confirm`
([ADR-0073](../20-architecture/adr/0073-chat.md); `chat.ts`), as the person
signed in, on the same models:

- **Its allowance** is its own, `AI_CHAT_ALLOWANCE`; a message is an `ai` row
  in `ops.events` whose message is `chat`, with `CHAT_VERSION`. A yes or no to
  what waits, and a plain reminder, take none.
- **A write that failed** is in the function's logs (`chat: write`), with the
  function's name and the database's error, never what was said.
- **Before changing its instructions, functions or model**, raise
  `CHAT_VERSION`, push, and ask the examples of the real model:
  deploy `ai-probe` with an `index.ts` that sets `globalThis.CHECK_TOKEN` to a
  new random token and imports `supabase/functions/chat-check/index.ts` from
  that commit; call it through `net.http_post` with the header `x-check` and
  `{"from": 0, "to": 4}`, a few at a time (the free tier allows few a minute);
  read the answers in `net._http_response` against each one's `want`. They use
  a made-up life, never anyone's data. Then deploy `ai-probe` answering 410.
- **Fixtures** are ESPN's and the BBC's, read by `fixtures.ts`; each request's
  site and status is in the function's logs (`chat: fixtures`). Either
  changing its page shows there, or as every match unchecked.
- **Searches** are Tavily's, 1,000 a month free: used up, Chat says so and
  still reads links.

### Routines

`cron`'s `minute-routines` calls the `ai` function when one is due, with
Vault's `routine_secret` ([ADR-0074](../20-architecture/adr/0074-routines.md);
`routines.ts`).

- **How one last went** is on its row in `core.routines`: `last_at`, `last_ok`,
  `last_said`, `failures`, and `next_at`.
- **Why it failed** is in the function's logs (`routine: due`), or, when it
  couldn't sign in as its person, an `ops.events` row from `ai_failed` too.
- **All of them stop** with `AI_OFF=1`, or
  `select cron.unschedule('minute-routines')`.

## The nightly series run

Repeating Tasks are made ahead by the `extend-series` Edge Function
([ADR-0045](../20-architecture/adr/0045-extending-series.md)):

- **When:** `pg_cron` job `nightly-series`, 02:00 UTC, calls it through
  `pg_net` with the project's URL and a shared secret from Vault
  (`project_url`, `series_secret`); the function refuses any call whose
  secret the database doesn't confirm (`core.series_secret_ok`), so the
  secret lives only in Vault.
- **What it does:** makes each series' occurrences up to 12 weeks ahead (and
  the one after), the next of a Task repeated after it's done if nothing
  made it, then skips untouched occurrences overtaken by a newer due one,
  and records its heartbeat (`ops.heartbeats`, `extend-series`). A failure
  goes to `ops.events`; the 03:00 health check reports a heartbeat that is
  late or failed.
- **Its role** is `service_role`, which must be granted what the triggers it
  sets off call: until 24 December it couldn't run
  `core_private.alert_fires_at`, so repeating Reminders weren't made ahead
  (`series_failed` in `ops.events`).
- **Checking it:** `select * from ops.heartbeats` and
  `select * from cron.job_run_details where jobid = (select jobid from cron.job where jobname = 'nightly-series') order by start_time desc limit 5`.
- **Running it by hand:** the same `net.http_post` as the job; running it
  twice does no harm.
- **`pg_net` sits in the `public` schema**, which the security advisor
  warns about. Moving it means dropping and re-creating the extension, and
  on the live project the drop hangs (it waits on `pg_net`'s own background
  worker) until the Supabase MCP gives up and it rolls back (tried twice, 12
  October). Its functions are in the `net` schema, which the API doesn't
  expose, so the warning is left standing.
- **Deploying it:** Claude deploys `supabase/functions/extend-series`
  through the Supabase MCP with `packages/recurrence`'s files, without JWT
  checks (it checks its own secret). Changing the secret is one Vault
  update. A missed night changes nothing anyone
  sees: 12 weeks are already made.

## The Android app

[ADR-0061](../20-architecture/adr/0061-the-android-app.md). The app loads
the live site, so a web change reaches it when Vercel deploys, as for the
web.

- **A change to its native parts** (`android/`, a Capacitor plugin): the
  Android workflow builds it on the pull request. Raise
  `public/android.json`'s version in the same pull request; once Claude
  has merged it, Claude runs Actions → Android → Run workflow on `master`
  with that version through the GitHub tools (a cloud session can't push
  tags); the
  workflow tags `android-v<version>`, attaches the signed APK to a GitHub
  release, and the app says "A new version of the app is ready" once the
  site is deployed.
- **The signing certificate's fingerprint** is printed in each release
  run's log (`SHA256:`); `public/.well-known/assetlinks.json` carries it,
  so joestables.uk links open in the app.

## The watch's trial

A small app for Joe's Pixel Watch, before the real one
([ADR-0075](../20-architecture/adr/0075-the-watch-app.md)): `android/wear`.
Released by Actions → Android → Run workflow with `watch_trial` on, as a
pre-release tagged `watch-trial-v<version>`.

**Installing it**, from a computer with Android's
[platform tools](https://developer.android.com/tools/releases/platform-tools)
(`adb`), on the same Wi-Fi as the watch
([Google's steps](https://developer.android.com/training/wearables/get-started/debug-wifi)):

1. On the watch, Settings → System → About → Versions, and tap **Build number**
   seven times. Settings then has **Developer options**.
2. There, turn on **ADB debugging**, then **Wireless debugging**.
3. In Wireless debugging, choose **Pair new device**, and on the computer run
   `adb pair <address:port>` with the address and port it shows, then type its
   code.
4. Back on Wireless debugging's own page there is a second port: run
   `adb connect <address:port>` with that one.
5. `adb install LifeOS-watch-trial-1.apk`, from the folder it is in.
6. Turn Wireless debugging off again.

**To take it off:** hold its icon on the watch, or
`adb uninstall uk.joestables.lifeos.watchtrial`.

**What to try:** each button, with the phone beside it and locked; with the
phone's Bluetooth off, on Wi-Fi; and with both off.

## The trial in Chrome

A second Android app for Joe's phone, before deciding whether Chrome should show
LifeOS in the real one
([ADR-0076](../20-architecture/adr/0076-the-android-app-in-chrome.md)):
`android/chrome`. Released by Actions → Android → Run workflow with
`chrome_trial` on, as a pre-release tagged `chrome-trial-v<version>`.

**Installing it:** open the release on the phone, download the APK and open it.
It sits beside LifeOS and changes nothing in it. It has two icons.

**What to try:**

1. **LifeOS in Chrome**: signed in if the phone's Chrome is. Use it as usual
   beside the real app: opening, scrolling, ticking, opening a popup. There
   should be no address bar.
2. **LifeOS link test**: a screenshot of its results. Then leave it open, use
   other apps for ten minutes, come back and press **Try again**; then close it
   and open it again, and see what it says was kept from last time.

An address bar, or "Chrome hasn't matched the app to the site", means Chrome
hasn't seen the site's `assetlinks.json` name the trial yet: close it and try
later. What Google sees is at
`https://digitalassetlinks.googleapis.com/v1/statements:list?source.web.site=https://joestables.uk`.

**To take it off:** hold either icon and uninstall.

## Recovering

- **A bad deploy:** Vercel's instant rollback.
- **A bad migration:** fix forward; never edit a migration that has run.
- **Something deleted:** undo, or recover it from Settings (deleted means
  archived).
- **Data loss:** no backups are taken for now, so it can't be restored
  ([backups](backups.md)).
