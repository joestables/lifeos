# Week

*Stage 3, as Plan; renamed Week in Stage 7b, when it took Reminders;
replaced by [Calendar](calendar.md) on 12 December
([ADR-0071](../../20-architecture/adr/0071-calendar.md)). `/week` opens
Calendar. What Week was is in git; what each requirement became is below.*

## Requirements

*Statuses: superseded.*

### PLN-001 — See my week

Superseded by CAL-003 and CAL-004: an agenda of the coming fortnight on a
computer, of Tasks, Events and Reminders only; no week of seven columns.

### PLN-002 — See one day

Superseded by CAL-002: a phone shows the month and the chosen day.

### PLN-003 — Move through time

Superseded by CAL-002 3 and CAL-003 3.

### PLN-004 — Choose which Types to show

Gone (ADR-0071 3): Calendar shows Tasks, Events and Reminders, with no
Type pills. `plan_hidden_types` is no longer read.

### PLN-005 — Act on an Item from Week

Superseded by CAL-001 3 and CAL-004.

### PLN-006 — Add something to a day

Superseded by CAL-008 for Tasks, Events and Reminders; Home's Add adds the
other Types to a day
([TDY-004](home.md#tdy-004--act-on-whats-on-home)).

### PLN-007 — Drag to another day

Superseded by [CAL-009](calendar.md#cal-009--drag-to-another-day): a Task,
Event or Reminder is dragged onto a day of Calendar's month.

### PLN-008 — Meals and shopping lists on Week

Gone (ADR-0071 3): Meals and dated shops are on Home and Recipes' Week.

### WEK-001 — Plan becomes Week

Superseded by CAL-001.

### WEK-002 — Reminders on Week

Superseded by CAL-004 3.

### WEK-003 — Outfits on Week

Gone (ADR-0071 3): the day's clothes are on Home and the Wardrobe's Week
([WRD-026](../modules/wardrobe.md#wrd-026--outfits-on-home-and-week)).
