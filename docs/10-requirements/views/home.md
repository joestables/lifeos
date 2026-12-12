# Home

*Stage 7b built it as Today, replacing Inbox (Stage 2); Joe renamed it
Home and redesigned it on 11 December. The decisions come first; the
requirements, agreed by Joe on 9 November in [Today, Reminders and
Plan](../cross-cutting/today-reminders-plan.md) and changed on 11
December, are at the end. Their IDs stay TDY.*

**In one line:** a day, today unless I go to another, in sections by what
things are, and my overdue Tasks
([ADR-0026](../../20-architecture/adr/0026-navigation-drawer.md),
[ADR-0065](../../20-architecture/adr/0065-reminders-alerts-and-the-day.md),
Provisionally agreed). Where the app opens.

## Decisions

- **Called Home, with a house** (Joe, 11 December): it shows any day, not
  only today; its title is the day ("Today", "Tomorrow", "Yesterday", else
  the weekday). Its address stays `/today` (`?day=` for another day), as
  the widget, notifications and the Android app open it.
- **A day is Week's day, of every Type** (Joe, 9 November): what Week
  shows on the day, whatever Week's Type pills, plus my overdue Tasks; it
  is worked out on the device, as Week is
  ([ADR-0065](../../20-architecture/adr/0065-reminders-alerts-and-the-day.md)
  10).
- **Each as it will be on that day** (Joe, 11 December): on a later day, a
  Task due before it and not done is overdue there, and one to do on an
  earlier day and not done is still there; an earlier day shows what was
  planned and done on it.
- **No Thoughts on Home** (Joe, 11 December): they wait on Notes'
  Thoughts tab ([NTE-005](notes.md#nte-005--thoughts-on-notes)); Home no
  longer says how many
  ([ADR-0037](../../20-architecture/adr/0037-thoughts.md), amended).
- **No Labels on Home**: it has no Label pills.
- **The day in sections** (Joe, 11 December): Schedule, Tasks, Outfit,
  Meals and Workout, each a small heading over one glass Card of rows,
  every row alike: a 40px lead (a Type's tile, a checkbox or a photo), a
  title and one detail line. It replaced the cards (Up next, Tasks, Meals,
  Workout, Outfit; 9 December), which replaced the day in four parts (9
  November). The Today widget is being redesigned as these sections
  (proposed 12 December,
  [WID-002](../cross-cutting/android.md#wid-002--todays-home-on-the-home-screen));
  until it is built it keeps a list of cards.
- **Done is a green tick** on the lead's corner, the lead faded and the
  title quieter (Joe, 11 December); a Task keeps its strike-through. An
  Event that has ended, or a Reminder whose Alerts have all gone off,
  counts as done.
- **What comes next is tinted**, with how long until it ("In 50 min"), on
  today only.
- **The day's weather beside the title**, bare and large, as a weather
  forecast has it: the sky filled and in colour, the high bold over the
  low muted ([tokens](../../30-design/tokens.md#colour-weather)).
- **Done and past stay as the day's record**, as a done Task stays on Week.
- **Due** drives "overdue" ([ADR-0021](../../20-architecture/adr/0021-time.md)).
- A repeating Task shows its **next open occurrence only** on today
  ([ADR-0022](../../20-architecture/adr/0022-repeating-items.md),
  Provisionally agreed); a later day shows its own, as Week does.
- A **broken Integration** shows on Home, and so does the offer to turn
  notifications on
  ([REM-001](../cross-cutting/reminders.md#rem-001--turn-on-notifications-for-a-device)).
- **Home is neutral**: it mixes Types, so each section and Item shows its
  own Type's colour
  ([ADR-0043](../../20-architecture/adr/0043-colour-by-type.md),
  Provisionally agreed).
- **Only what is mine**: in one of my Spaces
  ([HSH-005](../cross-cutting/spaces-and-sharing.md#hsh-005--share-tasks-and-events) 7).
- The **morning digest** is today's Home in one notification
  ([REM-008](../cross-cutting/reminders.md#rem-008--a-morning-digest)).
- The **Today widget** is today's Home
  ([TDY-006](../cross-cutting/today-reminders-plan.md#tdy-006--the-today-widget-is-today)).

## What the page shows

At the top, the day's date ("Friday 11 December", opening a Calendar to
go to any day) over its title, the day's weather beside the title. On a
computer, at the top right, the ‹ Today › pill, then Add, then Capture; on
a phone the pill is at the date's end and Add is the Fab.

Then the sections, each hidden when empty; on a computer two columns,
Schedule and Tasks on the left and Outfit, Meals and Workout on the right,
and on a phone one under another:

| Section | What is in it | Says on the right | Order |
|---|---|---|---|
| **Schedule** | The day's Events and Reminders, and any later Type that isn't in another section: each its title, its time and place or its Alert times and repeat | "1 of 3 done" | By time, an all-day Event or one going on from an earlier day first |
| **Tasks** | My overdue Tasks, then the day's (an untimed one left from an earlier day too) | "3 left" | Overdue first, oldest due date first; then as Week's day orders them |
| **Outfit** | The day's clothes, a garment to a row: its photo, its category, its colour (a dot) and brand ([WRD-026](../modules/wardrobe.md#wrd-026--outfits-on-home-and-week)) | The outfit's name, "3 garments" or "2 outfits" | As the outfit lists them |
| **Meals** | The day's Meals, each its Recipe's picture, its name, its slot and time ("Dinner · 35 min"); then its Shopping lists | "1 of 3 eaten" | Slot order |
| **Workout** | The day's Workouts, each its name and "5 exercises · 15 sets" (planned), "Started 09:12 · 8 sets" (in progress) or "52 min · 15 sets" (done) | | As Week's day orders them |

A Task is its row, as on Plan: ticked, moved to tomorrow, starred, opened,
converted or deleted from its "…" menu; no Labels or sub-tasks. A Reminder
converts or deletes from its menu. With nothing on the day and nothing
overdue: "Nothing today" ("Nothing this day" on another), with Add to it.
`/inbox` opens Home.

## Requirements

*Stage 7b; changed 11 December. Statuses: proposed → agreed → built →
verified. Inbox's requirements (INB, Stage 2) are kept where they still
hold: sorting and ticking off Thoughts on [Notes](notes.md#thoughts)
(INB-001, INB-002, INB-006); ticking and moving Tasks in TDY-003 and
TDY-004; the count in TDY-005. Its Label filter (INB-007) went with Stage
7b.*

### TDY-001 — Home

**As** Joe, **I want** one page with everything on a day, **so that** I
open the app and see my day.
Priority: Must · Status: built (`today.spec.ts`)

Acceptance criteria
1. Given Home, then it is the first page in the drawer, with a house, and
   where the app opens, on today; it shows the day's date over its title.
2. Given a day, then Home shows my overdue Tasks (due before the day, not
   done) first in **Tasks**, then everything Week shows on the day, of
   every Type, whatever Week's Type pills: Tasks, Events, Reminders,
   Meals, Shopping lists, Workouts and later Types. A Task to do on an
   earlier day and not done is there too, on today and later days, as on
   Plan's Tasks (TSK-004).
3. Given Thoughts, then none is on Home, and Home doesn't count them.
4. Given Home, then it has no Label pills.
5. Given nothing on the day and nothing overdue, then it says "Nothing
   today" (or "Nothing this day"), with Add to the day.
6. Given a broken Integration, or none of my devices with notifications
   on, then their Alerts show at the top.
7. Given `/inbox` (a bookmark, an old notification), then Home opens.

### TDY-002 — The day in sections

**As** Joe, **I want** the day in sections by what things are, every row
alike, **so that** I can see at a glance what's on, what's to do, and
what I'm wearing, eating and training.
Priority: Must · Status: built (`today.spec.ts`, `src/lib/today.test.ts`)

Acceptance criteria
1. Given the day's Items, then they are in sections, each hidden when
   empty: **Schedule** (Events, Reminders and any later Type), **Tasks**,
   **Outfit**, **Meals** (Meals, then Shopping lists) and **Workout**;
   each a small heading (its Type's icon in its colour, its title, a count
   on the right) over one glass Card; every row a 40px lead, a title and
   one detail. On a computer two columns, Schedule and Tasks on the left;
   on a phone one under another.
2. Given today and an Event or a Reminder still to come, or an Event going
   on, then the next one's row in Schedule is tinted, saying how long until
   it ("In 25 min", "In 2 h 10 min") or "Now" while an Event is on, and
   keeps counting. Another day has none.
3. Given Schedule, then its rows are in time order, all-day ones first (an
   Event that began on an earlier day too); the heading says how many are
   done ("1 of 3 done").
4. Given Outfit, then its right says what the clothes are (the outfit's
   name, "3 garments", "2 outfits"), as Tasks says "3 left", and each garment is a row: its photo, its category, its
   colour's dot and name, and its brand; tapping one opens the day's
   clothes (WRD-026 2).
5. Given Meals, then each Meal is a row with its Recipe's picture, its
   name, its slot and time; then the Shopping lists; the heading says how
   many are eaten ("1 of 3 eaten").
6. Given Tasks, then the heading says how many are left to do ("3 left"):
   overdue first, then the day's as Week orders them.

### TDY-003 — Done and past stay as the day's record

**As** Joe, **I want** what I've done and what has passed to stay on Home,
**so that** the page is a record of my day.
Priority: Must · Status: built (`today.spec.ts`, `src/lib/today.test.ts`)

Acceptance criteria
1. Given a Task ticked done on the day, then it stays in its place in
   Tasks, greyed and struck through (Joe, 15 November); unticking it brings
   it back.
2. Given an Event that has ended, a Reminder whose Alerts that day have
   all gone off, a Meal eaten or a Workout done, then it stays, with a
   green tick on its lead's corner, the lead faded and the title quieter,
   not struck through (Joe, 11 December). A Meal is never done for the
   time of day.
3. Given the day ends, then everything of the day leaves today's Home, but
   for overdue Tasks, which move to the top of Tasks, and Tasks not done,
   which stay.

### TDY-004 — Act on what's on Home

**As** Joe, **I want** to act on things where they are, **so that** I
needn't go to their own page.
Priority: Must · Status: built (`today.spec.ts`)

Acceptance criteria
1. Given a Task on Home, then I can tick it, move it to tomorrow, star it
   and open it, as on Plan; moved to tomorrow, its Alert moves with it and
   it leaves today, with Undo. Its "…" menu has a line only between its
   groups, never first.
2. Given any other Item, then tapping it opens it (ITM-001); the day's
   clothes open their popup (WRD-026 2).
3. Given a Reminder or a Task, then its "…" menu converts it (RMD-006) or
   deletes it.
4. Given Add (on a computer) or the Fab (on a phone), then it opens Week's
   "+" for the day shown, "Add to Today" or "Add to Sat 12 Dec": every
   Schedulable Type, in groups with a line between (Task, Event,
   Reminder · Meal, Shopping list · Workout, Outfit), each new one for
   that day.

### TDY-005 — How much is on Home, in the drawer

**As** Joe, **I want** the drawer to say how much is on Home today, **so
that** I can see it from any page.
Priority: Should · Status: verified (`today.spec.ts`)

Acceptance criteria
1. Given today, then the drawer's count beside Home is the number of Items
   on today's Home, every section, done and past ones too; Thoughts aren't
   counted.

TDY-006, the Today widget as today's Home, is built with the Android
app's next release ([Today, Reminders and Plan](../cross-cutting/today-reminders-plan.md#tdy-006--the-today-widget-is-today)).

### TDY-007 — Go from day to day

**As** Joe, **I want** to go to another day on Home, **so that** I can see
what tomorrow holds, or what I did yesterday.
Priority: Must · Status: built (`today.spec.ts`, `src/lib/today.test.ts`)

Acceptance criteria
1. Given Home, then its title is the day: "Today", "Tomorrow",
   "Yesterday", else the weekday ("Saturday"), the full date over it.
2. Given ‹ or ›, then Home goes a day back or on; Today comes back to
   today; the date opens a Calendar to go to any day. Another day's
   address is `/today?day=2026-12-12`.
3. Given another day, then each Item is as it will be on it. A later
   day takes every Task due or to do before it as done by then (Joe, 11
   December): if today is the 20th and a Task is due on the 21st, it is
   on the 21st and not on the 22nd; nothing is overdue on a later day. An
   earlier day has what was done on it, and what was overdue then. A
   Task's dates are said as on that day ("Due today"); moving it to
   tomorrow is from today.

### TDY-008 — The day's weather

**As** Joe, **I want** the day's weather at the top, in colour, **so
that** I can read it at a glance.
Priority: Should · Status: built (`today.spec.ts`)

Acceptance criteria
1. Given a forecast for the day (Wardrobe's place, today and the fortnight
   after it; WRD-025), then beside the title, as a weather forecast has
   it (Joe, 11 December, from the Met Office's): the sky drawn large,
   filled and in colour, the high bold over the low muted, and the chance
   of rain when it is 20% or more; nothing for a day without one.

Non-goals: entries from Modules and Integrations beyond the broken
Integration's Alert; choosing which Types Home shows; Labels.
