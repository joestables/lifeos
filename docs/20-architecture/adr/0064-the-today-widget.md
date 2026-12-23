# ADR-0064: The Today widget

**Status:** Provisionally agreed · 2026-11-05 (Joe)

**Amended:** 2026-11-11 by [ADR-0065](0065-reminders-alerts-and-the-day.md) (Stage 7b, step 10a): the cards are Today's list rather than Plan's day (TDY-006 1): overdue Tasks first, then the day from Anytime to Evening, every Type Today shows (Week's hidden Types are Week's alone), a Reminder on each day an Alert of mine falls at its first time that day. `src/lib/today-widget.ts` makes them from `todayList`, and `core.device_plan` from `core_private.today_cards`; `ends` also says when a Reminder's last Alert of the day and a Meal's part of the day are gone (since 14 November the widget mutes no Meal, as Today fades none, and `src/lib/today-widget.ts` gives a Meal none). A change to anything dated before today tells the phone to look, as overdue Tasks and those left from an earlier day are on it. From 0.1.13 the date opens `/today` and "+" `/week?add=1` (TDY-006 2); `/plan?add=1`, which earlier versions open, goes to Week.

**Amended:** 2026-12-12, provisionally agreed (Joe: "Agree, go ahead and build it"; the [Deep plan](../../50-progress/plans/deep.md) step 6): the widget redesigned from scratch as Home made small, "Home, in your pocket" (Joe, 12 December; [WID-002](../../10-requirements/cross-cutting/android.md#wid-002--todays-home-on-the-home-screen)). What follows replaces the cards and their look; the two writers, the look-again message, the store on the phone and the links stay.

- **What the phone keeps** for today and tomorrow is Home's day: its sections in order (Schedule, Tasks, Outfit, Meals, Workout), each with what its heading says ("1 of 3 done", "2 left", the outfit's name), and each row its id, Type, colour, lead (`tile`, `ring` or `photo`), title, Home's detail line (and whether it is red, overdue), whether it is done, when it is gone (`ends`), and, for Schedule, when it comes (`at`: an Event's start, a Reminder's next Alert). The phone works out the next one and "In 50 min" as it draws, so counting needs nothing fetched.
- **Two writers, as before.** `src/lib/today-widget.ts` makes the day from Home's own functions (`todayCards`, and the detail lines Home's sections say, moved into `src/lib` so both use them); `core_private.today_cards` answers the same shape for `device-plan`, its database tests using the unit tests' examples. The morning digest reads the same rows and says the same counts.
  - The trade-off: the detail lines (an Event's place, a garment's colour and brand, a Workout's exercises and sets) are written twice, in TypeScript and SQL, as Stage 7b wrote the day's order twice. One source is possible: Home's sections in a package that `device-plan` runs in Deno. That is a larger move, as Home's functions lean on the app's data layer, so it isn't proposed now.
- **Photos.** A garment's or a Recipe's row carries its small copy's path and a link to it that lasts 7 days (the app's own; `device-plan` signs one). The phone fetches each once, keeps it by its path (a photo's file never changes, [ADR-0052](0052-food-in-the-database.md)), rounds it, and drops it once it is on neither day. Without a photo, the row has its Type's tile, as on Home.
- **The weather.** The phone asks Open-Meteo itself for the Wardrobe's place, as the app does ([ADR-0068](0068-weather.md): no key, only the place's coordinates sent), when it fetches the cards (a look, opening, midnight, the half-hourly update), and keeps the two days' forecast. The place comes with the cards. The skies are vector drawables made from WeatherIcon's drawings and the `--weather-*` tokens, and `tokens:check` fails if they drift.
- **Ticking a Task.** A tap on its ring ticks or unticks it in the phone's copy and redraws at once, then a worker sends it, with the device's secret, to `notification-action` (a new `tick` for an Item, which checks the device's person may change it, as `core.set_status` does), tried again until there is signal. The change on the server sends the usual look, so the widget then shows the server's state.
- **Counting down.** An alarm redraws the widget each minute in the hour before what comes next, and every five minutes before that. None is set when nothing is still to come today.
- **Sizes.** Glance's responsive sizes: 4 × 3 and up (the top and every section), 4 × 2 (done and gone rows left out), 2 × 2 (the date and "+", rows with their lead, title and time).
- **Within what a widget can draw:** the surface is `--popover` without its blur, with the `--hairline` edge; the list's foot fades by a gradient picture from clear to the surface over it, as a widget can't fade by opacity; every word is a picture in Inter (`WidgetText.kt`), sized in dp.

## Context

[WID-002](../../10-requirements/cross-cutting/android.md#wid-002--todays-home-on-the-home-screen)
(agreed 5 November) puts today's Plan on the Android home screen: the
day's cards in Plan's order, its Types and colours, the Types I show on
Plan; a change on the phone within seconds and one made elsewhere within a
minute or two; the last known with no signal; the new day at midnight;
"+" to add as Plan does; no checkboxes. A widget is native Android UI: it
can't run LifeOS's React code, and it updates while the app is closed.

## Decision

- **Jetpack Glance**, in LifeOS's native plugin
  ([ADR-0061](0061-the-android-app.md)): a resizable widget showing the
  date, "+", and a scrolling list of cards (icon, title, time or "All
  day"; done ones struck through, ended ones muted — amended 14 November,
  Joe: done is struck through, never faded; greyed too since 15 November) or "Nothing planned".
- **What it shows is kept on the phone**, as today's and tomorrow's cards,
  so it shows without signal and turns to the new day at midnight with
  nothing to fetch.
- **Two sources write it:**
  - **The app**, whenever what's on today or tomorrow changes on the
    phone, hands the native side the cards as Plan works them out
    (`src/lib/plan.ts`, [ADR-0049](0049-plans-read.md)); within seconds
    (from 23 December, once the page the app opened on is drawn),
    offline too.
  - **The server**, for a change made elsewhere: a change to a Schedulable
    Item on today or tomorrow marks the Android devices of everyone who
    can read it, and the minute run sends each a "look again" data message
    (as for Reminders, [ADR-0063](0063-notifications-on-the-android-app.md));
    the native side asks `device-plan`, with the device's secret, for the
    two days' cards.
  
  A refresh every 30 minutes (the least Android allows) and on opening
  the app catch anything missed.
- **`device-plan` reads as `core.plan_items` does** for the device's
  person: the same Items, days and hidden Types (`core.people`), through a
  private function that checks the secret and the visibility rule, and
  orders the cards by Plan's rules, so the widget orders nothing itself.
  Database tests check its order against Plan's examples (PLN-001, PLN-008).
- **Taps open the app** on a path: a card on its Item's (ITM-001), the
  date on `/plan` today, "+" on `/plan` today with its "+" pressed
  (PLN-006).
- **The design system's tokens and icons, generated for Android**: the
  colours a widget uses (Type colours, text, surfaces; dark and light) and
  the Types' Lucide icons are written into Android's resources from
  `tokens.md`'s values and `TYPE_ICONS`, and `tokens:check` fails if they
  drift. A Widgets section in the design system comes first (step 3).

## Consequences

- Plan's order is written twice, in TypeScript on the device and in SQL
  for `device-plan`, as `core.plan_items` already repeats Plan's days.
  Database tests hold the SQL to the spec; a change to Plan's order
  changes both, in the same pull request.
- "Look again" messages for the widget and for Reminders share one mark
  per device, so a busy minute sends one message.
- A card's text is Plan's own; the widget adds no detail (an Event's
  place, a due date) to keep it to a glance. (Until the amendment of 12 December, which gives each row
  Home's detail line.)

## As built (6 November, Stage 7 step 10)

- **Glance 1.1.1** (`TodayWidget.kt`), with Compose's compiler plugin for
  Kotlin 2.2.21. What it shows is kept as JSON on the phone
  (`PlanStore.kt`), read each time it draws, with a stamp in its Glance
  state bumped whenever they change so a running widget redraws: each day's cards as `src/lib/today-widget.ts` makes
  them (id, Type, colour, title, Plan's time, done, when an Event ends);
  `core.device_plan` answers the same shape, and its database tests use
  the unit tests' examples.
- **Written by the app** (`TodayWidgetFeed`, mounted in the app only)
  whenever the two days' cards change on the phone; **fetched** from
  `device-plan` with the Reminders, by the same worker, on a look, on
  opening, at midnight and with Android's half-hourly update. The look
  shares the Reminders' mark: statement triggers on `core.items` (made,
  changed or deleted near today, for everyone who can read it) and on
  `core.people` (the Types shown on Plan, or the timezone).
- **Taps** open joestables.uk links in the app: a card `/item/<id>`, the
  date `/plan`, "+" `/plan?add=1`: Plan with its own "+" open on today,
  whether or not Plan was already open. An Add list on the widget itself
  was tried (0.1.8–0.1.10, Joe, 7 November): a Glance callback flipping it
  in the widget's Glance state, the Types handed over by the app, first as
  a scrolling list, then as a grid; on Joe's phone it never showed its
  Types, so, as he chose, "+" went back to opening Plan's (0.1.11). A link that opens the app from closed goes
  to its page as a notification's tap does, by the `appUrlOpen` Capacitor
  keeps for the page; not by its launch URL as well, which made it go
  twice and again on every reload (0.1.12).
- **Within what a widget can draw:** a done or ended card's text and icon
  are muted and struck through, as Android widgets can't fade by opacity;
  the hairline edge is a 1dp ring of `--hairline` behind the card fill;
  LifeOS's font (Joe, 6 November): the date and notes as small TextView
  layouts (`res/layout/widget_*.xml`) through Glance's `AndroidRemoteViews`,
  as Glance draws text only in the phone's fonts; inside the scrolling list,
  where those layouts don't show (0.1.9's Add list was empty), the words
  are drawn as pictures in the font at the phone's density
  (`WidgetText.kt`), cut to the room they have, in white, tinted where
  they show by the theme's colour, so they follow the phone from dark to
  light. The day is the phone's. A card's title is the
  Item's title, else its first line of body as written.
- Signed out (no device), it says "Sign in to LifeOS" and opens the app.

## As built (12 December, the Deep plan step 6)

The amendment of 12 December, as built:
- **The day's shape.** Each day keeps its `cards` (for the morning digest and APKs before 0.2) and adds `sections`, each `{ key, aside, rows }`; a row carries its `starts` (an Event's at a time) and its Reminder's `alerts`, not one `at`. The phone counts the headings ("1 of 3 done", "2 left", "1 of 2 eaten") and works out what comes next as it draws (`WidgetDay.kt`), so a tick or the time changes them with nothing fetched; `aside` is only the Outfit's name, or "3 garments". The morning digest still reads the cards, and says what it said.
- **Two writers:** `src/lib/today-widget.ts` (`widgetSections`), with a Task's "when" (`taskWhen`, `src/lib/tasks.ts`) and a Workout's line (`workoutLine`, `src/lib/gym.ts`) moved out of the app's rows so both use them; and `core_private.today_sections`, built on `today_cards`' order, which `core.device_plan` returns with the Wardrobe's place (migration `today_widget_home`, `20261212091156`). A garment's row opens the Wardrobe's Week on its day.
- **Photos:** the plan's top level carries `photos`, a link for each path, the small copy where there is one; `device-plan` signs them for 7 days through Storage's API. The phone keeps each as the 32dp lead it draws, cut square and rounded (`PhotoStore.kt`), and lets go of those on neither day.
- **The weather:** fetched after the day is saved (`MediaWorker`, with the photos), at most every half hour unless the place changes (`WeatherStore.kt`). The skies are drawables written by `scripts/android-weather-icons.mjs` from WeatherIcon's drawing, in `lifeos_weather_*` colours that `tokens:check` holds to the tokens.
- **Ticking a Task:** `notification-action` takes `{ device, secret, item, done }`; `core.item_for_tick` and `core.tick_item` tick it as a Done press does (`act_on`, so a repeating Task moves on) or untick it, only a Task in a Space of the device's person. The phone keeps the tick over its copy until the server has it (`TickWorker`), then fetches the day.
- **Counting down:** a non-waking exact alarm (`Countdown`) at the next of: the next one's minute changing in its last hour, five minutes on before that, and anything starting, ending or having an Alert go off.
- **Sizes** by Glance's exact size: under 200dp wide is 2 × 2 (the date over "Today" and "+", no weather; no headings, rows their lead, title and time, without what's done or gone); under 170dp high leaves out what's done or gone, unless that is all there is.
- **What a widget can draw:** a done row's lead is faded by colours at 55% (`lifeos_t_*_tint_faded`, `lifeos_t_*_text_faded`, held by `tokens:check`), and a photo faded in its picture; the tints, the surface and the fade are shapes in colour resources, as a translucent colour can't tint a shape on every Android.
- **Fixed in 0.2.1** (Joe's phone, 12 December): a Task's ring drew filled, as Android fills a tinted shape that has no fill of its own, so it is a vector drawing; and "Today" drew nothing as a TextView under the date, so it is a picture, as the list's words are.
- **Fixed in 0.2.2** (Joe's phone, 12 December): "Today" still drew nothing under the date as the second picture in a pressable column, and cut the date short, so the date and "Today" sit in a pressable box round a plain column; the words were bigger than the canvas's, as they followed Android's font size, so every word is a picture sized in dp, the date and the weather too (no TextView layouts are left); and the rest is held to the canvas's measures: row titles 14px, the words 2px further in, a 7px gap in a heading, a 17px done tick, and at 2 × 2 the canvas's rows (lead, title and time) without headings.
