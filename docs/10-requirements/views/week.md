# Week

*Stage 3, as Plan; renamed Week in Stage 7b, when it took Reminders. The
decisions come first; the requirements, drafted at the start of Stage 3
([plan](../../50-progress/plans/stage-3.md)) and in [Today, Reminders and
Plan](../cross-cutting/today-reminders-plan.md), are at the end.*


**In one line:** the week, the one place to plan meals, outfits, shops, gym, cardio,
events and tasks ([ADR-0026](../../20-architecture/adr/0026-navigation-drawer.md),
  Provisionally agreed).

## Decisions

- **Week is a query**: Schedulable Items in a date range. Nothing links to
  Week ([ADR-0005](../../20-architecture/adr/0005-traits-links-rules.md),
  Provisionally agreed).
- **Week reads `core.items`**; Modules may only enrich how their Items look,
  so a new Schedulable Type — dated Shopping lists, Meals, Workouts, Outfits worn — appears
  on Week with no Week work
  ([ADR-0029](../../20-architecture/adr/0029-plan-reads-core-items.md),
  Provisionally agreed).
- **Where an Item shows:** on the first of `starts_at` (as a local date),
  `do_on`, `due_on` that it has. A Task with only a deadline shows on its due
  date; a Task with neither (Someday, No date) isn't on Week. A Goal is not on
  Week ([data model](../../20-architecture/data-model.md#time-fields-per-schedulable-type)).
  An Event over several days shows on each of them.
- **Reminders are on it** (Stage 7b,
  [ADR-0065](../../20-architecture/adr/0065-reminders-alerts-and-the-day.md)
  2): a Reminder on each day it has an Alert, saying that day's times.
- **Every Type by default, filtered by Type** (Joe, 14 October): each
  Schedulable Type that exists is a pill to show or hide; the choice is
  remembered for me, on every device.
- **A week on a computer, a day on a phone** (Joe, 14 October): a computer
  opens on the week and can switch to a day; a phone shows one day. The week
  starts on Monday.
- **A day is a column of cards**, not an hour grid: all-day and untimed
  Items first, then the morning, the afternoon and the evening as Home has
  them, a Meal first in its part (dinner in the evening), the rest by time
  (Joe, 14 October; one order with Home, 15 November; [patterns](../../30-design/patterns.md#week)).
- **Every occurrence shows.** Week is a calendar, so each occurrence of a
  repeating Task or Event is on its own day; ones closed as *skipped* aren't
  shown. (Plan's lists and today's Home show only a series' next open occurrence,
  [ADR-0022](../../20-architecture/adr/0022-repeating-items.md).)
- **Done stays on its day**, greyed and struck through; what has gone by
  and has no Done (an Event ended, a Reminder after its Alerts, a Meal on a
  day gone by) is greyed (Joe, 15 November); an overdue Task stays on the
  day it was for, its due date in red, and Home carries it.
- **Add with "+"** on a day, choosing among the Schedulable Types that exist;
  **move by dragging** to another day on a computer (Joe, 14 October).
- **Week is neutral**: it mixes Types, so each Item shows its own Type's
  colour ([ADR-0043](../../20-architecture/adr/0043-colour-by-type.md),
  Provisionally agreed).
- Meals use fixed slots: breakfast, lunch, dinner (Stage 4), shown in
  that order among a day's untimed Items
  ([PLN-008](#pln-008--meals-and-shopping-lists-on-week)).
- The standard time fields hold the plan; detail tables hold what happened,
  enabling planned-vs-done ([ADR-0021](../../20-architecture/adr/0021-time.md)).
- Planning is mostly creating occurrences of definitions, and the action
  creates the link (planning a recipe for Thursday creates the Meal and its
  *uses* link) — from Stage 4.
- Later: readiness-aware gym suggestions; "plan my week"
  ([roadmap](../../roadmap.md#later-opportunities)).

## What the page shows (Stage 3)

The dates shown, with Today and the arrows to move a week (or a day) at a
time, and, on a computer, a switch between Day and Week and "Add"; then
the Type pills (Tasks and Events in Stage 3; more as their stages arrive).

| Layout | Where | What it shows |
|---|---|---|
| **Week** | A computer, by default | Seven days, Monday to Sunday, side by side, each a column of cards with a "+" |
| **Day** | A computer, when chosen; always on a phone | One day's cards, with a strip of the week's days above to move between them |

Each card shows its Type's icon and name in its colour, its title, then its
time (or "All day") and one detail: an Event's place, a Task's due date where
it differs. Nothing else (Joe, 14 October): no checkbox, star or marks; they
are in the Item. In the day's list each card says its own time. A card opens
its Item as that Item opens anywhere else
([ITM-001](../cross-cutting/items.md#itm-001--open-an-item)).

## Requirements

*Stage 3. Statuses: proposed → agreed → built → verified.*

### PLN-001 — See my week

**As** Joe, **I want** my week on one page, whatever kind of thing is in it,
**so that** I can see the shape of it at a glance.
Priority: Must · Status: verified

Acceptance criteria
1. Given a computer, when I open Week, then it shows this week, Monday to
   Sunday, with today marked.
2. Given a Task to do on Tuesday at 18:00, a Task due on Wednesday with no
   do-on date, an all-day Event on Thursday and an Event on Friday at 19:30,
   then each is on its day; on each day, all-day and untimed Items come
   first, then the morning, the afternoon and the evening, a Meal first in
   its part and the rest by time, as on Home (TDY-002; Joe, 15 November).
3. Given an Event from Saturday to Monday, then it shows on each of those
   days.
4. Given a Task with no date, or in Someday, then it isn't on Week.
5. Given a Task repeating every Monday, then each Monday shows its
   occurrence; one closed as *skipped* isn't shown.
6. Given a done Task, then it stays on its day, greyed and struck through
   (Joe, 15 November); an overdue Task stays on the day it was to be done,
   its due date in red; a Meal on a day before today is greyed.

### PLN-002 — See one day

**As** Joe, **I want** one day on its own, **so that** on my phone, or when
a day is full, I can see it properly.
Priority: Must · Status: verified

Acceptance criteria
1. Given a phone, when I open Week, then it shows today, with the week's
   days above it; choosing another day shows that day.
2. Given a computer, when I switch to Day, then it shows one day; switching
   back shows its week. The layout I chose is kept next time on that
   computer.

### PLN-003 — Move through time

**As** Joe, **I want** to move to other weeks and days and back to today,
**so that** I can plan ahead and look back.
Priority: Must · Status: verified

Acceptance criteria
1. Given the week, when I press the next arrow, then the next week shows;
   on a day, the next day.
2. Given any week or day, when I press Today, then this week (or today)
   shows.
3. Given I choose a date, then its week (or that day) shows.

### PLN-004 — Choose which Types to show

**As** Joe, **I want** to hide the kinds of thing I don't want to see now,
**so that** Week shows what I'm planning.
Priority: Must · Status: verified

Acceptance criteria
1. Given Week, then every Schedulable Type that exists is shown as a pill,
   all on by default.
2. Given I turn Task off, then no Tasks show until I turn it on again.
3. Given I turned Task off on my computer, when I open Week on my phone,
   then Task is off there too.
4. Given a new Schedulable Type arrives with a later stage, then it is on
   until I turn it off.

### PLN-005 — Act on an Item from Week

**As** Joe, **I want** to open things and tick them off from Week, **so
that** I needn't go to another page.
Priority: Must · Status: verified

Acceptance criteria
1. Given a card, when I open it, then the Item opens as it does anywhere
   else, and closing it leaves me where I was on Week.
2. Given a Task's card, when I open it and tick it, then it is done, stays
   on its day struck through, and I can undo that.
3. Given I have no signal, then what this device already has shows, marked
   as possibly out of date
   ([OFF-005](../cross-cutting/offline.md#off-005--read-what-ive-already-loaded)), and my changes show
   at once and are sent later.

### PLN-006 — Add something to a day

**As** Joe, **I want** to add anything that can be planned straight onto a
day, **so that** planning is one step.
Priority: Must · Status: verified

Acceptance criteria
1. Given a day, when I press its "+", then I choose among the Schedulable
   Types that exist (Task and Event in Stage 3; Meal and Shopping list in
   Stage 4; Workout in Stage 5, opening New workout on that day), and a new
   Item of that Type opens with all its fields, dated that day; it is kept
   only when I save it. The Types are in groups with a line between: Task,
   Event, Reminder · Meal, Shopping list · Workout, Outfit (Joe, 11
   December).
2. Given a new Task from "+", then its do-on date is that day; a new Event
   starts that day at the next whole hour on my home clock if the day is
   today (late in the evening, the next quarter hour), otherwise at my
   default time, and lasts an hour.
3. Given I save it, then it is on that day at once.

### PLN-007 — Drag to another day

**As** Joe on a computer, **I want** to drag something to another day, **so
that** rearranging the week is quick.
Priority: Should · Status: verified

Acceptance criteria
1. Given the week, when I drag a Task from Tuesday to Thursday, then its
   do-on date is Thursday, keeping its time and due date, and its Alerts
   move with it; I can undo that.
2. Given I drag an Event, then it starts on the new day at the same time
   and keeps its length.
3. Given an occurrence of a repeating Item, then only that occurrence moves
   ([TSK-011](plan.md#tsk-011--change-or-stop-a-repeat)).
4. Given an Event from a Google calendar that is incoming only, or a
   Google birthday, then it can't be dragged ([GCL-004](../cross-cutting/integrations.md#gcl-004--incoming-events-are-googles)).

### PLN-008 — Meals and shopping lists on Week

**As** Joe, **I want** Meals and dated shopping lists on Week with
everything else, **so that** Week stays the one view of my days.
Priority: Must · Status: built

Acceptance criteria
1. Given Meals I can see, then each shows on its day as a card: Meal, its
   name (or "Leftovers: Katsu curry"), and its slot in place of a time;
   Breakfast, Lunch and Dinner in that order, among the day's untimed
   Items.
2. Given a dated Shopping list, then it shows on its day among the untimed
   Items (a list has a date, never a time or place: ADR-0050).
3. Given the Type pills, then Meal and Shopping list are among them.
4. Given a day's "+", when I choose Meal, then the Meal plan's search adds
   one to that day in the slot I choose
   ([MPL-002](../modules/meals.md#mpl-002--plan-a-meal)); when I choose
   Shopping list, then a new food shop opens dated that day.
5. Given a computer, when I drag a Meal to another day, then it keeps its
   slot; a Shopping list moves to the new day.
6. Given a Meal's card, when I open it and tick it eaten, then it is done
   and no cook is logged.


### WEK-001 — Plan becomes Week

**As** Joe, **I want** the week's page called Week, **so that** Plan can
name the lists of what I plan.
Priority: Must · Status: verified (`week.spec.ts`, `sign-in.spec.ts`)

Acceptance criteria
1. Given the drawer, then Week is second, with Plan's calendar icon, and
   is what Plan was (PLN-001–008), renamed.
2. Given `/plan?add=1` from a widget not yet updated, then Week opens with
   its "+" pressed for today; `/plan?day=…` opens Week on that day.

### WEK-002 — Reminders on Week

**As** Joe, **I want** Reminders on Week, **so that** I see what I'll be
nudged about each day.
Priority: Must · Status: verified (`week.spec.ts`)

Acceptance criteria
1. Given Week, then Reminders are a Type pill to show or hide (PLN-004),
   and a choice under a day's "+" (PLN-006, RMD-001 4).
2. Given a Reminder's card, then it shows its Type, title and that day's
   Alert times ("15:00, 15:40", an Alarm's with an alarm clock), and is
   greyed once they have all gone off (RMD-003).

### WEK-003 — Outfits on Week

**As** Joe, **I want** a day's outfits on Week as one card, **so that**
clothes don't fill the day.
Priority: Must · Status: verified (`wardrobe-everywhere.spec.ts`; Stage 6; [WRD-026](../modules/wardrobe.md#wrd-026--outfits-on-home-and-week))

Acceptance criteria
1. Given a day with Outfits worn, then they show as one orange card among
   the day's untimed Items, as WRD-026 says, opening the day's outfits,
   single garments and weather.
2. Given the Type pills, then Outfit is among them.
3. Given a day's "+", when I choose Outfit, then a picker adds an outfit or
   a single garment to that day (WRD-022 1), as PLN-006 offers each Type
   (suggested).
4. Given a computer, when I drag the card to another day, then every
   outfit and garment on it moves there, with Undo (suggested).

Non-goals (Stage 3): an hour grid; a month view; dragging on a phone (a
phone moves an Item by changing its date); dragging to a time within a day;
Workouts (with their stages); readiness
suggestions and "plan my week" (later); Week in the morning digest.
