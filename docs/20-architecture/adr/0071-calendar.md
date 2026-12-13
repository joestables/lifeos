# ADR-0071: Calendar replaces Week and Plan

**Status:** Provisionally agreed · 2026-12-12 (Joe)

Amends [ADR-0026](0026-navigation-drawer.md) (the drawer),
[ADR-0029](0029-plan-reads-core-items.md) and
[ADR-0049](0049-plans-read.md) (what the day's page reads and shows),
[ADR-0065](0065-reminders-alerts-and-the-day.md) (Week and Plan as the
pages around the day) and [ADR-0066](0066-wardrobe-in-the-database.md)
(Outfits on Week).

## Context

Week showed every Schedulable Type on its days, and Plan the same Tasks,
Events and Reminders again as lists. Two pages for one thing, and Week's
Meals, Workouts and Outfits are planned on their own pages (Recipes' Week,
Gym, Wardrobe's Week) and shown on Home. On 12 December Joe chose, from
three rounds of designs on the canvas, one blue page, **Calendar**, of
Tasks, Events and Reminders only, with a month on it.

## Decision

1. **Calendar** (`/calendar`) is the drawer's second page, after Home:
   blue, with a calendar icon. Week and Plan leave the drawer.
   `/week`, `/plan` and `/tasks` open Calendar, keeping the day, the
   Recurring tab and an Item open over the page.
2. **Three tabs:** Calendar, Unscheduled and Recurring
   (`/calendar?tab=unscheduled|recurring`). Add, a menu of Task, Event and
   Reminder, adds to the day chosen.
3. **Tasks, Events and Reminders only.** Meals, Workouts, Outfits and dated
   shops are not on it; they are on Home and their own pages' weeks.
   Calendar has no Type pills, and `plan_hidden_types` is no longer read.
4. **A Task is on two days:** its do-on date, as **Task start**, and its
   due date, as **Task due**; one with the same day for both is due that
   day. A Task with neither is Unscheduled, Someday's with them.
5. **A phone shows the month and the chosen day under it**; the month's
   arrows move a month. **A computer shows an agenda**, Overdue first on
   today, then the chosen day and each day with something on in the 13
   after it, with a smaller month beside; its arrows move a week.
6. **The month marks each day** with up to three dots, the last red when a
   Task due that day is still open; days gone by are fainter, and so are
   rows on them.
7. **A row is dragged onto a day of the month** to move it there (Joe,
   13 December; at first nothing was dragged): a Task's start or due date,
   whichever row it is, an Event's start keeping its time and length, a
   Reminder's day with its Alerts. A repeat's occurrence is its own row,
   so only the one dragged moves, as a change in its popup does
   ([ADR-0045](0045-extending-series.md)). An Event Google keeps can't be
   dragged. The month is the only place to let go.
8. **Calendar reads as Week did:** the device places each Item on its days
   by the rules of `src/lib/plan.ts` (ADR-0049), every occurrence on its
   own day, from the Items it already holds.

## Consequences

- Workouts, Meals and Outfits are no longer seen a week at a time beside
  Tasks; Recipes' and Wardrobe's Week tabs keep their own weeks.
- `core.plan_items` and `plan_hidden_types` stay in the database, read by
  nothing in the app; they go in a later migration (expand, then contract;
  [migrations](../../40-operations/migrations.md)).
- The Today widget's "+" still opens `/week?add=1`, which opens Calendar
  with Add open: no Android release is needed.
- The spec is [Calendar](../../10-requirements/views/calendar.md); Week's
  PLN and WEK requirements and Plan's PLA-001–005 are superseded by its
  CAL requirements.
