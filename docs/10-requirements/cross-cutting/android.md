# The Android app and widgets

*Stage 7 ([plan](../../50-progress/plans/stage-7.md)). The decisions come
first, then the requirements (drafted 5 November, from Joe's answers that
day, and his answers to its open points), then the Thought widget, which
went with Thoughts. How it is built: ADR-0061–0064 (Provisionally agreed).*

> **Changed in Stage 7b** (spec agreed 9 November): the Today widget shows what the Today page shows (TDY-006 1, step 10a, WID-002 1 below), and from 0.1.13 its date opens Today (TDY-006 2, step 10c). [Today, Reminders and Plan](today-reminders-plan.md).\n>\n> **Redesigned with Home** (agreed and built 12 December, [Deep plan](../../50-progress/plans/deep.md) step 6): WID-002 is today's Home in its sections, and a Task's ring ticks it.

> **On trial** (25 December): the app feels slow beside the installed web app, by its web view. [ADR-0076](../../20-architecture/adr/0076-the-android-app-in-chrome.md) (Proposed) would have Chrome show LifeOS in it; a trial app waits for Joe. Nothing below changes until then.

## Decisions

- **LifeOS on Joe's Android phone becomes an app** (Capacitor,
  [ADR-0034](../../20-architecture/adr/0034-stack.md)), installed from an
  APK, not from Google Play. On his phone it takes the installed web app's
  place.
- **It loads the live site** (Joe, 5 November), so every deploy reaches
  the phone at once, as it does now. Offline, it works as the installed
  web app does ([offline](offline.md)).
- **The web version is unchanged.** A computer, an iPhone, and the
  installed web app on any Android phone keep the website, its share
  target, its service worker and Web Push. The Android app differs only
  where it must:

  | | The web | The Android app |
  |---|---|---|
  | Signing in, connecting Google Calendar | In the page | In the phone's browser, then back to the app |
  | Notifications | Web Push | Firebase Cloud Messaging (FCM) |
  | On time | Within the minute run | Set on the phone, to the minute ([reminders](reminders.md#rem-010--on-time-on-the-android-app)) |
  | Alarms | None | An Alert marked Alarm rings ([REM-011](reminders.md#rem-011--an-alarm)) |
  | Sharing into LifeOS | The manifest's share target | Android's share sheet, the same `/share` |
  | Widgets | None | Today, the day's Home |

- **One widget: Today**, the day's Home, with "+" to add to it as
  Calendar's Add does (Joe, 5 November; Calendar from 12 December). No others. A widget for capturing a Thought,
  [deferred](#withdrawn), went with Thoughts (ADR-0072).
- **A widget shows what the phone holds**; it doesn't run LifeOS's own
  code. The app keeps what Home shows today on the phone whenever it changes,
  and a message from the server says when something changed elsewhere.
- **Widgets follow the design system**: its tokens and Type colours, dark
  and light with the phone ([design system](../../30-design/README.md)).
- **Health Connect is Stage 8's**, with Cardio, where it is first used
  (Joe, 5 November).

## Requirements

*Stage 7, agreed by Joe on 5 November. Statuses: proposed → agreed → built → verified. What the browser
tests can't reach is verified by Joe on his phone.*

### AND-001 — Install and update the app

**As** Joe, **I want** LifeOS as an app on my Android phone, kept up to
date without reinstalling, **so that** it can do what the web app can't.
Priority: Must · Status: built (step 5; Joe checks it on his phone)

Acceptance criteria
1. Given the APK, when I install it, then LifeOS is on my home screen with
   its icon, opens on Home, and shows as "LifeOS".
2. Given a change is deployed, then the app has it the next time it opens,
   as the web app does now; only a change to the app's own native parts
   needs a new APK, and the app says when one is ready to install.
3. Given I installed the app, then I can remove the installed web app
   from the phone and lose nothing: my data is on the server and the app
   fetches it.

### AND-002 — Sign in, and connect Google Calendar

**As** Joe, **I want** to sign in to the app and connect Google Calendar
there, **so that** it works as the web does.
Priority: Must · Status: built (step 6; Joe checks it on his phone)

Acceptance criteria
1. Given I'm signed out, when I choose Sign in with Google, then the
   phone's browser opens Google's sign-in and, once I've chosen my
   account, brings me back to the app signed in.
2. Given I'm signed in, then I stay signed in as I do on the web, until I
   sign out.
3. Given Settings → Google Calendar, when I connect it, then the same
   browser-and-back happens, and Calendar shows as connected.
4. Given I cancel in the browser, then I'm back in the app where I was,
   nothing changed.

### AND-003 — Like the web app, on the phone

**As** Joe, **I want** the app to behave like an Android app, **so that**
nothing about it feels like a web page.
Priority: Must · Status: built (step 5; Joe checks it on his phone)

Acceptance criteria
1. Given no signal, when I open the app, then it shows what it held and
   takes writes, sent when the signal returns
   ([OFF-*](offline.md)).
2. Given a popup, Sheet or menu is open, when I press Back, then it
   closes; otherwise Back goes to the page before, and from the first
   page it leaves the app.
3. Given a LifeOS link (joestables.uk) opened from another app, then it
   opens in the app, on that page.
4. Given the status bar and the gesture bar, then the app's pages sit
   between them, in the theme's colours, dark and light.
5. Given Cooking, then the screen stays awake as it does on the web
   ([ADR-0056](../../20-architecture/adr/0056-cooking-on-the-device.md)).
6. Given the phone's font size, then text is the size it is in the web
   app in Chrome, not scaled again (Joe, 5 November, after using 0.1.0).

### AND-004 — Share into LifeOS from the app

**As** Joe, **I want** LifeOS in the share sheet when it's the app, **so
that** saving a recipe idea works as before
([RCP-003](../modules/recipes.md#rcp-003--save-an-idea-from-another-app)).
Priority: Must · Status: built (Stage 7, step 9; Joe checks it on his phone)

Acceptance criteria
1. Given I share a link from TikTok, Instagram or a web page to LifeOS,
   then RCP-003's criteria hold: an Idea kept at once, "Saved as an idea",
   back to the app I shared from; a link saved before named, with Open; no
   signal, kept and sent later.
2. Given the app is installed, then LifeOS appears once in the share
   sheet.

### AND-005 — The web stays as it is

**As** Joe, **I want** the computer, the iPhone and the web app unchanged
by the Android app, **so that** nothing I or my girlfriend use breaks.
Priority: Must · Status: agreed

Acceptance criteria
1. Given the website, the installed web app on an iPhone or Android, or a
   computer, then sign-in, Web Push notifications with their buttons, the
   share target and offline work exactly as before, and every browser and
   screenshot test passes unchanged.
2. Given code only the Android app uses, then the web never runs it.

### WID-002 — Today's Home on the home screen

**As** Joe, **I want** today's Home on my home screen, **so that** I see
my day as Home has it without opening anything.
Priority: Must · Status: agreed (redesigned from scratch with Home,
Joe, 12 December, and built the same day, Deep plan step 6: "Home, in your pocket" from the
[widget canvas](https://claude.ai/artifact/VEzjrjkNPKMyDZxo83TMt7),
private to Joe; built before as a list of cards, Stage 7 step 10)

Acceptance criteria
1. Given the widget, then its top is today's date ("Fri 11 Dec") over
   "Today", the day's weather beside them as Home has it (TDY-008: the
   sky in colour, the high bold over the low; nothing without a
   forecast), and "+" at the right.
2. Given today's Home (TDY-006), then the widget shows it in Home's
   sections, in Home's order, each hidden when empty: **Schedule** ("1 of
   3 done"), **Tasks** ("2 left"), **Outfit** (the outfit's name, "3
   garments"), **Meals** ("1 of 2 eaten") and **Workout**; each a small
   heading, its Type's icon in its colour and its count on the right,
   over its rows (TDY-002).
3. Given a row, then it is Home's row made small: a lead (its Type's
   tile, a Task's ring, a garment's or a Recipe's photo), its title and
   Home's one detail line ("13:30–14:00 · Smile Clinic", a Reminder's
   Alert times, "Due Wed 9 Dec" in red when overdue, "Navy · Uniqlo",
   "Dinner · 45 min", "5 exercises · 15 sets").
4. Given something done, an Event ended or a Reminder whose Alerts have
   all gone off, then a green tick on its lead's corner, the lead faded
   and the title quieter; a ticked Task struck through, as on Home
   (TDY-003).
5. Given an Event or a Reminder still to come today, or an Event going
   on, then the next one's row is tinted, saying how long until it ("In
   50 min", "In 2 h 10 min") or "Now", as on Home (TDY-002 2); it keeps
   counting: redrawn each minute in the hour before it and every five
   minutes before that (with the phone asleep, Android may hold a redraw
   until it wakes).
6. Given I tap a Task's ring, then the Task is ticked done, or unticked,
   on the widget at once, offline too; it reaches LifeOS when the phone
   has signal, and Home and my other devices show it as any change made
   elsewhere (5). Tapping the rest of the row opens the Task.
7. Given more than fits, then the list scrolls inside the widget, the
   last row fading into its foot.
8. Given a small widget (4 × 2, or less), then the rows done or gone are
   left out, so it starts with what's still to come; the headings keep
   their counts (and when everything is done, it shows everything). At
   2 × 2 the top is the date over "Today" and "+", without the weather,
   no headings and no rows done or gone, and each row its lead, title
   and time.
9. Given nothing today, then it says "Nothing today", with "Tap + to add
   something", under the top.
10. Given I tap a row, then the app opens on its Item (ITM-001), and a
    garment's on the day's clothes; given I tap the date or "Today", then
    Home opens (TDY-006 2); given I tap "+", then Calendar opens with Add
    open on today (CAL-008 3), whether or not it was open; saving puts
    the new Item on the widget at once.
11. Given I change something on the phone, then the widget shows it
    within seconds; given it changes elsewhere (on my computer, by my
    girlfriend, from Google Calendar), then within a minute or two while
    the phone has signal; at midnight it moves to the new day.
12. Given no signal, then it shows what the phone last held, its photos
    and weather too.
13. Given the widget's size, then I can make it smaller or larger on the
    home screen (4 × 3 to start; 4 × 2, 4 × 4 and 2 × 2 at least).
14. Given I'm signed out, then it says "Sign in to LifeOS" and opens the
    app.

## Joe's answers (5 November)

To the open points drafted with the spec:

1. A Task from the capture widget: no longer applies, with WID-001
   deferred.
2. Adding from the Today widget: yes, with "+" (WID-002 10). It does what
   Plan's "+" does for today (PLN-006), not capture, so it can add any
   Schedulable Type.
3. Ticking from the Today widget: as on the web, no checkbox (WID-002 9
   then). Changed on 12 December: Home's Tasks have their ring, so the
   widget's tick them (WID-002 6).

## Withdrawn

Joe, 5 November: he may change how Thoughts work, so the widget for
capturing one waited until he had. On 13 December Thoughts went
([ADR-0072](../../20-architecture/adr/0072-notes-in-blocks.md)), and
Capture was to become an AI chat (it did on 23 December: [Chat](chat.md)), so it is withdrawn; kept as drafted.

### WID-001 — Capture a thought from the home screen

**As** Joe, **I want** a widget that captures a Thought, **so that** a
thought is out of my head without finding the app first.
Priority: Must · Status: withdrawn (deferred 5 November; Thoughts went 13 December)

Acceptance criteria
1. Given the widget on my home screen, then it is a single bar reading
   "Capture a thought", with LifeOS's icon.
2. Given I tap it, then capture opens straight away with the keyboard up,
   as Capture in the app: one line, a Thought, or a Reminder with a time in
   it (NEW-002), Labels for a Thought (NEW-006).
3. Given I save, then the Thought (or Reminder) is kept, offline too, "Thought
   saved" shows, and I'm back on the home screen. Closing without saving
   also goes back to the home screen.
4. Given I'm signed out, then tapping it signs me in first and then opens
   capture.
