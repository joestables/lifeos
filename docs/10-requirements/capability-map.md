# Capability map

*Every capability → its owner and stage. Drawn from the decisions so far; the
specs that detail each one are written at the start of its stage. Items
marked "candidate" are candidate requirements for that spec, not designs.*

Owner: **core**, a **Module** (`shopping`, `food`, `fitness`, `goals`,
`wardrobe`, `health`, `finance`) or an **Integration**. Page: the drawer page
(View) or Screen it lives on.

| Capability | Owner | Page / Screen | Stage | Spec |
|---|---|---|---|---|
| Sign up and sign in with Google; a Personal Space for everyone | core | — | 1 | [spaces-and-sharing](cross-cutting/spaces-and-sharing.md) |
| Design system: tokens and shared components | core | — | 1 | [design system](../30-design/README.md) |
| Navigation drawer | core | — | 1 | [ADR-0026](../20-architecture/adr/0026-navigation-drawer.md) |
| Quick capture in the app, until Chat (23 December) (a Note; a Thought until 13 December; from Stage 7b, Capture) | core | Capture Screen | 2, 7b | [capture](cross-cutting/capture.md) |
| Notes: one page, searched, sorted, filtered by Labels, pinned; written in blocks, with formatting, photos and links by their title | core | Notes | 2, Deep | [notes](views/notes.md) |
| Tasks: do-on and due, star, Someday, repeating | core | Calendar, Home | 2, 7b | [tasks](views/plan.md) |
| Home: a day (today unless I go to another), its weather, and overdue Tasks | core | Home | 2, 7b | [home](views/home.md) |
| Alerts by Web Push; Done/Snooze actions, overdue nudges, morning digest | core | — | 2 | [alerts](cross-cutting/reminders.md) |
| Opening an Item; delete and recover; convert; Labels on Notes (Thoughts until 13 December, Tasks and Events until Stage 7b) | core | Each page; Settings | 2 | [items](cross-cutting/items.md) |
| Colour by Type; the app icon | core | — | 2 | [ADR-0043](../20-architecture/adr/0043-colour-by-type.md), [design system](../30-design/README.md) |
| Search (full-text) | core | Search Screen | 2 | [search](cross-cutting/search.md) |
| Offline writes (data layer and write queue) | core | — | 1 | [offline](cross-cutting/offline.md) |
| Activity log: changes to items and links | core | — | 1 | [ADR-0030](../20-architecture/adr/0030-activity-log-by-triggers.md) |
| Calendar: Tasks, Events and Reminders on their days, a month, an agenda, dragged onto a day; Unscheduled; Recurring (Week and Plan until 12 December) | core | Calendar | 3, 7b, Deep | [calendar](views/calendar.md) |
| Events, repeating Events, Tasks for an Event | core | Calendar | 3 | [events](cross-cutting/events.md) |
| Google Calendar: incoming only or two-way per calendar; a shared Event in every member's calendar | Integration | Settings | 3 | [integrations](cross-cutting/integrations.md#google-calendar) |
| Recipes, Variations, ideas, cook log | `food` | Recipes | 4 | [recipes](modules/recipes.md) |
| Meal planning; the Pantry | `food` | Recipes' Week and Pantry (Meals on Home too) | 4 | [meals](modules/meals.md) |
| Shared AI service; food preferences | core | — | 4 | — |
| Households: create, invite by email, accept, owner and members, several per person; sharing on | core | Settings | 4 | [spaces-and-sharing](cross-cutting/spaces-and-sharing.md) |
| Food shops, Essentials, live updates | `shopping` | Recipes' Shop | 4b | [meals](modules/meals.md#shopping) |
| Ingredients to shopping lists | `food`, `shopping` | Recipes' Week and Shop | 4b | [meals](modules/meals.md#shopping) |
| Online: items watched for price drops, with alerts | `shopping` | Recipes' Shop | Later | [roadmap](../roadmap.md#later-opportunities) |
| Gym: exercises, templates, workouts, the recovery engine, progression | `fitness` | Gym | 5 | [gym](modules/gym.md) |
| Goals and the measures registry | `goals` | Goals | 5 | — |
| Wardrobe and outfits | `wardrobe` | Wardrobe | 6 | — |
| The Android app (Capacitor): sign-in, notifications by FCM, sharing in; the web unchanged | core | — | 7 | [the Android app](cross-cutting/android.md) |
| Alerts on time, and Alarms (Android app) | core | — | 7 | [alerts](cross-cutting/reminders.md#rem-010--on-time-on-the-android-app) |
| Reminders as a Type; an Item's Reminders renamed Alerts | core | Home, Calendar | 7b | [today, reminders and plan](cross-cutting/today-reminders-plan.md) |
| Today (replacing Inbox; Home since 11 December), Week (Plan renamed) and Plan (Tasks, Events, Reminders, Recurring), Calendar since 12 December | core | Home, Calendar | 7b | [today, reminders and plan](cross-cutting/today-reminders-plan.md) |
| Capture as one smart line (until Chat, 23 December): Notes (Thoughts until 13 December) and Reminders, times understood | core | Capture Screen | 7b | [capture](cross-cutting/capture.md#new-002--one-smart-line) |
| Chat, in Capture's place: making, changing and finding Items by saying so; looking things up on the web; a Recipe changed into a new Variation; a team's fixtures, live and checked | core | Chat Screen | Chat | [chat](cross-cutting/chat.md) |
| Routines: checks Chat makes again and again, made by saying so (draft) | core | Chat Screen | Chat | [routines](cross-cutting/routines.md) |
| Chat on a Pixel Watch, by voice | core | Watch | After Chat | [plan](../50-progress/plans/chat.md#the-watch) |
| A home-screen widget on Android: today's Home | core | Android home screen | 7 | [the Android app](cross-cutting/android.md#wid-002--todays-home-on-the-home-screen) |
| Health Connect | Integration | — | 8 | [integrations](cross-cutting/integrations.md) |
| Cardio, with Oura and Health Connect (in the drawer once built) | `fitness`, Integration | Cardio | 8 | — |
| Finance (probably never built: Joe, 23 December) | `finance` | Finance | 9 | — |
| Capture from outside the app: capture address, Siri, email, Android shortcut and share | core | Settings (address) | 10 | [capture](cross-cutting/capture.md#deferred-to-stage-10) |
| Export of everything you can see, as JSON | core | — | — | — |
| LifeOS MCP server | core | — | Later | — |
| Settings: notifications and devices, Alert defaults, default time, digest time, Labels, Recently deleted (Stage 2); reference data (with its Module); the capture address (Stage 10) | core | Settings Screen | 2 | [alerts](cross-cutting/reminders.md), [items](cross-cutting/items.md) |
