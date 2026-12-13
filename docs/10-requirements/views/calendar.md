# Calendar

*From 12 December, in the Deep look ([plan](../../50-progress/plans/deep.md)):
Week and Plan as one page. The decisions come first; the requirements are
at the end. A Task's own requirements (TSK-*) are in [Tasks](plan.md).*

**In one line:** my Tasks, Events and Reminders on their days, a month at
a glance, and what has no date or repeats
([ADR-0071](../../20-architecture/adr/0071-calendar.md), Provisionally
agreed).

## Decisions

- **Tasks, Events and Reminders only** (Joe, 12 December): Meals, Workouts,
  Outfits and dated shops are on Home and their own pages' weeks, not here.
  There are no Type pills.
- **Calendar is blue**, as its Types are; days and the month take that
  colour ([ADR-0043](../../20-architecture/adr/0043-colour-by-type.md)).
- **Calendar is a query**: the device places each Item on its days from
  what it already holds, by the rules Week had
  ([ADR-0049](../../20-architecture/adr/0049-plans-read.md)): an Event on
  each day it runs, a Reminder on each day it has an Alert, every
  occurrence of a repeat on its own day; one closed as *skipped* isn't
  shown.
- **A Task is on two days:** its do-on date, saying **Task start**, and its
  due date, saying **Task due**, in blue, red once overdue. One whose do-on
  and due dates are the same day is on it once, as due. A Task with
  neither date, or in Someday, is **Unscheduled**.
- **Only mine:** what is in my Spaces, my Households' too, as on Home;
  someone else's Personal Item seen through a link isn't
  ([HSH-005](../cross-cutting/spaces-and-sharing.md#hsh-005--share-tasks-and-events)).
- **Gone by is fainter:** a day before today, and a row on it or one that
  has ended today, are faded; done stays on its day, struck through.
- **A phone shows a month and a day; a computer an agenda** (Joe, 12
  December): see the table below.
- **A row is dragged onto a day of the month** (ADR-0071 7, Joe, 13
  December): held on a phone, dragged with a mouse on a computer, it moves
  to that day, with Undo; a repeat's occurrence moves alone (CAL-009).

## What the page shows

The page heading, Calendar; then the tabs, Calendar, Unscheduled and
Recurring, with Add beside them on a computer (the Fab on a phone): a menu
of Task, Event and Reminder, adding to the day chosen.

| Tab | Where | What it shows |
|---|---|---|
| **Calendar** (first) | A phone | The month and year with ‹ Today ›, the month's grid, and under it the chosen day's rows |
| | A computer | On today, Overdue first; then the chosen day and each day in the 13 after it with something on, each its own section; beside them, a smaller month with its own ‹ › |
| **Unscheduled** (`?tab=unscheduled`) | Both | Open Tasks with no do-on or due date, Someday's among them, oldest first |
| **Recurring** (`?tab=recurring`) | Both | Each repeating Task, Event and Reminder once, under Tasks, Events and Reminders, with its repeat in full, its time, the weekdays it falls on, and its next date |

A day's section is headed Today, Tomorrow or Yesterday with its date
beside, or its weekday with "13 Dec"; it holds the day's rows in Home's
order ([TDY-002](home.md)), an all-day Event first, then the rest untimed,
then by time. A row opens its Item as it opens anywhere else
([ITM-001](../cross-cutting/items.md#itm-001--open-an-item)); a Task's row
ticks it done and has its "…" menu, as on Home.

`/week`, `/plan` and `/tasks` open Calendar: their `day`, `add`, `item`
and Recurring (`/plan?tab=recurring`, `/tasks?view=recurring`) are kept.

## Requirements

*Statuses: proposed → agreed → built → verified.*

### CAL-001 — Calendar in place of Week and Plan

**As** Joe, **I want** one page for my days, **so that** I don't look for
the same thing in two places.
Priority: Must · Status: verified (`calendar.spec.ts`, `calendar-tasks.spec.ts`, `sign-in.spec.ts`)

Acceptance criteria
1. Given the drawer, then Calendar is second, after Home, blue, with a
   calendar icon; Week and Plan aren't in it.
2. Given an address of Week, Plan or Tasks, then Calendar opens, on the
   same day and tab, with the same Item open over it.
3. Given an Item opened from Calendar, when I close it, then I am where I
   was.

### CAL-002 — The month on a phone

**As** Joe on my phone, **I want** the month with the chosen day under it,
**so that** I see the shape of the month and a day's detail together.
Priority: Must · Status: verified (`calendar.spec.ts`)

Acceptance criteria
1. Given a phone, then Calendar shows the month and year, the month's grid
   (Monday first, other months' days fainter) and the chosen day's
   section under it; today is marked.
2. Given a day in the grid, when I press it, then it is chosen and its
   rows show under the grid.
3. Given ‹ or ›, then the month before or after shows with its 1st chosen
   (today, in this month); Today comes back to today.

### CAL-003 — The agenda on a computer

**As** Joe on a computer, **I want** the next fortnight as a list, **so
that** I can read what's coming without paging through weeks.
Priority: Must · Status: verified (`calendar.spec.ts`)

Acceptance criteria
1. Given a computer, then Calendar shows the chosen day and each of the 13
   days after it with something on, each a section, and the month beside
   them.
2. Given today is chosen, then Overdue comes first: open Tasks due before
   today, oldest first, each "Due on Tue 8 Dec" in red.
3. Given ‹ or ›, then the agenda moves a week; Today comes back to today;
   a day pressed in the month is chosen, and the month's own ‹ › move it a
   month.

### CAL-004 — What a day shows

**As** Joe, **I want** a day's Tasks, Events and Reminders, and nothing
else, **so that** the day reads as what I have to do and be at.
Priority: Must · Status: verified (`calendar.spec.ts`, `src/lib/calendar.test.ts`)

Acceptance criteria
1. Given a day, then its Tasks, Events and Reminders are on it, an
   all-day Event first, then the rest untimed, then by time; Meals, Notes
   and other Types aren't.
2. Given a Task to do on the 12th and due on the 18th, then it is on the
   12th saying "Task start" and "Due Fri 18 Dec", and on the 18th saying
   "Task due"; due on a day gone by and still open, "Task due" is red.
3. Given an Event, then it shows its time and place; a Reminder, that
   day's Alert times.
4. Given a day before today, or an Event today that has ended, then its
   rows are fainter; a done Task stays, struck through.

### CAL-005 — The month's marks

**As** Joe, **I want** the month to show which days have something on,
**so that** I can find a free day at a glance.
Priority: Must · Status: verified (`calendar.spec.ts`, `src/lib/calendar.test.ts`)

Acceptance criteria
1. Given a day with something on, then its cell has a dot for each, up to
   three, and says how many to a screen reader.
2. Given a Task due on a day gone by and still open, then that day's last
   dot is red, and the cell says "overdue".
3. Given today and the chosen day, then today's number is in bold and the
   chosen day's is filled.

### CAL-006 — Unscheduled

**As** Joe, **I want** my Tasks with no date in one place, **so that**
nothing undated is lost.
Priority: Must · Status: verified (`calendar.spec.ts`, `calendar-tasks.spec.ts`)

Acceptance criteria
1. Given Unscheduled, then it lists open Tasks with neither a do-on nor a
   due date, Someday's among them (TSK-007), oldest first.
2. Given one of them, when I give it a date, then it leaves Unscheduled
   for its day; ticked done, it leaves, with Undo.
3. Given none, then it says "Every task has a date".

### CAL-007 — Recurring

**As** Joe, **I want** everything that repeats in one place, **so that** I
can see and change my routines.
Priority: Must · Status: verified (`calendar.spec.ts`, `repeating.spec.ts`; Events and Reminders by `src/lib/plan-lists.test.ts`)

Acceptance criteria
1. Given Recurring, then each repeating Task, Event and Reminder is listed
   once, under Tasks, Events and Reminders, each with its repeat in full
   ("Every Monday", "1 week after it's done"), its time, and its next date,
   soonest first.
2. Given a weekly repeat, then on a computer the days of the week it falls
   on are marked beside it, M T W T F S S.
3. Given nothing repeats, then it says "Nothing repeats".

### CAL-008 — Add to the day chosen

**As** Joe, **I want** to add a Task, an Event or a Reminder to the day I'm
looking at, **so that** planning is one step.
Priority: Must · Status: verified (`calendar.spec.ts`, `calendar-tasks.spec.ts`)

Acceptance criteria
1. Given Add (the Fab on a phone), then it offers Task, Event and Reminder,
   and a new one opens with all its fields, dated the day chosen; it is
   kept only when I save it.
2. Given a new Task, then its do-on date is the day chosen (today, at
   first; PLA-006); on Unscheduled, it has none. A new Event starts that
   day at the next whole hour if it is today, otherwise at my default time,
   and lasts an hour; a new Reminder is at my default time on that day, or
   an hour from now today (RMD-003 1).
3. Given the Today widget's "+" (`/week?add=1`), then Calendar opens on
   today with Add open, once
   ([WID-002](../cross-cutting/android.md#wid-002--todays-home-on-the-home-screen)).

### CAL-009 — Drag to another day

**As** Joe, **I want** to drag a Task, an Event or a Reminder onto another
day of the month, **so that** moving something is one gesture.
Priority: Should · Status: verified (`calendar.spec.ts`, `src/lib/plan.test.ts`)

Acceptance criteria
1. Given a row on a day (Overdue's too), when I drag it onto another day of
   the month — held then dragged on a phone, dragged with a mouse on a
   computer — then it moves there, with Undo: a Task's "Task start" row its
   do-on date, keeping its time; its "Task due" row its due date (both, when
   they were the same day); an Event its start, by as many days, keeping its
   time and length; a Reminder its day, its Alerts with it.
2. Given a day under what I drag, then it fills with blue and is ringed;
   the row held is ringed, and on a phone its title follows my finger.
3. Given an occurrence of a repeat, then only it moves; the repeat and its
   other occurrences stay
   ([EVT-004 3](../cross-cutting/events.md#evt-004--repeating-events)).
4. Given an Event from a Google calendar that isn't two-way, or a Google
   birthday, then it can't be dragged (GCL-004).

Non-goals: an hour grid; a week grid; dragging onto the agenda's days;
Meals, Workouts, Outfits and shops on Calendar; choosing which Types show.
