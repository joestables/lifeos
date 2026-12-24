# Roadmap

*Provisionally agreed. Specs are written just in time: each stage from 1 on
starts by writing the specs it needs, and no earlier.*

## Stages

| # | Stage | Outcome |
|---|---|---|
| 0 | Requirements and architecture | Agreed decisions (ADRs), data model and architecture — enough to start Stage 1 |
| 1 | **Starts with its specs:** sign-in and Spaces, offline writes. Then foundation: pause v1; **new Supabase project** (London); repo; core schema and Spaces; auth; navigation drawer; **the design system** (shadcn themed with LifeOS tokens, and the shared components the first screens need); data layer and write queue; the activity log (items and links); **the ontology package** (constants and the lookup migration); **CI with database tests**; the `can_read` benchmark; `ops.events` and the nightly health check | A solid base, built only as far as Stage 2 needs |
| 2 | **Starts with its specs:** capture, Thoughts and Inbox, Notes, Tasks (with repeats), Alerts. Then: the colours by Type and the app icon, designed with Joe; capture in the app (Thought by default); sorting Thoughts in Inbox; Notes with Labels and pins; Tasks with Labels, stars, sub-tasks and **repeating Tasks**; Inbox; Alerts by Web Push with Done/Snooze actions (Android and desktop), overdue nudges and the morning digest; Search; Playwright walks in CI (the nightly smoke walk deferred until the roadmap is complete). Until Stage 3, an event-shaped line is saved as a Thought or a Task. | **Replaces Google Tasks — start using it daily** |
| 3 | **Starts with its specs:** Plan, Events, Google Calendar. Then: Plan, every Schedulable Type in a week (computer) or a day (phone), filtered by Type; Events (and repeating Events, with Labels), with the Task ↔ Event switch; Google Calendar, incoming only or two-way, always Personal | The one planning view |
| 4 | **Starts with its specs:** Recipes, the Meal plan and the Pantry, Shopping. Then: the **Recipes** page (the recipe library and saved ideas, Variations, cook log, ideas shared from other apps on Android) and the **Meal plan** page (planning Meals, and the Pantry of ingredients and household items); Households (invited by email; owner and members; several per person), with sharing on; the shared AI service (importing a recipe, filling ingredients from a method, a Meal's ingredients from a link) and food preferences | Shared with girlfriend |
| 4b | **Shopping:** food shops linked to Meals and following their ingredients, with more added from the Pantry or typed, each Household's Essentials and out of stock offered; live updates (Online later). One Shopping list Type replaces List and Shop ([ADR-0050](20-architecture/adr/0050-shopping-list.md)); from 20 November the Meal plan and Shopping are Recipes' Week, Pantry and Shop tabs, and other lists Notes' Lists, a core Type ([ADR-0069](20-architecture/adr/0069-lists-and-recipes-tabs.md)). Saving a recipe idea shared from another app, left from Stage 4 | Shopping together |
| 5 | Gym (with its recovery engine and snapshots), then Goals and the measures registry | The joined-up payoff |
| 6 | **Started 18 November, at Joe's asking ([plan](50-progress/plans/stage-6.md)).** Wardrobe and outfits: garments as photo cards, colours suggested from the photo, outfits and collections, and a week of outfits beside the weather | |
| 7 | **Started before Stage 6 (Joe, 5 November).** The Android app (Capacitor, loading the live site): notifications by FCM, Alerts on time and Alarms, sharing in, and a home-screen widget, Today's Plan. The web version unchanged | Phone alarms can go |
| 7b | **Started 9 November, at Joe's asking ([plan](50-progress/plans/stage-7b.md)).** A Reminder Type (a title, Alerts and a Repeat); Today (was Inbox), Week (was Plan), Plan (was Tasks: Tasks, Events, Reminders, Recurring), Notes with a Thoughts tab; Capture for Thoughts and Reminders; an Item's Reminders renamed Alerts; Labels and sub-tasks gone from Tasks and Events | Reminders without the friction |
| 8 | Cardio with Oura and Health Connect (moved from Stage 7, Joe, 5 November) | |
| 9 | Finance. Probably never built (Joe, 23 December) | |
| Chat | **Started 23 December, at Joe's asking ([plan](50-progress/plans/chat.md)).** An AI chat in Capture's place: making, changing and finding Items, and looking things up on the web; then a Pixel Watch app to speak to it | Say it, and it's done |
| 10 | Capture from outside the app: the capture address, iOS Shortcuts and Siri, email, Android's home-screen shortcut and share target (for recipe ideas, already in Stage 4b, as is an iOS Shortcut for them); what comes in makes a Note ([ADR-0072](20-architecture/adr/0072-notes-in-blocks.md); the widget for typing a Thought went with Thoughts) ([ADR-0028](20-architecture/adr/0028-capture-from-outside-the-app.md)) | Capture without opening LifeOS |

Between pausing v1 (Stage 1) and Stages 4–6, Recipes, Gym and Wardrobe are
unavailable. Agreed: v1 is being wiped
([ADR-0002](20-architecture/adr/0002-start-afresh-port-selectively.md)).

## Where we are

Each stage's working plan, and a record of every pull request, live in
[50-progress](50-progress/). Stages 0, 1 and 2 are done
([Stage 2's plan](50-progress/plans/stage-2.md); its nightly smoke walk is
deferred until the roadmap is complete). Stage 3 is done (Joe, 17 October;
[its plan](50-progress/plans/stage-3.md)): Plan, Events and Google
Calendar, incoming and two-way. Stage 4 is done (Joe, 24 October;
[its plan](50-progress/plans/stage-4.md)): Recipes, the Meal plan and the
Pantry, Households, and import with the AI. **Stage 4b (Shopping) has
started**: [its plan](50-progress/plans/stage-4b.md) is written, and its
specs, drafted with Stage 4's, come first; on 20 November the Meal plan
and Shopping became Recipes' tabs, Shopping's other lists Notes' Lists (until ADR-0072),
and the drawer lost its "Later" pages
([ADR-0069](20-architecture/adr/0069-lists-and-recipes-tabs.md)). **Stage 5 (Gym) has
started** alongside it: [its plan](50-progress/plans/stage-5.md) is
written, its spec (29 October) and design (1 November) agreed by Joe, and
its schema in the database, its calculations in `packages/fitness`, and
its settings, exercise library, templates, workouts, recovery and progression built (1 November); Joe called the Gym complete on 5 November, with Goals and the measures registry still to come. **Stage 7 (the Android app and widgets) has started**, ahead of Stage 6 at Joe's asking (5 November): [its plan](50-progress/plans/stage-7.md) is written, Joe answered its questions (5 November), and he agreed its spec, [the Android app](10-requirements/cross-cutting/android.md), the same day; its decisions (ADR-0061–0064) and its design too; its toolchain is built. **Stage 7b (Today, Reminders and Plan) has started** (9 November): [its plan](50-progress/plans/stage-7b.md) is written with Joe's answers, its design agreed (9 November) and its [spec](10-requirements/cross-cutting/today-reminders-plan.md) agreed (9 November), and its decisions, [ADR-0065](20-architecture/adr/0065-reminders-alerts-and-the-day.md), agreed the same day; its building has begun. **Stage 6 (Wardrobe) has started** (18 November): [its plan](50-progress/plans/stage-6.md) is written, its [spec](10-requirements/modules/wardrobe.md), decisions (ADR-0066–0068) and design agreed (18 and 19 November), its schema in the database, its colour calculations in `packages/wardrobe`, Settings → Wardrobe, its garments, outfits and Week built (19 November), and it shows on Today, Week and Search (20 November). Lists and Shops moved from Stage 3 to Stage 4b, after Recipes (Joe,
14 October); on 17 October Joe set out Recipes, Meal plan and Shopping as
three pages, with one Shopping list Type taking the place of List and Shop
([ADR-0050](20-architecture/adr/0050-shopping-list.md)), and moved Cardio
into the drawer as a blank page (out of it again, until Stage 8, on 20
November). **The Deep look has started** (9 December), alongside the
stages: Joe chose and agreed it on a design canvas, [its
plan](50-progress/plans/deep.md) is written, its decision is
[ADR-0070](20-architecture/adr/0070-visual-direction-deep.md), and the look
is built everywhere, every component brought into it (Joe found some still
in the old look), and the pages' new layouts built (Today as cards, Week's
today, a Recipe's hero, the Recipes and Wardrobe weeks); Joe is using it,
and every page has been reviewed against the canvas (10 December), then
every control given one frosted look, and Today redesigned as Home: any
day, its weather, and the day in sections (11 December); the Today
widget redesigned as Home, Joe agreeing its specs and it built (12
December), out with the Android app's next release; and Week and Plan
replaced by one page, Calendar, of Tasks, Events and Reminders (12
December, [ADR-0071](20-architecture/adr/0071-calendar.md)); and Notes
redesigned without Thoughts and Lists, written in blocks, Joe choosing
its design and it built (13 December,
[ADR-0072](20-architecture/adr/0072-notes-in-blocks.md)). **Chat** has its
[plan](50-progress/plans/chat.md) written, and its
[spec](10-requirements/cross-cutting/chat.md) and
[ADR-0073](20-architecture/adr/0073-chat.md) agreed (23 December), its
design chosen by Joe, and Chat built in Capture's place the same day, with
web search and the Item that is open; Routines, made by saying so, followed on
24 December ([ADR-0074](20-architecture/adr/0074-routines.md)); then the microphone and the watch, photos and planning being built.

Each stage begins by writing its own plan (`50-progress/plans/stage-N.md`,
shaped like the last one) whose first step is the stage's specs, which Joe
agrees before anything is built.

## Open questions

| Question | Settled in |
|---|---|
| Leaving the Household: does "created by" decide ownership, or does the leaver take a copy? ([ADR-0016](20-architecture/adr/0016-sharing-and-visibility.md)) | To confirm |
| The inbound-email service for the capture address: Cloudflare Email Routing or Postmark ([integration setup](40-operations/integration-setup.md#capture-address-email-after-stage-9)) | Stage 10 |
| The open points in [recipes](10-requirements/modules/recipes.md#open-points-for-joe) and [meals](10-requirements/modules/meals.md#open-points-for-joe) | Stage 4 specs |
| A Project Type, if grouping Tasks needs more than Labels | When needed |
| Stage 3's as-built choices: Google Calendar's ([ADR-0047](20-architecture/adr/0047-google-calendar-sync.md#as-built-16-october-plan-step-9)); two-way, where the later change wins for the whole event rather than field by field ([ADR-0048](20-architecture/adr/0048-google-calendar-two-way.md#as-built-16-october-plan-step-10)); Plan placing Items from what the device holds ([ADR-0049](20-architecture/adr/0049-plans-read.md)) | To confirm |

## Re-checks

| What | When |
|---|---|
| shadcn's default (Base UI or Radix) for new projects | Before starting |
| iOS Web Push notification buttons | Done 10 October 2026: still none ([reminders](10-requirements/cross-cutting/reminders.md#decisions)) |
| Whether Gemini offers a route to the capture address | Done 10 October 2026: none ([capture](10-requirements/cross-cutting/capture.md#where-capture-comes-from)); again before Stage 10 |
| Oura API access | Before Stage 8 |
| Open Banking aggregators' personal-use availability | Before Stage 9 |

## Later opportunities

Each is a later stage's decision; listed so nothing closes the door on them.

- **Readiness-aware gym planning** — the Gym's recovery engine plus Oura's
  readiness: "you're recovered for push, not legs", offered as a suggestion
  on Home.
- **Weather** — an Integration for run planning. A day's forecast comes
  to Wardrobe's Week tab in Stage 6, and beside Home's title (11 December); outfit suggestions from it aren't
  wanted (Joe, 18 November).
- **Nutrition** — the Pantry can carry nutrition data later
  (e.g. Open Food Facts), so meals have macros and a goal like "140 g protein
  a day" becomes measurable.
- **Online shopping** — once Shopping's Online tab (Joe, 24 October), its place now to settle (Recipes' Shop holds food): items I
  want to buy online, watched for price drops, with a notification when one
  falls; and a wishlist of clothes, not in Wardrobe (Joe, 18 November)
  ([Stage 4b plan](50-progress/plans/stage-4b.md#joes-answers-24-october)).
- **Plan my week** — v1's "help me decide what to eat", widened: an AI that
  plans dinners around gym days, Saturday's shop, events out and recipes not
  cooked lately, within food preferences.
- **A LifeOS MCP server** on the published layer.
- **Location Alerts** and a **Place** Type ("near Tesco").
