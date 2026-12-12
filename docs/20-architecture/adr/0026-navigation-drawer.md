# ADR-0026: The navigation drawer

**Status:** Provisionally agreed · 2026-10-09

**Amended:** 2026-10-09 by [ADR-0032](0032-delete-means-archive.md) (recovery in Settings); 2026-11-09 by [ADR-0065](0065-reminders-alerts-and-the-day.md) (the drawer opens on Today, then Week and Plan; Inbox becomes Today, Plan Week, Tasks Plan; Stage 7b, as it is built).
2026-10-11 by the Stage 2 design agreed with Joe (Settings from your row);
2026-10-17 by Joe's brief for [Stage 4](../../50-progress/plans/stage-4.md)
(Recipes, Meal plan and Shopping as three pages; Cardio moves up beside
Gym, a blank page until Stage 8); 2026-11-20 by [ADR-0069](0069-lists-and-recipes-tabs.md)
(the Meal plan and Shopping become Recipes' tabs; no "Later": a page joins
once built); 2026-12-09 by [ADR-0070](0070-visual-direction-deep.md)
(Search at the top right of every page, not the drawer's header); 2026-12-11
(Search is the drawer's again, beside its name, on a phone and a computer;
Joe); 2026-12-11 by Joe (Today is called **Home**, with a house, and goes
from day to day; its address stays `/today`;
[Home](../../10-requirements/views/home.md)); 2026-12-12 by
[ADR-0071](0071-calendar.md) (Week and Plan become one page, **Calendar**,
second after Home; `/week`, `/plan` and `/tasks` open it).

## Context

The pages are Views over one graph, so the navigation lists Views. A mockup
canvas was produced on 8 October; its visual design was not liked (expected
at that stage).

## Decision

A collapsible drawer (no bottom bar) with these pages, in this order:

| Page | In one line |
|---|---|
| **Inbox** | One feed of what needs you, drawn from everything — not dashboard cards. |
| **Plan** | The one place to plan meals, outfits, shops, gym, cardio, events and tasks. |
| **Tasks** | Tasks and their Reminders. |
| **Notes** | Notes, Thoughts to sort, and Lists (ADR-0069). |
| **Gym** | Workouts and templates. |
| **Cardio** | Cardio activities. *In the drawer once Stage 8 builds it.* |
| **Recipes** | The recipe library and saved ideas, with their Variations and cooking; and, as its Week, Pantry and Shop tabs, the meal plan, the Pantry of ingredients and household items, and the food shops (ADR-0069). |
| **Goals** | Goals, measured from the rest of the app. *In the drawer once its stage builds it.* |
| **Wardrobe** | Garments and outfits. In the drawer since Stage 6 built its page (19 November). |
| **Finance** | *In the drawer once Stage 9 builds it.* |

- A page joins the drawer when its stage builds it (Wardrobe with Stage
  6); until then it isn't in the drawer at all: Cardio, Goals and Finance
  (Joe, 20 November; under a "Later" heading, named but not links, from 15
  November until then).
- **No Trash page and no Timeline** in the drawer, for now. Deleted Items are
  recovered from Settings ([ADR-0032](0032-delete-means-archive.md)).
- **Search** is reached from the drawer, a glass circle beside its name,
  on a phone and a computer (at the top right of a computer's page from
  [ADR-0070](0070-visual-direction-deep.md) until 11 December) and **Settings**
  from your row at the drawer's foot, neither listed as pages.
- **Deliberately not decided here:** what each page shows, its tabs,
  layouts, filters and Screens. Those are written in the page's spec at the
  start of its stage.

## Consequences

Anything said elsewhere about a page's contents is a candidate requirement
for its spec, not a design.
