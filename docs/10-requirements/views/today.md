# Today

*Stage 7b, replacing Inbox (Stage 2). The decisions come first; the
requirements, agreed by Joe on 9 November in [Today, Reminders and
Plan](../cross-cutting/today-reminders-plan.md), are at the end.*

**In one line:** everything on today, and my overdue Tasks, in cards by
what they are
([ADR-0026](../../20-architecture/adr/0026-navigation-drawer.md),
[ADR-0065](../../20-architecture/adr/0065-reminders-alerts-and-the-day.md),
Provisionally agreed). Where the app opens.

## Decisions

- **Today is Week's today, of every Type** (Joe, 9 November): what Week
  shows on today, whatever Week's Type pills, plus my overdue Tasks; it is
  worked out on the device, as Week is
  ([ADR-0065](../../20-architecture/adr/0065-reminders-alerts-and-the-day.md)
  10).
- **No Thoughts on Today.** They wait on Notes' Thoughts tab
  ([NTE-005](notes.md#nte-005--thoughts-on-notes)); Today says only how
  many ([ADR-0037](../../20-architecture/adr/0037-thoughts.md), amended).
- **No Labels on Today**: it has no Label pills.
- **The day in cards** (Joe, 9 December, on the Deep canvas,
  [ADR-0070](../../20-architecture/adr/0070-visual-direction-deep.md)):
  Up next, Tasks, Meals, Workout and Outfit, each hidden when empty. It
  replaced the day in four parts (Anytime, Morning, Afternoon, Evening;
  Joe, 9 November), which the Today widget keeps
  ([WID-002](../cross-cutting/android.md#wid-002--todays-plan-on-the-home-screen)).
- **Up next leads with what comes next**, large, with how long until it
  ("In 25 min"); the rest of the day's Events and Reminders follow in time
  order.
- **Done and past stay as the day's record** until the day ends, as a done
  Task stays on Week.
- **Due** drives "overdue" ([ADR-0021](../../20-architecture/adr/0021-time.md)):
  a Task to do on an earlier day and not done stays on Today, as on Plan's
  Tasks; one due before today is under Overdue.
- A repeating Task shows its **next open occurrence only**
  ([ADR-0022](../../20-architecture/adr/0022-repeating-items.md), Provisionally agreed).
- A **broken Integration** shows on Today, and so does the offer to turn
  notifications on
  ([REM-001](../cross-cutting/reminders.md#rem-001--turn-on-notifications-for-a-device)).
- **Today is neutral**: it mixes Types, so each Item shows its own Type's
  colour ([ADR-0043](../../20-architecture/adr/0043-colour-by-type.md),
  Provisionally agreed).
- **Only what is mine**: in one of my Spaces
  ([HSH-005](../cross-cutting/spaces-and-sharing.md#hsh-005--share-tasks-and-events) 7).
- The **morning digest** is Today in one notification
  ([REM-008](../cross-cutting/reminders.md#rem-008--a-morning-digest));
  it counts no Thoughts from Stage 7b's step 8 (ALR-001 4).
- The **Today widget** becomes Today in Stage 7b's step 10
  ([TDY-006](../cross-cutting/today-reminders-plan.md#tdy-006--the-today-widget-is-today)).

## What the page shows

Today's date over the title ("Sunday 11 October"). Then the cards, each
hidden when empty; on a computer two columns, Up next and Tasks on the
left and the rest on the right, and on a phone one under another:

| Card | What is in it | Order |
|---|---|---|
| **Up next** | The day's Events and Reminders, and any later Type that isn't in another card. The next one to start, or an Event going on now, leads, large: its time, its end ("to 09:45") or its Alert times, its title and its place or repeat, with "In 25 min" (or "Now") in the heading | The rest by time, an all-day Event or one going on from an earlier day first; those gone by greyed |
| **Tasks** | My overdue Tasks, then the day's (an untimed one left from an earlier day too); "3 left" in the heading | Overdue first, oldest due date first; then as Week's day orders them |
| **Meals** | The day's Meals, then its Shopping lists. Dinner (else the day's last Meal) leads, with its picture, its slot, its name, and its Recipe's time and servings ("45 min · serves 4") | The rest in slot order |
| **Workout** | The day's Workouts, each its name and "5 exercises · 15 sets" (planned), "Started 09:12 · 8 sets" (in progress) or "52 min · 15 sets" (done) | As Week's day orders them |
| **Outfit** | The day's clothes, each garment's photo and name, the day's weather in the heading ([WRD-026](../modules/wardrobe.md#wrd-026--outfits-on-today-and-week)) | As the outfit lists them |

A Task is its row, as on Plan: ticked, moved to tomorrow, starred, opened,
converted or deleted from its "…" menu; no Labels or sub-tasks. A Reminder
shows its time, title, that day's Alert times (an Alarm's with an alarm
clock) and its repeat, and converts or deletes from its menu. Anything else
shows its time, title and one detail ("Smile Clinic"). At the foot, while
Thoughts wait, a pill, "5 thoughts to sort", opens Notes' Thoughts. With
nothing today and nothing overdue: "Nothing today". `/inbox` opens Today.

## Requirements

*Stage 7b. Statuses: proposed → agreed → built → verified. Inbox's
requirements (INB, Stage 2) are kept where they still hold: sorting and
ticking off Thoughts on [Notes](notes.md#thoughts) (INB-001, INB-002,
INB-006); ticking and moving Tasks in TDY-003 and TDY-004; the count in
TDY-005. Its Label filter (INB-007) went with Stage 7b.*

### TDY-001 — Today

**As** Joe, **I want** one page with everything on today, **so that** I
open the app and see my day.
Priority: Must · Status: verified (`today.spec.ts`)

Acceptance criteria
1. Given Today, then it is the first page in the drawer and where the app
   opens; it shows today's date over its title ("Monday 9 November").
2. Given Today, then it shows my overdue Tasks (due before today, not done)
   first in **Tasks**, then everything Week shows today, of every Type,
   whatever Week's Type pills: Tasks, Events, Reminders, Meals, Shopping
   lists, Workouts and later Types. A Task to do on an earlier day and not
   done is there too, as on Plan's Tasks (TSK-004).
3. Given Thoughts, then none is on Today; while any waits, one quiet pill
   at the foot says how many ("5 thoughts to sort") and opens Notes'
   Thoughts tab (NTE-005).
4. Given Today, then it has no Label pills.
5. Given nothing today and nothing overdue, then it says "Nothing today",
   with the Thoughts line under it if any wait.
6. Given a broken Integration, or none of my devices with notifications
   on, then their Alerts show at the top.
7. Given `/inbox` (a bookmark, an old notification), then Today opens.

### TDY-002 — The day in cards

**As** Joe, **I want** the day in cards by what they are, with what comes
next first, **so that** I can see at a glance what's next, what's to do,
what I'm eating, training and wearing.
Priority: Must · Status: built (`today.spec.ts`, `src/lib/today.test.ts`;
until 9 December the day in four parts, verified)

Acceptance criteria
1. Given today's Items, then they are in cards, each hidden when empty:
   **Up next** (Events, Reminders and any later Type), **Tasks**,
   **Meals** (Meals, then Shopping lists), **Workout** and **Outfit**; on
   a computer in two columns, Up next and Tasks on the left, and on a
   phone one under another.
2. Given an Event or a Reminder still to come, or an Event going on, then
   the next leads Up next, large: its time, its end or its Alert times, its
   title and one detail; the heading says how long until it ("In 25 min",
   "In 2 h 10 min") or "Now" while an Event is on, and keeps counting.
3. Given Up next's others, then they follow in time order, all-day ones
   first (an Event that began on an earlier day too), each its time, title
   and detail, its Type's tile at its end; those gone by greyed.
4. Given Meals, then Dinner leads, or the day's last Meal without one, with
   its picture, slot, name, and its Recipe's time and servings; the others
   follow in slot order, then the day's Shopping lists.
5. Given Tasks, then the heading says how many are left to do ("3 left"):
   overdue first, then the day's as Week orders them.

### TDY-003 — Done and past stay as the day's record

**As** Joe, **I want** what I've done and what has passed to stay on
Today, **so that** the page is a record of my day.
Priority: Must · Status: verified (`today.spec.ts`, `src/lib/today.test.ts`)

Acceptance criteria
1. Given a Task ticked done today, then it stays in its place in Tasks, greyed and
   struck through (Joe, 15 November), until the day ends; unticking it brings it back.
2. Given an Event that has ended, or a Reminder whose Alerts that day have
   all gone off, then it stays, greyed: it has no Done to strike it
   through. A Meal is never greyed for the time of day on Today; eaten, it
   is greyed and struck through, as any done Item is (Joe, 15 November).
3. Given the day ends, then everything of the day leaves, but for overdue
   Tasks, which move to Overdue, and Tasks not done, which stay.

### TDY-004 — Act on what's on Today

**As** Joe, **I want** to act on things where they are, **so that** I
needn't go to their own page.
Priority: Must · Status: verified (`today.spec.ts`)

Acceptance criteria
1. Given a Task on Today, then I can tick it, move it to tomorrow, star it
   and open it, as on Plan; moved to tomorrow, its Alert moves with it and
   it leaves Today, with Undo.
2. Given any other Item, then it shows its Type's tile, its title and its
   time and one detail (a place, "Dinner", a Reminder's times and repeat);
   tapping it opens it (ITM-001); the day's clothes open their popup
   (WRD-026 2).
3. Given a Reminder or a Task, then its "…" menu converts it (RMD-006) or
   deletes it; the one leading Up next does so from its popup.
4. Given a phone, then a Fab ("+") opens Week's "+" for today, Add to
   Today: every Schedulable Type (Task, Event, Reminder, Meal, Shopping
   list, Workout), each new one for today (Joe, 14 November).

### TDY-005 — How much is on Today, in the drawer

**As** Joe, **I want** the drawer to say how much is on Today, **so that**
I can see it from any page.
Priority: Should · Status: verified (`today.spec.ts`)

Acceptance criteria
1. Given Today, then the drawer's count beside it is the number of Items on
   the page, every group, done and past ones too; Thoughts aren't counted.

TDY-006, the Today widget as Today, is built with the Android app's next
release ([Today, Reminders and Plan](../cross-cutting/today-reminders-plan.md#tdy-006--the-today-widget-is-today)).

Non-goals: entries from Modules and Integrations beyond the broken
Integration's Alert; choosing which Types Today shows; Labels.
