# Tasks

*Stage 2, as the Tasks page; Plan from Stage 7b, with Events and Reminders
as lists too; from 12 December a Task is on [Calendar](calendar.md), which
replaced Plan ([ADR-0071](../../20-architecture/adr/0071-calendar.md)).
This is what a Task is and does; Calendar is where it is listed. The
decisions come first; the requirements, drafted at the start of Stage 2
and in [Today, Reminders and Plan](../cross-cutting/today-reminders-plan.md),
are at the end.*

**In one line:** my Tasks, on their days and undated, and what repeats.
It replaces Google Tasks.

## Decisions

- **A Task is done by you**; an Event happens. They are separate Types with
  an in-place switch (Events arrive in Stage 3)
  ([ADR-0020](../../20-architecture/adr/0020-task-event-reminder.md),
  Provisionally agreed).
- **Do-on and due:** do-on (a date, with an optional time) is when you mean to
  do it; due is a deadline, and only due makes a Task overdue
  ([ADR-0021](../../20-architecture/adr/0021-time.md), Provisionally agreed).
- **No Labels on Tasks** (Joe, 9 November): Tasks and Events have none, so
  their lists have no Label pills and a Task's popup no Labels field; Labels
  are for Notes and Thoughts (PLA-007;
  [ADR-0014](../../20-architecture/adr/0014-reference-data-and-labels.md),
  amended by [ADR-0065](../../20-architecture/adr/0065-reminders-alerts-and-the-day.md)).
- **Tasks are starred**, as in Google Tasks: starring is the Task's mark,
  private to the person who stars it.
- **A Task can be shared with a Household** (Joe, 4 November;
  [HSH-005](../cross-cutting/spaces-and-sharing.md#hsh-005--share-tasks-and-events)):
  its Space, at the foot of its popup. Nobody is assigned: a shared Task is
  on every member's Home and Calendar, and whoever ticks it ticks it for
  all.
- **No sub-tasks** (Joe, 9 November; PLA-007): a Task is one thing to do.
- **Someday** is a Task's *idea* status.
- **Repeating Tasks** are generated occurrences: one engine, generated in
  local time, touched occurrences kept, "this and all following" starts a new
  series, two modes (*on a schedule*, *after completion*), and only a
  series' next open occurrence shows; an older untouched one is closed as
  *skipped* when a newer one comes due
  ([ADR-0022](../../20-architecture/adr/0022-repeating-items.md),
  Provisionally agreed).
- **Tasks are blue**, with Events and Reminders; Calendar takes that colour
  ([ADR-0043](../../20-architecture/adr/0043-colour-by-type.md),
  Provisionally agreed).
- **No Google Tasks import** ([ADR-0028](../../20-architecture/adr/0028-capture-from-outside-the-app.md)).

## Where Tasks are

On [Calendar](calendar.md): a Task is on its do-on date as "Task start"
and on its due date as "Task due" (CAL-004 2); one with neither is on
Unscheduled (CAL-006), Someday's with them; one that repeats is on
Recurring (CAL-007). Home has the day's and my overdue ones
([TDY-002](home.md#tdy-002--the-day-in-sections)). `/tasks` opens Calendar
(`/tasks?view=recurring`, Recurring).

Each Task shows its title and, where it has them: do-on (and time), due
(marked once overdue), whether it repeats, its Household and whether it is
starred; its "…" menu moves it to tomorrow or Someday, converts it into an
Event or a Reminder, or deletes it. A Task opens as a popup over the page, on a computer
and on a phone ([ITM-001](../cross-cutting/items.md#itm-001--open-an-item)).

**A repeat** is set in the Task's Repeat field: on a schedule, or a while
after it's done. The Task becomes the repeat's first occurrence, from its
do-on date (today, if it has none or it has passed); each occurrence after it
is made with the Task's title, notes, time, Alerts and due date (the same
distance after its do-on date). Changing the repeat
of an occurrence applies from that occurrence on (TSK-011); "Don't repeat"
stops it there. Occurrences a repeat takes away when it changes or stops
don't appear in Recently deleted: they were never edited.

## Requirements

*Stage 2, and Stage 7b's PLA-001–007 (PLA-001–005 superseded by Calendar's
CAL requirements). Statuses: proposed → agreed → built → verified.*

### TSK-001 — Add a Task quickly

**As** Joe, **I want** to add a Task in one line, **so
that** it's as quick as Google Tasks.
Priority: Must · Status: verified

Acceptance criteria
1. Given capture, when I add "renew insurance fri" as a Task, then a Task
   "Renew insurance" to do on Friday is created, its date understood as
   capture understands it
   ([CAP-003](../cross-cutting/capture.md#cap-003--dates-and-times-are-understood-the-same-way-everywhere)).
3. Given I have no signal, then the Task appears at once and is sent later.
4. Given a new Task (Calendar's Add → Task, CAL-008), then it opens with its
   title, do-on date (today, PLA-006) and time, Due and Remind me (its
   default among them once it has a do-on date,
   [REM-002](../cross-cutting/reminders.md#rem-002--a-task-reminds-me-on-its-do-on-date));
   More shows the rest — repeat, notes, Important (starred on Save) and,
   with a Household, its Space
   ([HSH-005](../cross-cutting/spaces-and-sharing.md#hsh-005--share-tasks-and-events)),
   then reads Fewer — and it is kept only when I save it; cancelled, nothing
   is left behind (Joe, 12 October; essentials first, Joe, 12 December; the
   do-on date among them, Joe, 13 December).
5. Given a new Task, Event or Reminder, when I choose another of the three
   on the toggle in its header, then the same popup, never closed, becomes
   that one's, keeping what they share that I've typed or chosen — title,
   notes, Space, day, repeat (a schedule only, for an Event or a Reminder)
   — and More open or closed as it was (Joe, 12 and 13 December).
6. Given a new Task, Event or Reminder, then More (or Fewer) is on the line
   of Cancel and Save, always in view, and the popup is as long as what it
   shows: More lengthens it, Fewer shortens it again (Joe, 13 December).

### TSK-002 — A Task's details

**As** Joe, **I want** to set everything about a Task in one place, **so
that** a Task can hold what I need to do it.
Priority: Must · Status: verified

Acceptance criteria
1. Given a Task, when I open it, then I can change its title, do-on date
   and time, due date and Alerts first, and under More its repeat, notes
   and, if I made it, its Space; its star is in its header; each change is
   kept as I make it (Do on among the first, Joe, 13 December).
3. Given an opened Task, Event or Reminder, then More (or Fewer) is at the
   popup's foot, always in view, and the popup is as long as what it shows:
   More lengthens it, Fewer shortens it again, and on a phone it stays
   clear of the status bar, what doesn't fit scrolling inside (Joe, 13
   December).
2. Given I set a time without a date, then I'm asked for the date, as a
   do-on time needs a do-on date.

### TSK-003 — Tick a Task done

**As** Joe, **I want** to tick a Task off and see it go, **so that** the
list shows only what's left.
Priority: Must · Status: verified

Acceptance criteria
1. Given an open Task, when I tick it, then it is done (I can undo that)
   and its Alerts are cleared; on Calendar it stays on its days, struck
   through, and on Home for the day; with no date it leaves Unscheduled
   (CAL-006 2).
2. Given a done Task, when I untick it, then it is open again, and its
   Alerts still in the future come back.

### TSK-004 — Tasks by date

**As** Joe, **I want** to see my Tasks by when, **so that** I can plan the
day.
Priority: Must · Status: verified

Acceptance criteria
1. Given open Tasks to do today, tomorrow, next month, and with no date,
   then Calendar shows each on its day, and those with no date on
   Unscheduled (CAL-004 2, CAL-006).
2. ~~Given a Task, when I give it a Label, then I can pick one I already have
   or make a new one, from the same set as Notes.~~ A Task has no Labels
   (PLA-007).

### TSK-005 — Star a Task

**As** Joe, **I want** to star the Tasks that matter most, as in Google
Tasks, **so that** they stand out wherever they appear.
Priority: Should · Status: verified

Acceptance criteria
1. Given a Task, when I star it, then it shows as starred wherever it
   appears; unstarring it removes the star.
2. Given a Task shared with the Household (from Stage 4), then my star is
   mine alone.

### TSK-006 — Sub-tasks

**As** Joe, **I want** to tick off parts of a Task inside it, **so that** a
job with parts stays one Task.
Priority: Could · Status: superseded (Stage 7b: no sub-tasks, PLA-007)

Acceptance criteria
1. ~~Given a Task, when I add five sub-tasks and tick two, then the Task shows
   "2/5" wherever it appears.~~
2. ~~Given I tick the Task done, then its sub-tasks are left as they were.~~

### TSK-007 — Someday

**As** Joe, **I want** to park a Task for someday, **so that** it's kept but
not in my way.
Priority: Should · Status: verified

Acceptance criteria
1. Given a Task, when I move it to Someday, then it loses its do-on date,
   leaves its days and is on Unscheduled (CAL-006); giving it a do-on date
   makes it active again.

### TSK-008 — Repeat on a schedule

**As** Joe, **I want** a Task to repeat on a schedule, **so that** "take
the bins out" comes back every Monday.
Priority: Must · Status: verified

Acceptance criteria
1. Given a Task, then I can make it repeat daily, every weekday, weekly on
   chosen days, every N days, weeks or months, monthly on a date or on the
   nth weekday ("first Saturday"), or yearly, with an optional end.
2. Given a repeating Task, then today's Home and Recurring show only its
   next open occurrence, and Calendar each occurrence on its day; when I
   tick it, the one after appears.
3. Given a Task repeating every Monday at 18:30, then each occurrence is at
   18:30 London time, either side of the clocks changing.
4. Given a repeating Task, then its occurrences are always there for the
   next two months or so, including when the repeat was set up offline.

### TSK-009 — Repeat after completion

**As** Joe, **I want** some Tasks to come back a while after I last did
them, **so that** "descale the kettle" is three months after the last time,
not on a fixed date.
Priority: Should · Status: verified

Acceptance criteria
1. Given a Task repeating three months after completion, when I tick it
   on 10 October, then the next occurrence is to do on 10 January.

### TSK-010 — A missed repeat doesn't pile up

**As** Joe, **I want** a missed daily Task to be skipped rather than stack
up, **so that** missing vitamins on Monday doesn't leave seven overdue
Tasks by Sunday.
Priority: Must · Status: verified

Acceptance criteria
1. Given a daily Task not done on Monday, when Tuesday's occurrence comes
   due, then Monday's is closed as *skipped* if I hadn't changed it, and only
   Tuesday's shows.
2. Given I had changed Monday's occurrence, then it stays open.

### TSK-011 — Change or stop a repeat

**As** Joe, **I want** to change a repeat from a given date, or stop it,
**so that** past occurrences and my edits are kept.
Priority: Must · Status: verified

Acceptance criteria
1. Given a weekly Task, when I change one occurrence's title, then only
   that occurrence changes.
2. Given a weekly Task, when I change the repeat "for this and all
   following", then occurrences from there follow the new repeat, except
   ones I had changed, which stay as they are; earlier ones are unchanged.
3. Given I stop the repeat, then future occurrences I hadn't changed go,
   and done, past or changed ones are kept.

### TSK-012 — Reorder by hand

**As** Joe, **I want** to put Tasks in my own order within a group, **so
that** the list reads in the order I'll do things.
Priority: Could · Status: agreed

Acceptance criteria
1. Given two Tasks under Today, when I move the second above the first, then
   that order is kept on every device.


### PLA-001 — Plan: Tasks, Events, Reminders, Recurring

*Stage 7b, agreed by Joe on 9 November.* Superseded on 12 December by
[CAL-001](calendar.md#cal-001--calendar-in-place-of-week-and-plan) and
[CAL-007](calendar.md#cal-007--recurring) (ADR-0071).

### PLA-002 — The Tasks tab

Superseded by [CAL-004](calendar.md#cal-004--what-a-day-shows) and
[CAL-006](calendar.md#cal-006--unscheduled).

### PLA-003 — The Events tab

Superseded by [CAL-003](calendar.md#cal-003--the-agenda-on-a-computer)
and CAL-004 3.

### PLA-004 — The Reminders tab

Superseded by CAL-003 and CAL-004 3.

### PLA-005 — The Recurring tab

Superseded by [CAL-007](calendar.md#cal-007--recurring).

### PLA-006 — A new Task starts today

**As** Joe, **I want** a new Task to be for today unless I say otherwise,
**so that** I needn't set the date each time.
Priority: Must · Status: verified (`calendar-tasks.spec.ts`)

Acceptance criteria
1. Given a new Task from Calendar on today, then Do on is today (the day
   chosen on another, CAL-008 2), and I can change or clear it.
2. Given its default Alert (REM-002 1) would be at a time already gone
   today, then it is an hour from now instead, shown in its Alerts before I
   save.

### PLA-007 — No Labels on Tasks and Events, no sub-tasks

**As** Joe, **I want** the fields I don't use gone, **so that** a Task's
popup is shorter.
Priority: Must · Status: verified (`calendar-tasks.spec.ts`, `google-calendar.spec.ts`; the database by `core_labels_marks_test`)

Acceptance criteria
1. Given a Task's or an Event's popup, new or opened, then it has no Labels
   field; a Task's has no Sub-tasks.
2. Given the Labels on my Tasks and Events and the sub-tasks on my Tasks,
   then they are deleted, those a repeat gives each occurrence too, and the
   database refuses new ones; the Labels themselves stay, for Notes and
   Thoughts.

Non-goals (Stage 2): Events and the Task ↔ Event switch (Stage 3); sharing
Tasks with the Household (HSH-005); Tasks *for* an Event (Stage 3); a Project Type
([ADR-0014](../../20-architecture/adr/0014-reference-data-and-labels.md));
importing from Google Tasks.
