# Pull requests

Newest first. Each entry is added in its own pull request.

## [#135](https://github.com/joestables/lifeos/pull/135) — The menu button is easier to press

Branch `claude/pensive-thompson-gc36t8` · 2026-12-26 · Joe: "increasing the touch register area of the hamburger menu"

**What it did**
- By touch, the phone's menu button takes the top bar's whole left corner (94 ×
  64px) where only its 44px circle did: a tap in the 10px round it, or just to
  its right, did nothing. It looks the same, and a mouse finds it as before
  ([components](../30-design/components.md)).
- The site's change, so the website, the installed web app, the Android app and
  its trial in Chrome all have it, with no new APK.

**Verified**
- A browser test taps the corner's edges and just outside them; the unit,
  browser and screenshot tests, no screenshot changed.

## [#134](https://github.com/joestables/lifeos/pull/134) — A trial of the Android app in Chrome

Branch `claude/pensive-thompson-gc36t8` · 2026-12-25 · [Stage 7](plans/stage-7.md), step 12 · Joe: only the Android app "feels slow and sluggish"

**What it did**
- **Looked for why**: the same page takes nearly the same work as the web and as
  the app, so it is the app's web view, by elimination
  ([non-functional](../10-requirements/non-functional.md#performance)).
- **[ADR-0076](../20-architecture/adr/0076-the-android-app-in-chrome.md)**, Proposed: Chrome shows
  LifeOS in the app, what is native staying native.
- **A trial app** (`android/chrome`) that sits beside the real one, with two
  icons: LifeOS in Chrome, and a test of the link between page and app
  (`/link-test.html`, which holds nothing of anyone's). `assetlinks.json` names it.
  The Android workflow releases it with `chrome_trial`.
- The real app and the website are unchanged.

**Verified**
- Kotlin unit tests, lint and a debug build, in a cloud session for the first
  time; the page's side by browser tests, with a stand-in for the app.
- Not on a phone: that is what the trial is for.

## [#133](https://github.com/joestables/lifeos/pull/133) — Chat: read through for faults

Branch `claude/blissful-galileo-ygnuhn` · 2026-12-24 · [Chat](plans/chat.md), step 8

Every line of Chat, Routines, photos, planning and the microphone, and the live
logs, read for faults before Joe tries the watch. Each was shown by a failing
test before it was fixed.

**What it did**
- **Repeating Reminders would have stopped in February**: the nightly run was
  refused each night, as its role couldn't work out an Alert's time. Granted
  (migration `nightly_series_alerts`).
- **Chat's server** (`chat-faults.test.ts`): my own timezone, never a
  Household member's; several drafts, routines or lists in one message, each
  with its own button; nothing made twice when the model tries again; a
  question beside a request answered; what waits answered in my own words
  (`answer_waiting`); repeats that begin in the past, end before they start, or
  are yearly; an Event's end, a Task's deadline and a Meal's slot changed;
  leftovers deleted with their Meal; a shop's lines not added twice; one time
  limit for a whole turn.
- **The app** (`chat-faults.spec.ts`): a failed message stays, New chat stays
  new, an answer comes after Chat was closed, a photo is never left behind,
  what I correct while speaking is kept, no Undo that only half undoes.
- **When to be reminded** (Joe, 25 December: "reminders 1 hour before and at
  kick off time" gave the usual 30 minutes, and Chat didn't say so): Events,
  matches and Tasks take the Alerts I ask for, made or changed
  (`chat-alerts.test.ts`), and any part of a message that can't be done is
  always said. A repeat whose usual Alert I took off no longer gives it to
  those to come (migration `series_own_alerts`), in New event and New task too.
- **A busy minute is waited out**: the free model answers about 15 requests a
  minute, and Chat gave up at once past that; it now waits as long as Google
  says, and never calls it the day's quota.
- **From the real model's answers**: a recipe pasted in is kept as given; an
  alarm or link from the message before a question counts; the AI out of quota
  partway keeps what was done; an Event's new end shows on its card.
- **Routines**: a team with no live list is refused as it is made; any failure
  to run is tried again and told of in the same way.

**Verified**
- Unit, database and browser tests; every write and its Undo on a real
  database with the app's own rules.
- 49 example messages asked of the real model with a made-up life; the nightly
  run live, with none refused; and Joe's own message on the live function with a
  throwaway account: 25 matches, each with Alerts 1 hour before and at kick-off.

## [#132](https://github.com/joestables/lifeos/pull/132) — The watch: its spec, and a trial app

Branch `claude/blissful-galileo-ygnuhn` · 2026-12-24 · [Chat](plans/chat.md), steps 11 and 12

**What it did**
- The watch's [spec](../10-requirements/cross-cutting/watch.md) (WCH-001–007) and
  [ADR-0075](../20-architecture/adr/0075-the-watch-app.md), agreed by Joe.
- **A trial app** for his watch (`android/wear`): how well and how fast it hears,
  on the watch's own screen and inside the app, and whether it reaches LifeOS
  through the phone or by Wi-Fi. No sign-in, and nothing of his in it. The
  Android workflow releases it with `watch_trial`.

**Verified**
- Its words by a Kotlin unit test; the rest is what the trial is for.

## [#131](https://github.com/joestables/lifeos/pull/131) — Chat: the microphone

Branch `claude/blissful-galileo-ygnuhn` · 2026-12-24 · [Chat](plans/chat.md), step 10

**What it did**
- **Speak** in Chat (CHT-012): my words appear in the box as I say them, to
  send or correct, by the device's own recogniser: Android's in the app
  (`Speech.kt`, `RECORD_AUDIO` asked for at the first press), the browser's
  where it has one. An older app, or a browser without, shows none.
- `public/android.json` raised to 0.3.0.

**Verified**
- Unit tests, Kotlin's too; browser tests with a pretend recogniser. A real
  voice on a real phone is Joe's to try.

## [#130](https://github.com/joestables/lifeos/pull/130) — Chat: photos and planning

Branch `claude/blissful-galileo-ygnuhn` · 2026-12-24 · [Chat](plans/chat.md), step 9

**What it did**
- **Run now works** on a Routine's card (ROU-005 2): it always failed, as the
  `ai` function's entry file used a name that wasn't there and wasn't
  type-checked. It is now. The function was deployed with the fix at once.
- **A photo** can go with a message (CHT-010): a poster becomes an Event to
  confirm, a cookbook page a draft recipe. It is kept nowhere.
- **Planning** (CHT-011): dinners from my own Recipes, each with its day, why
  and when I last cooked it; what to wear, from my own garments. Both wait.
- **A busy model** is waited for 40 seconds, not 100: the other is asked, then
  the first once more.
- **The body map** no longer drops a tap made before my muscle groups are read
  (GYM-016 7): the panel opens as they are.

**Verified**
- Unit and browser tests; the real model asked with two made-up photos and a
  made-up life; Run now on the live function with a throwaway account.

## [#129](https://github.com/joestables/lifeos/pull/129) — Chat: fixtures right today, Ideas, and Routines

Branch `claude/blissful-galileo-ygnuhn` · 2026-12-24 · [Chat](plans/chat.md), steps 8 (Joe's first use) and 8a

**What it did**
- **Fixtures are live and checked** (CHT-014): "the next 5 upcoming Arsenal
  games" gave Palace on 26 December, from the Premier League's summer
  announcement; it is on the 27th at 19:00. Matches now come from ESPN's
  schedule, every competition, each checked against the BBC, and are copied
  by the app, not the AI. The fifth is now the FA Cup tie the old list
  couldn't have.
- **Other dates from the web** are looked for in other and recent pages; one
  in doubt says so in amber and is unticked.
- **An idea is an Idea** (CHT-003 4): "a meal idea for beef chow mein" saves
  its name, not a recipe.
- What had to be looked up always waits for my OK, even if the look-up failed.
- **Routines** (ROU-001–006; ADR-0074): "Create a routine to check the Arsenal
  fixtures daily and update in my calendar if there are any changes" shows a
  card with when it runs and what it does by itself, and starts when I say so,
  running once at once. "Routines" lists them, to run, pause or delete. A
  match that moves takes its Event with it, by code alone; a new one is
  offered; one I changed myself is left alone. I'm told only when something
  changed. A run signs in as its person, for that run alone.
- A Note's test that failed now and then no longer does: it waits for the
  editor's own caret timer before it types.

**Verified**
- Unit tests, with the BBC's own markup; walks; and both of Joe's messages
  asked of the real model and the live lists.
- Routines by unit, database and browser tests; signing in as a person on the
  real project with a throwaway account, since deleted. Joe's own sentence
  asked of the live function with it: a Palace put on the 26th moved to the
  27th at 19:00, when made and again by the minute job. The model had also
  turned on adding new matches unasked, so the app now checks my words.

**Left for later**
- An Event isn't moved when its match is, after it is added.
- ESPN's schedule isn't a published service: if it stops, search takes over.

## [#128](https://github.com/joestables/lifeos/pull/128) — Chat, in Capture's place

Branch `claude/blissful-galileo-ygnuhn` · 2026-12-23 · [Chat](plans/chat.md), steps 1–7

**What it did**
- **Chat** at the top right of every page (CHT-001–009, 013; ADR-0073): a
  panel over the page's right on a computer, a sheet on a phone. It makes,
  changes and finds Items, several at once, with Undo; asks first for
  anything big, shared, deleted or from the web; and says only what was done.
- **It knows the Item open**: "make it a bit spicier" on a Recipe writes a new
  Draft Variation of it, the original untouched (`food.write_variation`).
- **The web**, by Tavily and our own guarded fetch: fixtures become Events
  after I confirm them, one already on Calendar left unticked.
- **One conversation on every device** (`core.chat_messages`), a new one after
  24 hours. Plain reminders are read on the device; with no connection a line
  is saved as a Reminder or a Note.
- **Capture is gone**: its popup, `src/app/capture.tsx` and its walks.
- The `ai` function's `chat` and `chat.confirm`, with an allowance of their
  own; the privacy page says what is sent.

**Verified**
- Unit tests of a turn (`chat.test.ts`), database tests (`chat_test`), and
  walks on a computer and a phone (`chat.spec.ts`).
- 18 example messages asked of the real model with a made-up life
  (`chat-check`), which found three faults, since fixed: it said it had added
  Events it hadn't; it copied an address out wrong; it set an Alarm unasked.

**Left for later**
- Photos, planning, the microphone, then the watch.
- Gemini's free limits, to be read in AI Studio and `AI_CHAT_ALLOWANCE` set.

## [#127](https://github.com/joestables/lifeos/pull/127) — Performance: opens at once, draws once

Branch `claude/trusting-cray-tquupk` · 2026-12-23 · Joe: "I want it to feel really snappy"

**What it did**
- **Measured first** (phone-sized Chrome at a quarter speed, with as much as
  Joe's account holds, the old build and the new taken in turn; figures in
  [non-functional](../10-requirements/non-functional.md#performance)).
- **The Notes editor is out of opening**: since Notes became blocks it had
  been sent with every page (a library it shares with Base UI was grouped
  with it), a quarter of all that opening fetched. A browser test holds it
  out; the Notes page loads it ahead of the first Note opened.
- **The opening frame** (new in patterns.md): the wash and the top bar's or
  drawer's glass, from `index.html`, before any code has loaded.
- **Home is drawn once, with my Items in it**: what the device keeps is read
  as the code starts and waited for, rather than Home being drawn empty
  first. The cache is written when data changes, while idle, not at every
  event (ADR-0042, amended).
- **The first page's files and the font are named in `index.html`**, and the
  other pages' code loads once the first is drawn.
- **Less drawn**: the drawer and top bar only when they change; a sent write
  as one change; on a phone, a row's "…" menu only once tapped, and no
  hover actions; a Note's preview only when its body changes; timezone
  sums done once.
- **No blur behind a control in the page on a touch screen** (ADR-0070,
  amended, for Joe to see): each frame of scrolling Recipes takes the
  compositor a third of what it did. `--backdrop-control` puts it back.
- **The Android app** shows the site, so gains all of this with no new APK;
  in it, the Today widget's data now waits for the page to be drawn.
- **Checked and left alone**: the database (reads average 12–35 ms).

**Verified**
- `npm run check`, `npm run build`, and the browser tests in Docker, with
  new walks: the opening frame sits where the app's own top bar or drawer
  does and goes; opening Home fetches no editor; Home shows what the device
  kept before the server answers.
- The design screenshot on a phone, dark, drawn again for the blur: at most
  20 levels of 255 apart, the same to the eye.
- Two walks made sure of themselves, after CI caught each in a race the old
  build has too: a row's menu is waited out before the next is opened
  (TDY-003), and Notes' photos don't meet the service worker (NTE-012).
- Not on a phone itself: the figures are from Chrome slowed to a quarter.
- One walk fails now and then on a busy machine, before this as after (1 in
  32 on the old build): NTE-004 2, the bar over selected text.

**Left for later**
- The APK itself isn't shrunk (R8 is off): it could start a little sooner,
  but only a release build on Joe's phone can show it is safe.
- A page's opening motion (220 ms, its Cards 30 ms apart) is as designed.

## [#126](https://github.com/joestables/lifeos/pull/126) — Notes in blocks, without Thoughts and Lists

Branch `claude/clever-allen-d0sivc` · 2026-12-13 · [The Deep look](plans/deep.md), step 8

**What it did**
- Thought and List are no longer Types (ADR-0072, agreed by Joe): a
  migration deletes every Thought and List for good, with their Labels,
  marks, links, Alerts and history, and drops `core.list_lines` and its
  four functions; the ontology, the generated data model, the app's pages,
  data and tests lose both. ADR-0027 and ADR-0037 are superseded;
  ADR-0028, 0046, 0065 and 0069 amended.
- Capture makes a **Note** from a line without a time, titled with it,
  "Note saved" (NEW-006).
- **The Notes page** (NTE-001–003, 009, 010): no tabs; a SearchField;
  Labels as a DropdownMenu of my Labels, ticked, with a count; Sort by
  Edited, Created or Title, kept in the address; pinned Notes first in
  one masonry; a NoteCard's pin at its top right unpins it, and on a
  computer an unpinned card shows it on hover; New note after Sort on a
  computer, the Fab on a phone. A card shows its first photo, headings,
  dividers, underline and links by their title.
- **The editor in blocks** (NTE-004, 011–013): a Note is blocks, wells
  added with "Add a block", dragged by their grip or moved from its menu;
  bold, italic, underline, two headings, bulleted, numbered and check
  lists, a divider, photos and links from the **FormatBar** (above the
  keyboard on a phone) and, on a computer, the **SelectionBar**. A photo
  is made WebP on the device and kept offline until it can be sent
  (`core.add_image`, `core.remove_image`, a new attachment kind `image`);
  a link pasted shows its page's title, from `link-preview`. The body
  stays Markdown, read by search past its block marks and photos.
- New in components.md: NoteBlock, FormatBar, SelectionBar, LinkCard and
  NotePhoto; DropdownMenu's checkbox items and `anchor`; NoteCard and
  NoteEditor rewritten; the Notes pattern rewritten.
- Every document naming Thoughts or Lists brought up to date: glossary,
  data model, capability map, capture, items, search, reminders, Home,
  Calendar's plan, meals, recipes, the Android app, the design docs.

## [#125](https://github.com/joestables/lifeos/pull/125) — Opened popups as long as what they show

Branch `claude/keen-fermi-vleoud` · 2026-12-13 · [The Deep look](plans/deep.md), step 7e

**What it did**
- An opened Task's, Event's and Reminder's popup is as long as what it
  shows: no longer one height (440px) on a phone, it lengthens with More
  and shortens with Fewer (Joe, 13 December). More, or Fewer, is at its
  foot, always in view, where a new one's Cancel and Save are.
- A Task's Do on, its date and time, is among its essentials, before Due
  and Remind me, new or opened (TSK-001 4, TSK-002 1).
- A Task's, Event's or Reminder's popup stays clear of a phone's status
  and gesture bars, as every other Dialog does: it had dropped them, so a
  long one ran under the status bar with the keyboard up (Joe's
  screenshot). TSK-002 3; the sizes' 440px popup gone from the tokens.

## [#124](https://github.com/joestables/lifeos/pull/124) — The new popup's switch, and dragging on Calendar

Branch `claude/keen-fermi-vleoud` · 2026-12-13 · [The Deep look](plans/deep.md), step 7d

**What it did**
- A new Task, Event or Reminder chooses its Type on a ToggleGroup in the
  header, as the design draws it, not pills (Joe, 13 December).
  Switching changes the one popup in place (**ItemDialogShell**, new),
  never closing it, and keeps what they share: title, notes, Space,
  day, repeat (a schedule only, for an Event or a Reminder) and More.
- More, or Fewer, sits at the start of the popup's foot, on the line of
  Cancel and Save, always in view; the popup is as long as what it shows,
  growing with More and shrinking with Fewer, on a phone too (an opened
  Task's and Event's stay 440px there). TSK-001 5 and 6.
- On Calendar a Task, Event or Reminder row is dragged onto a day of the
  month — held then dragged on a phone, with the mouse on a computer —
  and moves there, with Undo (CAL-009; ADR-0071 7 amended, Joe, 13
  December). A Task's start row moves its do-on date, its due row its
  due date; an Event keeps its time and length; a Reminder's Alerts move
  with it. A repeat's occurrence is its own row, so only the one dragged
  moves. An Event Google keeps can't be dragged.
- **ItemDrag** and **ItemGhost** are new; **MonthGrid** takes `drop`;
  the Dragging pattern, RMD-003 3 and Week's PLN-007 updated.

## [#123](https://github.com/joestables/lifeos/pull/123) — One long strip of days

Branch `claude/keen-fermi-vleoud` · 2026-12-13 · [The Deep look](plans/deep.md), step 7c

**What it did**
- Recipes' and the Wardrobe's Week on a computer are one long strip of
  days (**DayStrip**, new) that scrolls sideways, six days in view on
  Recipes and five beside Planned outfits, opening two days back with
  older days behind (Joe, 12 December). ‹ and › sit on its edges, shown
  whenever there are days that way, each moving a week; the toolbar's
  title is the month in view, and its ‹, ›, Today and date move the
  strip. Yesterday says so.
- On a phone the days run down the page, two weeks of them, from
  yesterday on Recipes and today on the Wardrobe, "Yesterday", "Today"
  and "Tomorrow" said; the Wardrobe's Week no longer jumps to today
  partway down. MealEarlier is gone.
- A card held lifts straight up, ringed in the page's colour, never
  turned; the slot or day under it fills with that colour.
- The day's navigation keeps the page's scroll, so the router no longer
  puts the strip back where it was. MPL-001, WRD-020, the components and
  patterns updated; the browser tests follow the strip.

## [#122](https://github.com/joestables/lifeos/pull/122) — Popups: essentials first, Remind me as rows

Branch `claude/keen-fermi-vleoud` · 2026-12-13 · [The Deep look](plans/deep.md), step 7b

**What it did**
- A Task's, an Event's and a Reminder's popup, new or open, is a block of
  rows (**FieldRows**, **FieldRow**), each an icon, its name and its
  value as a small pill: a Task's Due and Remind me, an Event's When and
  Remind me, a Reminder's Remind me; the rest under **More**
  (**MoreToggle**): Do on, Repeat, Notes, Important and Space on a Task;
  All day, Ends, Where, Repeat, Calendar, Notes and Space on an Event;
  Repeat on a Reminder (Joe, 13 December: no Notes or Space, RMD-001).
- A new one made from Calendar, Home or a day's "+" has a Task, Event and
  Reminder switch in its header that keeps the title typed.
- An Item's Alerts are pills (**AlertPills**), an Alarm's with its clock;
  a Reminder's grouped by day. A pill opens **Remind me**, a dialog of
  rows (Joe chose rows, 12 December): When, Day, Time and Alarm, with
  Remove, Cancel and Done, in the Type's colour.
- DateField and RepeatField take a `sm` pill; NotesField's pill is
  **TextPill**, also an Event's Where; Select takes a separator. The
  specs, components and patterns updated, and `popups.spec.ts` added.

## [#121](https://github.com/joestables/lifeos/pull/121) — Calendar in place of Week and Plan

Branch `claude/keen-fermi-vleoud` · 2026-12-12 · [The Deep look](plans/deep.md), step 7a

**What it did**
- Joe chose, from three rounds on the Calendar canvas, one blue page of
  Tasks, Events and Reminders: **Calendar** (`/calendar`), second in the
  drawer. Its tabs are Calendar, Unscheduled and Recurring; Add offers a
  Task, an Event or a Reminder for the day chosen.
- A phone shows the month and the chosen day under it; a computer an
  agenda (Overdue on today, then the chosen day and each of the 13 after
  it with something on) with a smaller month beside. A Task is on its
  start and due days, labelled; days gone by are fainter; the month's
  dots, up to three, the last red for an overdue Task.
- Week and Plan leave the drawer; `/week`, `/plan` and `/tasks` open
  Calendar, keeping the day, Recurring, Add and an open Item, so the
  Today widget's "+" works unchanged. Meals, Workouts and Outfits are on
  Home and their own pages' weeks, no longer beside Tasks; nothing is
  dragged; Google is asked for changes as Calendar opens.
- New: `src/lib/calendar.ts` with its unit tests, MonthGrid,
  CalendarColumns and WeekdayDots; HomeSection's icon optional with a
  `tone`; TaskRow's "Task start" and "Task due"; a `past` row faded.
- The specs: [Calendar](../10-requirements/views/calendar.md) (CAL-001–008),
  [ADR-0071](../20-architecture/adr/0071-calendar.md), Week's and Plan's
  requirements marked superseded (Plan's spec now Tasks), the patterns and
  components, and every document that named Week or Plan. Plan's and
  Week's browser tests moved to `calendar.spec.ts` and
  `calendar-tasks.spec.ts`; those of Meals, Workouts, Outfits and shops on
  Week, and of dragging, removed with them.

## [#120](https://github.com/joestables/lifeos/pull/120) — The Today widget: held to the canvas

Branch `claude/keen-fermi-vleoud` · 2026-12-12 · [The Deep look](plans/deep.md), step 6

**What it did**
- From Joe's phone on 0.2.1: "Today" still drew nothing under the date,
  which was cut short, and the words read bigger than the canvas's. The
  date and "Today" sit in a pressable box round a plain column; every
  word is a picture sized in dp, not sp, so Android's font size doesn't
  grow it; the date and the weather's TextView layouts are gone.
- Measured against the canvas's own source: row titles 14px (not 15),
  the words 2px further in, a heading's icon 7px from its title, the
  low weight 600, the pill 9px in, a 17px done tick ringed 2px, the
  empty state's 14px title; at 2 × 2 the canvas's rows (lead, title and
  time) without headings or what's done.
- TodayWidget, the widget's tokens, WID-002 8, ADR-0064's as-built and
  the plan updated; `public/android.json` raised to 0.2.2.

## [#119](https://github.com/joestables/lifeos/pull/119) — The Today widget: the ring hollow and "Today" back

Branch `claude/keen-fermi-vleoud` · 2026-12-12 · [The Deep look](plans/deep.md), step 6

**What it did**
- From Joe's phone on 0.2.0: a Task's ring drew filled, as Android fills
  a tinted shape with no fill of its own; it is a vector drawing now, so
  it stays a ring until ticked.
- "Today" under the date drew nothing as a TextView; it is drawn as a
  picture in Inter, as the list's words are.
- ADR-0064's as-built and TodayWidget updated; `public/android.json`
  raised to 0.2.1.

## [#118](https://github.com/joestables/lifeos/pull/118) — The Today widget redesigned as Home

Branch `claude/keen-fermi-vleoud` · 2026-12-12 · [The Deep look](plans/deep.md), step 6

**What it did**
- **The design:** four designs drawn from scratch on the
  [widget canvas](https://claude.ai/artifact/VEzjrjkNPKMyDZxo83TMt7)
  (private to Joe), each at 4 × 4 on a phone, 4 × 2, 4 × 3, 2 × 2 and
  empty, dark and light; Joe chose 1, "Home, in your pocket", and that a
  Task's ring ticks it; then agreed the specs ("Agree, go ahead and build
  it").
- **The specs:** WID-002 rewritten as today's Home on the home screen;
  ADR-0064 amended (provisionally agreed, with its as-built); TodayWidget
  redrawn as Home made small, the widget's measures in tokens; ADR-0070,
  Home, TDY-006, the capability map, the roadmap and the plan's step 6.
- **The day's shape:** `src/lib/today-widget.ts` gives each day Home's
  sections (Schedule, Tasks, Outfit, Meals, Workout), each row its lead,
  title and Home's detail line; a Task's "when" (`taskWhen`) and a
  Workout's line (`workoutLine`) moved into `src/lib` for Home and the
  widget alike. The app sends the photos' links and the Wardrobe's place
  with the days.
- **The server:** migration `today_widget_home` (`20261212091156`):
  `core_private.today_sections`, `core.device_plan` returning the sections
  and the place, `core.item_for_tick` and `core.tick_item`, with database
  tests. `device-plan` signs the rows' photos; `notification-action`
  ticks a Task for a device. Both deployed.
- **The widget** (`android/`): the date over "Today", the weather and a
  round ink "+"; the sections' headings and counts; rows with a tile, a
  ring or a photo, the done tick, the next one tinted with its countdown;
  a ring ticking a Task at once, sent when there's signal; the list
  fading at its foot; 4 × 2 and 2 × 2 sizes; "Nothing today". Photos and
  the forecast kept on the phone; a redraw for the countdown. New icons
  and the weather's skies as drawables, and the widget's colours, held
  to the tokens by `tokens:check`. `public/android.json` raised to
  0.2.0.

**Left for later**
- The Android app's release once merged; Joe checks the widget on his
  phone.

## [#117](https://github.com/joestables/lifeos/pull/117) — Home: Joe's first changes

Branch `claude/keen-fermi-vleoud` · 2026-12-11 · [The Deep look](plans/deep.md), step 5

**What it did**
- **The weather** (Joe: "I want to be able to glance and understand it",
  from the Met Office's): WeatherIcon, the sky drawn filled and in colour
  (a yellow sun, a pale cloud, blue rain), on Home and the Wardrobe's
  Week; Home's laid out as a forecast's, the icon large and the high bold
  over the low muted; a minus sign below zero. `--weather-cloud` new;
  `--weather-storm` and the `--temp-*` warmth colours gone; the light sun
  yellower.
- **Another day** takes the Tasks due or to do before it as done by then:
  nothing overdue on a later day (TDY-007 3).
- **Outfit**: the heading is "Outfit", the outfit's name or "3 garments"
  on its right, as Tasks' "1 left".
- **A ticked checkbox** of an Item is filled with its Type's text colour,
  its tick white in light (a Meal's was dark).
- **The Add menu's rows** 42px, as the Home canvas drew them.
- Tests: TDY-007's walk and unit tests, WRD-026's; docs: home.md,
  wardrobe.md, components, patterns, tokens, ADR-0068, the plan.

## [#116](https://github.com/joestables/lifeos/pull/116) — Home: Today redesigned

Branch `claude/keen-fermi-vleoud` · 2026-12-11 · [The Deep look](plans/deep.md), step 5

**What it did**
- **Home** (Joe, 11 December, option 2 with option 1's Add menu): Today
  is called Home, with a house; its title is the day, the date over it a
  ChooseDay; DayNav (now shared with Week's PlanToolbar) goes from day to
  day (`/today?day=`), each day as it will be then (`todayList` takes the
  day and today; `homeTitle`; TaskRow's `shown` says a Task's dates as on
  that day).
- **The weather** beside the title: DayWeather `lg`, the high and low by
  warmth (`--temp-*` tokens).
- **Add**: a PageAction on a computer, the Fab on a phone; AddToDay in
  groups with a line between and 32px tiles, on Week too; a TypeTile's
  icon keeps its colour in a menu.
- **The day in sections**: HomeSection and HomeColumns; Schedule, Tasks,
  Outfit (a garment to a row), Meals (a Recipe's photo to a row) and
  Workout; ItemRow's `tick` (done a green tick) and `next` (tinted, "In 50
  min"); TypeTile `md`. Gone: UpNext, FeatureRow, TodayColumns,
  OutfitGarments, ItemRow's `time`, the Thoughts pill and CardRow's `pill`.
- **A done Task's "…" menu** no longer starts with a line.
- Tests: Home's (day to day, overdue on a later day, weather, ticks, the
  grouped Add), its unit tests, Wardrobe's outfit on Home.
- Docs: views/home.md (was today.md; TDY-007, TDY-008 added), components,
  patterns, tokens, glossary, ADR-0026, ADR-0037, ADR-0065, ADR-0070, the
  capability map, roadmap, README, the Wardrobe, Week, Plan, Notes,
  Capture, Reminders, Integrations, Sharing and Android specs, the plan.

## [#115](https://github.com/joestables/lifeos/pull/115) — The Deep look: Joe's next look

Branch `claude/keen-fermi-vleoud` · 2026-12-11 · [The Deep look](plans/deep.md), step 4

**What it did**
- **The drawer** (Joe's points 1): 240px; on a phone attached to the
  edges again; Search a glass icon button beside LifeOS on a phone and a
  computer, none in a page's header (ShellSearch gone).
- **A Recipe** (2, 4): the photo 300×205 on a computer; the log behind
  "…" → View log, a Dialog twenty to a page with the new PageNumbers
  (`numbersShown` in `lib/pages`); two columns without notes.
- **Search fields' icon** (3) was painted over by the field's blur: it
  now follows the field (SearchField, Command, LabelPicker, TaskLinker).
- **Pills as buttons** (5): `chipClasses` for LabelChips, ChoiceChips,
  AddChip and an "on" FilterChip.
- **One more card in a row** (7): RecipeGrid's least widths 120/150/210px,
  four, three and two across on a phone; `cornerS` makes the corner
  buttons smaller at S; a garment's size pill hidden at S on a phone.
- **Building an outfit** (8, 9): search and Sort on one row on a
  computer; Exit and Save outfit at the builder's foot; Group kept on a
  phone; the trays and SelectionBar frosted like a Sheet; Planned
  outfits stay beside the outfits while choosing.
- **One-choice pickers close on choosing** (10): LabelPicker `single`.
- **Across the app** (11): the placing bar frosted; Sort and Group fill
  their row only on a phone.
- Not reproduced (6): the Groups button shaded after a Recipe's heart.
- Tests: View log in the Recipe tests; Exit in the outfit builder's; the
  design screenshots renewed.
- Docs: components, patterns, tokens, ADR-0070, ADR-0026, the Search,
  Recipes and Wardrobe specs, the plan.

## [#114](https://github.com/joestables/lifeos/pull/114) — The Deep look: one frosted look for every control

Branch `claude/keen-fermi-vleoud` · 2026-12-11 · [The Deep look](plans/deep.md), step 4

**What it did**
- **One frosted look** (Joe, 11 December: a toolbar's search and Sort in
  two styles beside Filters; "the new style is a Frosted appearance"):
  every neutral control on a page is the `outline` glass, drawn by its
  shared component. SearchField moved into `components/lifeos` and is a
  glass pill; SortMenu and Select `sm` are the `outline` `sm` Button
  itself; FiltersButton replaces five pages' own Filters buttons
  (`compact` in the Gym's narrow lists).
- **Done** (a workout's exercise) is the glass tinted green, still a
  button (`success`, mixed in sRGB).
- **No rings on open or focus**: a field's edge takes `--ring` at 1px
  (Input, Select, DateField, Capture's line); a glass control brightens;
  the open Select's 3px ring is gone.
- **Menus**: a highlighted row is a pill, concentric with the menu;
  `menuRowClasses` for the lists drawn without a menu (LabelPicker,
  TaskLinker, a garment's brands); Search's results rounder.
- **Glass circles beside glass buttons**: `GlassIcons` carries a size; a
  Recipe's heart and "…", an Item page's actions and an ItemDialog's
  header actions; a popover, menu or sheet inside one resets it.
- **Week's arrows and Today** in one glass pill; the Wardrobe's,
  Outfits' and Meal plan's Select buttons glass.
- **The phone's drawer** floats as the computer's (256px, 12px in, round),
  with Search under its name; the top bar keeps the menu and Capture.
- AddChip filled; ToggleGroup as wide as its items (Settings' Appearance
  centred in its row); the Planned outfits tray frosted. Settings'
  Labels row is drawn only on a phone (on a computer its hidden row
  left a hairline above Appearance).
- Tests: one `openSearch` helper (the drawer on a phone, the top right on
  a computer) for every test that searches; the design screenshots
  renewed.
- Docs: components, patterns (the drawer, states), tokens (`--ring-soft`),
  ADR-0070, ADR-0026 and the Search spec (Search in a phone's drawer), the
  Deep plan and what Joe can revert.

## [#113](https://github.com/joestables/lifeos/pull/113) — The Deep look: a review of every page

Branch `claude/keen-fermi-vleoud` · 2026-12-10 · [The Deep look](plans/deep.md), step 4

**What it did**
- **A review of every page** (Joe, 10 December: components that hadn't
  changed since the old look): every page, popup and menu screenshotted
  beside its board on the canvas, and what differed brought into the new
  look, each in its spec first ([components](../30-design/components.md),
  [patterns](../30-design/patterns.md), [ADR-0070](../20-architecture/adr/0070-visual-direction-deep.md)).
- **Rows share one Card with a hairline between each** (`data-row`, one
  rule in theme.css): CardRow, PanelRow, PantryRow, ShoppingLine,
  OfferRow, an IngredientList's lines, ListEntryRow, a template's
  ExerciseCards (now in one Card), and the archive pages (Recently
  deleted, Archived recipes and exercises in an ItemList; Retired
  garments in a Card).
- **Settings**: every group one Card of rows inset alike (CardRow's 12px
  built in); a setting's row leads with its icon; Weather a row; Recipe
  lists' "+ Category" ghost buttons, as Wardrobe's.
- **Glass pills**: the small Select (Settings' times, Google Calendar's
  levels, compare, Show), ValueStepper and ServingsStepper; the set
  popup's stepper a round field with round buttons.
- **Glass circles**: a PageHeader's own icon buttons and Toggles (the
  `GlassIcons` context), a Dialog's and ItemDialog's Close. ItemDialog
  names its Type in its colour.
- **The wash follows a page's own colour** (a shop, a List, Settings'
  pages about one family); Recipe lists and Archived recipes are green.
- **PageHeader `actions`**: a page without Tabs has its main action
  beside Search (All templates, Equipment, Muscle groups).
- **An overdue Task's ring is red** (Checkbox `overdue`).
- **A workout in progress** has its Backlog beside the Session on a
  computer (SideColumns); End workout stays at its foot (Joe, 15 November).
- **A garment's Worn, Last worn and Added** are figures.
- Docs: components, patterns, tokens (the wash, `--border`), ADR-0070,
  the Gym's spec (a workout's columns), the Deep plan and what Joe can
  revert.

**Verified**
- `npm run check`, `npm run build`; the browser tests in Docker, their
  screenshots renewed.
- Every page, popup and menu against the stand-in, dark and light,
  desktop and phone, beside the canvas.

## [#112](https://github.com/joestables/lifeos/pull/112) — Recipes: Ideas in the library

Branch `claude/blissful-cerf-an50py` · 2026-12-10 · [The Deep look](plans/deep.md), step 4

**What it did**
- **No Ideas tab** (Joe, 10 December): Recipes has four tabs, and an
  Idea is a card in the library, a state beside Draft and Complete,
  marked "Idea" and showing its link's site where a Recipe shows its
  cuisine. It opens in its popup, as before. `?tab=ideas` (the iOS
  Shortcut's) opens the library.
- **The State filter is pills**, Idea, Draft and Complete, any of them;
  none chosen shows all three. A device's kept Draft or Complete becomes
  its pill. By state groups Ideas, then Drafts, then Complete.
- **Search** finds an Idea by its note too.
- **Choosing several**: Archive takes only the Recipes chosen, and isn't
  offered while only Ideas are; Delete takes all.
- **New idea** laid out as New recipe: Add a photo, Name, Links, Note,
  the popup focused rather than the name. The Idea's popup has its photo
  first too, and Import from its link, which was on the Ideas row's menu.
- Docs: Recipes' spec (RCP-001, 002, 004, 010, 017), ADR-0069 amended
  (four tabs), ADR-0055 and the Shortcut's setup (`/recipes?share=`), the
  design patterns and components, meals, the Deep plan.

## [#111](https://github.com/joestables/lifeos/pull/111) — The Deep look: the pages' layouts

Branch `claude/keen-fermi-vleoud` · 2026-12-09 · [The Deep look](plans/deep.md), step 3

**What it did**
- **Today in Cards**, from the canvas, its spec first (views/home.md,
  TDY-002 rewritten; [ADR-0070](../20-architecture/adr/0070-visual-direction-deep.md)):
  - **Up next**: what comes next leads, large (an UpNext), with "In 25
    min" counting down, or "Now" while an Event is on; the rest of the
    day's Events and Reminders in time order, their time leading and
    their tile at the end, those gone by greyed;
  - **Tasks**: overdue first, "3 left";
  - **Meals**: Dinner (else the day's last Meal) leads with its picture,
    slot, and its Recipe's time and servings (a FeatureRow); then the
    other Meals and Shopping lists;
  - **Workout**: each a FeatureRow opening it;
  - **Outfit**: each garment's photo and name, the day's weather in the
    heading (OutfitGarments), opening the day's clothes;
  - the **thoughts to sort** a glass pill (CardRow `pill`);
  - two columns from 1024px (TodayColumns), one on a phone. Every Card
    is hidden when empty. `todayCards` in `src/lib/today.ts` sorts the
    day into them; the Today widget keeps the day in four parts.
- **Week's today** a well ringed by a hairline, the other days unfilled;
  today's date a round pill.
- **A Recipe's hero**: the picture 440 × 300, beside the tags, the name
  (PageHeader `hero` and PageTitle), Prep, Cook and Serves as
  RecipeFigures, what was cooked and the source, the Variation and the
  actions; on a phone the picture the whole width.
- **The Recipes and Wardrobe weeks**: today's date a pill and its wells
  tinted in the page's colour (DayColumn `coloured`); the Meal plan's
  slots each a well of their own, named in sentence case.
- Small calls of Claude's, each listed in the plan to revert: Up next's
  passed items kept greyed, a Shopping list in Meals, the Cards one under
  another on a phone, the Recipe's title at the page title's size.
- The old Today's outfit row and the unused `timesLine` went.

**Verified**
- `npm run check`, `npm run build`; the browser tests in Docker.
- Today, Week, the Recipes and Wardrobe weeks and a Recipe against the
  stand-in, dark and light, desktop and phone.

## [#110](https://github.com/joestables/lifeos/pull/110) — The Deep look: the cohesion pass

Branch `claude/keen-fermi-vleoud` · 2026-12-09 · [The Deep look](plans/deep.md), step 2

**What it did**
- Joe found parts still in the old look (the Recipes Filters). #108
  restyled the tokens and the shared components; the components that drew
  their own chips, cards and headings kept the old ones. Each now follows
  the canvas ([ADR-0070](../20-architecture/adr/0070-visual-direction-deep.md)):
  - **chips** filled with glass, weight 500, the chosen one in the page's
    tint: LabelChips, ChoiceChips, the Pantry's Pill, capture's
    QuickChip; FilterChip on is filled; AddChip and a chart's LinePill
    off are clear with a hairline; a filter's values keep their "+", so
    choosing one still moves nothing (RCP-001);
  - **the FilterPanel**: a tile in the page's colour, Reset a coloured
    link, no line under its heading;
  - **card headings** with a small tile (TypeTile without a Type takes
    the page's colour): RecipePanel's Ingredients, Method, Notes and Log;
    PanelHeading's Today, Recent workouts, Templates, Coverage, Best sets;
  - **picture cards** with the picture inset and rounded: RecipeCard,
    GarmentCard, OutfitCard;
  - **ItemList**, new: rows under one heading share one Card, a hairline
    between each, on Plan, Thoughts and Ideas;
  - a page's **search** round; the **BackLink** in the page's colour.
- **A Tab's pill** eases out rather than springing past and back (Joe).
- The design page's phone screenshot is taken with the viewport the
  page's height rather than as a full-page capture, which dropped touch
  emulation for the shot, so its height flipped by 24px between shots and
  failed in CI.
- The Meal plan's tests wait for the week's Meals to arrive before
  dragging: the week is drawn from the cache, then again, and a drag begun
  on the first drawing's card was lost about 1 time in 20 (on `master`
  too).
- Kept as Joe asked: the primary button's dark words, and the Recipes'
  State toggle.

**Verified**
- `npm run check`, `npm run build`; the browser tests in Docker.
- The real pages against the stand-in (Plan, Thoughts, Recipes, a
  Recipe) and the design pages, dark and light, desktop and phone.

## [#109](https://github.com/joestables/lifeos/pull/109) — The Android app 0.1.17, in the Deep look

Branch `claude/keen-fermi-vleoud` · 2026-12-09 · [The Deep look](plans/deep.md), step 1

**What it did**
- `public/android.json` raised to 0.1.17, so the app offers the release
  with #108's native changes: Inter, the Deep colours on the Alarm screen
  and the widget, and the new launcher icon. Left out of #108; the release
  is run once this is merged.

**Verified**
- `npm run check`, `npm run build`.

## [#108](https://github.com/joestables/lifeos/pull/108) — The Deep look everywhere

Branch `claude/keen-fermi-vleoud` · 2026-12-09 · [The Deep look](plans/deep.md), step 1

**What it did**
- **The Deep look** ([ADR-0070](../20-architecture/adr/0070-visual-direction-deep.md),
  amending ADR-0041 and ADR-0026):
  - a near-black page with a cool cast, pale blue-grey in light;
  - a wash of the page's colour at its top, neutral on Today, Week, Search
    and Settings;
  - translucent cards;
  - glass for the drawer, outline buttons, toggles, menus, dialogs and
    toasts;
  - brighter Type colours, their text values re-solved to 4.5:1.
- **Inter** in place of Plus Jakarta Sans, in the web app and the Android
  app's fonts; body 15px, titles 32px.
- **Pills and rings:**
  - buttons, toggle groups and drawer items are fully round;
  - an Item's checkbox is a 22px ring;
  - the floating button is round;
  - cards are 22px, dialogs 26px.
- **Motion, on tokens:**
  - a press gives;
  - a tick and a pressed Toggle's icon pop;
  - a Tab's indicator slides;
  - the Switch's thumb springs;
  - dialogs and menus grow in;
  - a page's title and Cards rise in, 30ms apart;
  - the skeleton has a sheen;
  - all of it is off with reduced motion.
- **Search at the top right**, a glass circle beside Capture, no longer in
  the drawer. The phone's top bar has no fill or brand. The drawer floats
  on a computer.
- **Drawn again in the new colours:**
  - the app icon (SVGs, PNGs and Android's launcher icons);
  - the manifest and `theme-color`;
  - the Android app's colours;
  - the no-connection page.

**Verified**
- `npm run check`, `npm run build`, the browser tests (Search opened from
  the top right on a phone too), the design-system screenshots taken
  again.
- Every screen of every design page, dark and light, desktop and phone,
  looked at, with no console errors.

**Left for later**
- The pages' new layouts from the canvas (the plan's step 2).
- A phone's dialog as a bottom sheet, which the canvas drew and this
  leaves out: its grab handle would promise dragging to close.

## [#107](https://github.com/joestables/lifeos/pull/107) — Joe's nine and a full UI review

Branch `claude/dazzling-thompson-rlm97p` · 2026-11-22 · Stage 6, step 11 (across the app)

**What it did**
- **Notes in a Task's and an Event's popup** are a quiet "Add notes" just
  above Space until used, then a one-line Textarea that grows: new
  NotesField.
- **A finished workout's end corrected** in its Edit: a "Finished"
  TimeField; its day and start stay; its duration, the averages and
  recovery follow (GYM-012 6). Migration `workout_end_time`:
  `fitness.update_workout` takes `ended_at`, after the start, within a day
  and not later than now.
- **The Slider's thumbs** stay within the track (Base UI's
  `thumbAlignment="edge"`), so a FilterPanel no longer cuts them in half.
- **Dragging is one thing everywhere:** on a computer the Meal plan and the
  Wardrobe's Week use the browser's own drag and drop, its picture and
  cursor, as Week does; a touch still presses and holds. A StoredPicture
  never drags itself, so an outfit drags by its pictures too.
- **A phone's Meal plan** puts this week's days before today in one line
  until opened: new MealEarlier.
- **The progression chart's weights** step in round multiples of the
  exercise's increment (2.5, 5, 10…; `axisStep`, unit-tested).
- **A starred Task's star** sits at the row's end on a computer: ItemRow's
  hover actions take no room until shown.
- **All workouts' Dates:** To under From. **Add a meal:** no category
  chips, only the search and the three viewed last.
- **From the UI review** (every screen, dark and light, computer and
  phone, against the stand-in): ItemRow's "·" spaced as every other meta
  line; PanelFooter ("All workouts") in line with its Card's rows; a
  Recipe's actions right under its details; GarmentStat's tiles visible on
  a dark popup; Recovery's "Never trained" without "×0.0 a week".

**Verified**
- `npm run check`, `npm run build`, `npm run db:test` (new
  `workout_end_time_test`), the browser tests (a finished workout's end;
  the Meal plan's earlier days and picker; drags on the Wardrobe's Week and
  the Meal plan); dark and light screenshots at both widths.

**Left for later**
- The review's subjective finds, put to Joe for the next pass.

## [#106](https://github.com/joestables/lifeos/pull/106) — Lists on Notes; the Meal plan and Shopping as Recipes' tabs

Branch `claude/serene-wozniak-kdt98z` · 2026-11-20 · Stage 4b, step 12

**What it did**
- **The drawer** is Today, Week, Plan, Notes, Gym, Recipes and Wardrobe:
  no Meal plan, Shopping or "Later" (Cardio, Goals, Finance), at Joe's
  asking ([ADR-0069](../20-architecture/adr/0069-lists-and-recipes-tabs.md)).
- **Recipes** has five tabs: Recipes, Ideas, Week, Pantry and Shop. Week
  and Pantry are the Meal plan's as they were; Shop is Shopping's Food,
  green, open shops only. `/meal-plan` and `/shopping` redirect.
- **List**, a new core Type: a name and lines under subheadings, no date,
  Shareable, pinned and labelled as a Note; Notes' **Lists** tab and a
  List's page; ticking the last line asks to complete it; live for a
  Household; found by a line in Search (NTE-006–008).
- **Conversions:** a Thought becomes a List; nothing becomes a Shopping
  list any more (SHP-003 5, ITM-006 5 removed), and a Note doesn't become
  a List.
- **Migrations** `ontology`, `lists_schema` (`core.list_lines`),
  `lists_removing` and `lists_move` (Shopping's two Other lists made
  Lists, their lines and ticks kept).
- **New in the design system:** NoteCard's `checklist`; ShoppingLine's
  `colour`.

**Verified**
- `npm run check`, `npm run build`, `npm run db:test` (new `lists_test`;
  the move tried on sample data), the browser tests (new `lists.spec.ts`;
  the design page's screenshots refreshed); dark and light screenshots at
  both widths.

**Left for later**
- The contract migration: `shopping.shopping_list.kind` and
  `shopping.update_list` dropped once no app sends them.

## [#105](https://github.com/joestables/lifeos/pull/105) — Stage 6: the Week tab reworked, the crop 1:1, the weather at a glance

Branch `claude/vigilant-thompson-k8bkzm` · 2026-11-20 · Stage 6, step 11

**What it did**
- **The camera's crop** starts on the square the camera's frame showed.
- **The Outfit builder** is its garments' lines, without their picture;
  **Planned outfits** is its outfits, without the Garments tab.
- **The Week tab**: days as wide as each other and as tall as a
  three-garment outfit; outfits tinted on a computer as on a phone; single
  garments the size of an outfit's; a phone's day on one line while it
  fits; a day's outfit dragged to another day or back into Planned outfits,
  its picture following the pointer, quietly.
- **The weather** in the sky's colours with the high bold: new tokens
  `--weather-*`, an exception to ADR-0043 at Joe's asking.
- **New in the design system:** DayClothes; DayColumn's `outfitTall`;
  DayGarmentRow's `column`; WardrobePane's and Tray's `drop`.

**Verified**
- `npm run check`, `npm run build`; the Wardrobe walks (new: dragging
  between days and back into the pane, on a computer and a phone) and the
  browser tests; dark and light screenshots at both widths.

## [#104](https://github.com/joestables/lifeos/pull/104) — Stage 6: a garment's changes not saved, and the camera faster

Branch `claude/vigilant-thompson-k8bkzm` · 2026-11-20 · Stage 6, step 11

**What it did**
- **"3 changes not saved"**: the photo's colour was named "Brown", one of
  Joe's colours already, so the new colour was refused, and the garment,
  its day and its move with it; the move, refused with PostgREST's 500,
  was retried, holding up every change behind it. A refusal a database
  function raises on purpose (the P0 class) is no longer retried
  ([OFF-004](../10-requirements/cross-cutting/offline.md#off-004--a-write-that-cant-be-saved-is-not-lost-silently) 3);
  a new colour named as one of mine is mine (WRD-006 3); a refused
  garment's held photo is dropped.
- **The camera faster**: Use photo opens the sheet at once, with a small
  preview; the photo is made while the sheet is filled in.
- **No play button** as the camera opens: the video is hidden until it plays.

**Verified**
- `npm run check`, `npm run build`; the Wardrobe walks (new: a new colour
  named as one of mine) and the browser tests.

## [#103](https://github.com/joestables/lifeos/pull/103) — Stage 6: Joe's first use, a bug hunt and a UI review

Branch `claude/vigilant-thompson-k8bkzm` · 2026-11-20 · Stage 6, step 11

**What it did**
- **The camera made fast**: the frame squared from memory and the photo
  made WebP once at 1200px (the shutter had taken 20 seconds, Use photo
  10, on Joe's phone); the camera's and crop's headers no longer cropped
  under the status bar.
- **The sheet**: no "Needed" marks; the footer says "Add a size and brand".
- **Outfits and the Week, as Joe asked**: the phone's selection bar two to
  a row; no toasts for planning; an outfit held in the phone's Planned
  outfits tray and dragged onto a day (the tray its outfits only); a
  day's outfit tinted only as wide as it is; Return to Planned outfits in
  a day's outfit's "…", without Add to Planned outfits or its garments
  listed twice.
- **The bug hunt and review**: nothing of Stage 6's in the production
  logs, advisors or data; a day's popup closes once its last garment is
  taken off; the Wardrobe tab's search no longer squeezed to its icon; the
  tray's overlapping photos opaque.
- **New in the design system:** DragGhost; TrayPanel's `away`;
  DayGarmentRow's `end`; SelectionAction's `short`.

**Verified**
- `npm run check`, `npm run build`; the Wardrobe walks (new: dragging from
  the tray on a phone, Return to Planned outfits) and the browser tests;
  dark and light screenshots at both widths.

## [#102](https://github.com/joestables/lifeos/pull/102) — Stage 6: the wardrobe everywhere

Branch `claude/vigilant-thompson-k8bkzm` · 2026-11-20 · Stage 6, step 10

**What it did**
- **The day's clothes as one card** ([WRD-026](../10-requirements/modules/wardrobe.md#wrd-026--outfits-on-home-and-week),
  WEK-003): on Week and Today, named for the outfit, "2 outfits" or
  "3 garments", with the garments' photos; opening the day's weather,
  outfits and garments, and Open in Wardrobe. Outfit is a Type to show
  and to add from a day's "+"; dragging the card moves the whole day.
- **The Today widget** shows the same card, from the phone and from
  `core_private.today_cards` (migration `stage6_widget_clothes`).
- **Search** ([WRD-027](../10-requirements/modules/wardrobe.md#wrd-027--wardrobe-offline-and-in-search)):
  garments and outfits found and opened in Wardrobe, as an Item's link
  opens them.
- **New in the design system:** OutfitPhotos; OutfitPlanCard's `dragging`.

**Verified**
- `npm run check`, `npm run build`, `npm run db:test`; 6 walks in
  `wardrobe-everywhere.spec.ts`, the browser tests; dark and light
  screenshots.

## [#101](https://github.com/joestables/lifeos/pull/101) — Stage 6: the Week

Branch `claude/vigilant-thompson-k8bkzm` · 2026-11-20 · Stage 6, step 9

**What it did**
- **Days in the data layer**: each day's outfits and single garments,
  their garments the day's own, with unsent writes laid over them; worn
  worked out from days gone ([WRD-024](../10-requirements/modules/wardrobe.md#wrd-024--worn-worked-out)),
  shown on the popups and as sorts.
- **The Week tab** (WRD-020–WRD-023): the week with each day's forecast;
  dragging from the Planned outfits pane (and its Garments search) and
  between days, Place here on a phone; a day's "+"; Move to another day,
  Remove, and a garment taken off one day; Create outfit.
- **The weather** (WRD-025): Open-Meteo's forecast, kept on the device,
  quiet when it fails; "No weather yet" with Set location.
- **New in the design system:** PlaceHere, PlacingBar, DayGarmentRow; a
  DayColumn's "+" over the end of its header.

**Verified**
- `npm run check`, `npm run build`; 8 walks in `wardrobe-week.spec.ts` on a
  computer and a phone, the browser tests; dark and light screenshots.

## [#100](https://github.com/joestables/lifeos/pull/100) — Stage 6: outfits

Branch `claude/vigilant-thompson-k8bkzm` · 2026-11-19 · Stage 6, step 8

**What it did**
- **Outfits in the data layer**: their garments (*includes*), collections
  and the Planned Outfits pane, with unsent writes laid over them, and the
  same outfit found before it is sent.
- **The Outfit builder** ([WRD-014](../10-requirements/modules/wardrobe.md#wrd-014--the-outfit-builder)):
  Build outfit on the Wardrobe tab, a pane on a computer and a tray on a
  phone, kept on the device, Clear after saving.
- **The Outfits tab** (WRD-015–WRD-019): by collection, searched, sorted;
  New outfit and Edit outfit; an outfit's popup; Select with Add to Planned
  outfits, Add to collection, and Delete or Remove from collection.
- **The Planned outfits pane** (WRD-021 1–2) on a computer and a tray on a
  phone; a garment's popup lists the outfits it is in (WRD-010 1).
- One action per toast (WRD-014 4, WRD-019 4 updated); the Fab above a Tray.

**Verified**
- `npm run check`, `npm run build`; 6 walks in `wardrobe-outfits.spec.ts`
  on a computer and a phone, the browser tests; dark and light screenshots.

## [#99](https://github.com/joestables/lifeos/pull/99) — Stage 6: garments

Branch `claude/vigilant-thompson-k8bkzm` · 2026-11-19 · Stage 6, step 7

**What it did**
- **The Wardrobe tab** ([WRD-001–004](../10-requirements/modules/wardrobe.md#wrd-001--browse-my-wardrobe),
  WRD-011, WRD-012): garments as photo cards, filtered, searched, sorted
  and grouped, kept on the device; Select with Select all, Add tag, Remove
  tag, Retire and Delete. Wardrobe leaves the drawer's Later.
- **Adding a garment** (WRD-005–009): the live camera, the photo's square,
  its colour read on the device and my closest colours offered (or a new
  one, named), the GarmentSheet with brands searched and made and fits and
  tags inline, the New colour dialog with the loupe, Add another. Without
  signal the garment is kept and its photo held in IndexedDB until it can
  be sent (ADR-0066 13), and cleared with the device (ACC-003).
- **A garment's popup** (WRD-010, WRD-013 1): its facts and when added;
  Edit, the heart, Retire, Delete with Undo.
- **New in the design system:** GarmentSheet, GarmentFact, GarmentStat,
  PhotoCrop; CameraView live; the loupe following the finger; a garment
  card's "Not sent yet"; SelectionBar's Select all.
- **The Android app** declares `CAMERA` for the page's camera (0.1.16).

**Verified**
- `npm run check`, `npm run build`; 10 walks in `wardrobe.spec.ts` on a
  computer and a phone (the camera a canvas, its colours read for real),
  the browser tests, dark and light screenshots; the Android workflow on
  the pull request.

## [#98](https://github.com/joestables/lifeos/pull/98) — Stage 6: Settings → Wardrobe

Branch `claude/vigilant-thompson-k8bkzm` · 2026-11-19 · Stage 6, step 6

**What it did**
- **The Wardrobe's data layer** (`src/data/wardrobe.ts`, `wardrobe-writes.ts`,
  `wardrobe-hooks.ts`, `weather.ts`): my lists, garments' own fields, tags,
  collections and the weather's place, read whole and written through the
  queue, unsent writes laid over them; `wardrobe.*` among the queue's
  functions; Retired laid over a garment's Item at once.
- **Settings → Wardrobe** ([WRD-028](../10-requirements/modules/wardrobe.md#wrd-028--settings-for-the-wardrobe)):
  a Wardrobe Card in Settings; Lists and weather, a Card per list, each
  entry saying how many use it, Categories, Sizes and Collections dragged
  by their handles (ListEntryRow's handle), Rename, Merge into… and Delete
  (with Undo, refused while in use, a Collection always); a colour's swatch
  from the device's colour picker, its name suggested; the weather's place
  found through Open-Meteo's geocoding. **Retired garments**: Bring back
  and Delete (WRD-013 3).
- `merge_entry` made idempotent (`stage6_wardrobe_merge_again`).

**Verified**
- `npm run check`, `npm run build`, `npm run db:test` (56 wardrobe tests);
  13 walks in `wardrobe-settings.spec.ts` on a computer and a phone, against
  stand-ins for the wardrobe schema and Open-Meteo; dark and light
  screenshots, computer and phone.

## [#97](https://github.com/joestables/lifeos/pull/97) — Stage 6: the garment colour from a photo (`packages/wardrobe`)

Branch `claude/vigilant-thompson-k8bkzm` · 2026-11-19 · Stage 6, step 5

**What it did**
- **`packages/wardrobe`** ([ADR-0067, as built](../20-architecture/adr/0067-garment-colours.md#as-built-19-november-plan-step-5)):
  OKLab conversions; `estimateColour`, the garment's dominant colour in a
  photo, its background spread in from the edges across soft light and
  shadow; `suggestColours` (my colours within 0.06, closest first, four at
  most, else a new colour) and `nearTwin` (within 0.035); `nameColour`
  (45 everyday names).
- **34 unit tests** over generated photos: a garment on a bed, a floor or
  a dark sheet, with folds, a shadow, noise, stripes, a glare, dim light
  or filling the frame; the thresholds set against what they measured.
- Joe's answers: categories are named in the singular (the spec, ADR-0066
  as built, the design page's lists); `wardrobe` exposed in the Data API.

**Verified**
- `npm run check`, `npm run build`; the design page's fourteen garment
  pictures read in a browser canvas, all fourteen as their colour.

## [#96](https://github.com/joestables/lifeos/pull/96) — Stage 6, Wardrobe: spec, decisions, design and schema

Branch `claude/vigilant-thompson-k8bkzm` · 2026-11-18 to 19 · Joe's notes
on the Wardrobe, his answers, and his choices on the design

**What it did**
- **Step 1, the spec** ([wardrobe](../10-requirements/modules/wardrobe.md),
  WRD-001–028), from Joe's notes and two rounds of his answers: garments
  with four required fields, lists made in Settings and inline, colour
  suggested from the photo, outfits and collections, the Outfit builder,
  Planned outfits, the Week tab with the weather, one card a day on Today
  and Week. Agreed 18 November. The [Stage 6 plan](plans/stage-6.md).
- **Step 2, the decisions:** ADR-0066 (Wardrobe in the database),
  ADR-0067 (garment colours; the Swatch the one exception to colour by
  Type) and ADR-0068 (weather from Open-Meteo), agreed 18 November; the
  data model, ADR-0002, 0014, 0016, 0017, 0018, 0029, 0037, 0043, vision,
  integrations, patterns, Today and Week (WEK-003) brought into line.
- **Step 3, the design** on `/design-stage-6` and the
  [Wardrobe design canvas](https://claude.ai/artifact/6b8SnjL1sUCVGXZ7qA312H),
  drawn from the real components with stand-in garment photos; Joe chose
  four options on 19 November (mosaic, rail on a computer, the builder
  pictured, wrapping pills). The new components in `Wardrobe.tsx`, the
  design spec and `/design`; Week's day takes a forecast line.
- **Step 4, the schema:** the `wardrobe` Module, Garment, Outfit and Outfit
  worn, *wears* and *includes* in the ontology; migrations
  `stage6_wardrobe_schema`, `_rules`, `_writes` and `_removing`
  ([ADR-0066, as built](../20-architecture/adr/0066-wardrobe-in-the-database.md#as-built-19-november-plan-step-4));
  `wardrobe` in the generated types and the local Data API. Applied to the
  project, the removals too, through the Supabase tool; every function
  checked identical to its file; advisors raise nothing new.

**Verified**
- `npm run check`, `npm run build`, `npm run db:test` (54 new tests in
  `wardrobe_test`), the browser and screenshot tests (550 passed; the
  design page's pictures refreshed).

**Left for later**
- Joe exposes `wardrobe` in the Data API (integration setup) before step 6.
- Steps 5–11: `packages/wardrobe`, Settings, garments, outfits, the Week
  tab, everywhere, Joe's use.

## [#95](https://github.com/joestables/lifeos/pull/95) — Google Calendar "Couldn't load": the Event type readable

Branch `claude/determined-cerf-6vya7t` · 2026-11-16 · Joe's screenshot of
Settings

**What it did**
- **Settings' Google Calendar said "Couldn't load"** on Joe's phone after
  [#93](https://github.com/joestables/lifeos/pull/93): to show a Google
  birthday read only (GCL-004 3), the app's read of which Events are
  Google's asked for `raw->>eventType`, and the app may read only some
  columns of `core.external_refs`, never `raw`. Every read was refused
  (403); what needs my calendars (Settings, which Events are Google's) had
  none. Sync, on the server, was unaffected.
- Migration `google_event_type_readable`: `event_type`, a column generated
  from the raw payload, which the app may read; the raw payload (attendees,
  descriptions) stays the server's. Applied, advisors checked.
- **Why it got through:** the database test of #93 checked the server's
  rules, not the app's read as me, and the browser tests' stand-in database
  has no column permissions. Now `calendar_reads_test` runs the app's three
  calendar reads as me, column for column, and the unit test
  `calendar-reads.test.ts` fails `npm run check` when the app's column
  lists and that test differ. Only these three tables are readable by
  column, so they are the only reads this can happen to.

**Verified**
- `calendar_reads_test` failing without the migration and passing with it;
  `npm run check`, `npm run build`, `npm run db:test`.

## [#94](https://github.com/joestables/lifeos/pull/94) — Recipes: Fill from method adds up, the AI's aisle, Recently edited

Branch `claude/epic-thompson-yin7em` · 2026-11-16 · Joe's four changes to
Recipes

**What it did**
- **A line takes the unit of the entry added from it** (RCP-007 2,
  PAN-004 1): Add to the Pantry, with a default unit chosen, on a line
  with no unit yet gives the line that unit, as choosing an entry already
  did.
- **The AI's aisle to start** (RCP-007 2): a line Fill from method, an
  import into a Draft or a Meal's Get ingredients kept as typed opens Add
  to the Pantry with the aisle and default unit the AI suggested, not
  Cupboard. The suggestions are remembered on the device by name
  (`pantry-hints.ts`), the newest 300.
- **Fill from method adds up an ingredient named again** (RCP-007 5):
  Joe's chicken and chorizo paella came back with 1 tsp olive oil, the
  first mention only. The rules now say to total every mention, with
  worked examples (prompt version 2026-11-16.1), and the `ai` function
  merges any repeats the model still sends (`mergeRepeats`: one kind of
  unit adds up, 1 tsp + 2 tbsp = 7 tsp; a part of the dish made separately,
  "For the sauce", keeps its own line); unit tests. `ai` deployed (version 9).
- **Recently edited** (RCP-001 6): a new sort in the library, by the
  newest change to a Recipe's name or heading or any of its Variations.
  Migration `recipe_recently_edited`: adding, changing or removing a line
  or step moves its Variation's `updated_at` (unlogged), which the app now
  reads with the heading's; applied, advisors clean of anything new;
  `recently_edited_test` (5).

**Verified**
- `npm run check`, `npm run build`, `npm run db:test`, and the browser
  tests in Docker, with a new walk for a filled line added to the Pantry.

## [#93](https://github.com/joestables/lifeos/pull/93) — A production bug hunt (15 November)

Branch `claude/blissful-clarke-h4tf5a` · 2026-11-15 · Joe: fix what is
plainly a bug, ask about the rest

**What it did**
- **Production, checked** (15 November): the database's and Edge
  Functions' logs, the five scheduled jobs (none has ever failed), the
  nightly health checks (all clean), `ops.events`, Vercel's runtime errors
  (none), the migrations (the project's match the repository's), and Joe's
  data against its rules (every series made as far as it should be and
  nothing live past a series' end; no Alert without its time; no delivery
  failed).
- **A false crash after a deploy, fixed**: a page whose code had gone with
  a new deploy reloaded, as meant, but on its way there the page being
  opened had no code, which the router reports as an error of its own
  ("Cannot read properties of undefined (reading 'component')"); so
  "Something went wrong" flashed and a crash was recorded (three in
  `ops.events`: 2 November twice, 7 November). While that reload is on its
  way nothing is shown or recorded (`RouteError`, `reload.ts`; patterns
  and the runbook say so; a unit test).
- **A workout's PR said the wrong day** for one ended between midnight and
  01:00 in summer time: its date was read in UTC, not on the device's
  clock, as Progression reads it.
- **One stuck send to Google, closed by hand**: Joe's change to a Google
  birthday Event (All day off, then on again half a second later, 10
  November) had been refused by Google every six hours since (400: a
  birthday event takes few changes). The Event was as Google has it, so
  there was nothing to send; its outbox row is marked sent with a note.

**Asked of Joe, and built as he chose** (16 November)
- **A Google birthday is Google's** (GCL-004 3): read only on any
  calendar, a two-way one too, since Google refuses changes to one and a
  change was retried for ever (found in #86). The database refuses the
  change (`check_external`); the app shows it as an incoming Event, with
  "Open in Google Calendar", and it can't be dragged. Its Alerts and Tasks
  stay mine.
- **The morning digest counts everything on Today** (REM-008 1): its
  "today" was Tasks alone, so with only Reminders, Events or Meals on the
  day none came (none since 11 November). It counts Today's cards not yet
  done, as the widget lists them (`day_counts` over `today_cards`).
- Migration `google_birthdays_and_digest`, applied; advisors clean of
  anything new; `google_birthdays_and_digest_test` (9).

**Verified**
- `npm run check`, `npm run build`, `npm run db:test`, and the browser
  tests in Docker, with a new walk for a birthday.

## [#92](https://github.com/joestables/lifeos/pull/92) — Performance: the library's photos, small and kept

Branch `claude/stoic-meitner-ec9tgi` · 2026-11-15 · Joe: the Recipes
thumbnails take a while to load

**What it did**
- **Found why** (figures in
  [non-functional](../10-requirements/non-functional.md#performance)): a
  card showed its Recipe's whole photo, so the library fetched all 19 of
  Joe's (184 KB and about 1,200px each, 3.5 MB); and the service worker
  had never kept one for offline, because a picture asked for without CORS
  can't be kept, so each came again once the browser's hour was up.
- **A small copy of each photo** (ADR-0052, amended): 640px at most, made
  on the device with the photo and kept beside it in Storage. A card, a
  Meal, a Recipe's page and its Dialogs show it; only the library's
  largest cards show the photo whole. A photo kept before now shows whole
  until its owner's device has made its small copy, which it does the next
  time the library shows it. No change to the database.
- **Pictures are kept, once**: asked for with CORS (`StoredPicture`, and
  plainly if that is ever refused), so the service worker can keep them;
  kept by their path, so next week's link to the same file fetches
  nothing; uploaded to be cached for a year.
- **Pictures load as they near the screen**, decoded off the page's
  thread.
- **A library card is drawn again only when what it shows changes**.
- **Audited and left alone**: the database (the app's queries take
  2–14 ms; the advisor has nothing above a note), and the Android app,
  which shows the site and so gains all of this with no new APK.

**Verified**
- `npm run check`, `npm run build`, and the browser tests in Docker, with
  new walks: a photo's small copy is made, kept and shown; an older photo
  is given one; the Meal plan asks for small copies only.
- In Chrome with the built service worker and a second origin: a plain
  picture was not kept, a CORS one was, and a new link to it made no
  request.

**Left for later**
- Joe's existing photos get their small copies the first time he opens
  the library after this is deployed (once, about a second each).
- Storage holds 26 files for 19 photos: the other seven (0.8 MB) are of
  Recipes since deleted for good, whose files nothing removes. Harmless;
  not removed here.

## [#91](https://github.com/joestables/lifeos/pull/91) — The UX audit's fixes: Capture, one day order, contrast, touch, the Alarm

Branch `claude/wonderful-ritchie-caa68v` · 2026-11-15 · from the
[UX audit](https://claude.ai/artifact/SHBFaY6kLih3oLDvs2kBdN) of 14
November and Joe's answers to each finding (15 November)

**What it did**
- **Capture** (B1, B2): "New" at the top right is "Capture", a pen on a
  square and the word (Joe's choice of six,
  [options](https://claude.ai/artifact/CaW2wz7FwuVnfUeG44QBde)); its popup
  says what Save makes in a word beside the tile, and offers no Labels
  (CAP-009 withdrawn). Recipes' button is "New recipe".
- **The drawer** (A1, A3): Cardio, Goals and Wardrobe sit under "Later"
  until they are built; your row ends in a gear. **Settings** has
  Appearance: System, Light or Dark, kept on the device.
- **Each page names itself in the browser** (A4): "LifeOS - Recipes -
  Katsu curry".
- **Done and past, one look everywhere** (C1): done is greyed and struck
  through, past greyed, never by opacity: Today, Week (where a done title
  wasn't struck at all), Plan, the Meal plan, a workout's exercises and
  the Android widget.
- **One order for a day** (H1): Week orders a day as Today does, dinner in
  the evening; a Task past its due date is red on Week; Today's parts have
  counts.
- **Titles** (C2, H2): a row's is cut with an ellipsis; a Week card's takes
  three lines.
- **One reading width, 696px, and one breakpoint, 768px** (C3, C4).
- **Contrast** (D1, D2): `--destructive`, `--success` and `--warning` and
  the Types' text values reach 4.5:1 as text in both themes (the readiness
  scale keeps its colours as `--readiness-low` and `--readiness-high`); a
  Switch's thumb is `--primary-foreground` when on; `--input-strong` is 3:1
  in light mode; inputs have the hairline edge.
- **The warm Type colours** (D3): coral 5° and yellow 2° apart from where
  they were, so coral, orange and yellow are 30° apart.
- **Wording** (E1, E3, E4): the Pantry's pills say "Mark out of stock" and
  "Mark required" until pressed; Complete is green on a Recipe as on a
  workout; "·" joins a workout's facts; a starred Task's star sits before
  its "…"; Notes and Sources fields have labels, and a Textarea no grip.
- **A workout in progress** (E2): Log set is the main action; End workout
  is an outline button at the page's foot.
- **Touch** (F1, F2, I4): 44px hit areas for a Checkbox, a Switch, a
  Slider's thumb, a stepper and the Pantry's Pills, drawn no larger; an
  Item's popup fades at its foot while more lies below.
- **Empty pages offer their action** on a computer (H3); **Recipe cards**
  are one height, and Settings is one column on a computer too:
  Notifications and Alerts no longer sit side by side (H5).
- **The type scale** (I1, I2): a `Text` component, and 106 places where a
  screen styled its own words now use it; four weights (550 and 650 went);
  11px named `text-2xs`.
- **The Android app, 0.1.15** (G1–G3): the Alarm screen's buttons are real
  buttons, 64 and 56dp, Done set apart; a Reminder has its bell on the
  Alarm screen and the widget (it showed the app's mark), and the icon
  script fails if a Type has none; the widget's "+" has a 48dp place to
  press, its icons are named, and its corners are the launcher's.
- **An Alarm that didn't ring** (Joe, 15 November): made at 07:33 for
  07:35, the phone fetched it at 07:34:01 (the server's logs), and nothing
  rang; it showed as a notification at 07:50, when the app next looked and
  found it more than ten minutes late. Ringing depended on Android opening
  the Alarm screen from the background. Now the alarm's own broadcast rings
  it five seconds on if the screen hasn't (ADR-0063, REM-011 2).

**Not changed, at Joe's word:** A2, A5, B3 (but a typed Meal's example is
"Meal"), D4, E5, F3, G4, H4, I3.

**Left for later**
- E6: the ingredient field's width is what its drag handle and remove
  button leave; unchanged.
- 39 colour and radius classes still sit on screens; the type ones went.
- The Alarm's fix is unproven until 0.1.15 is on Joe's phone.

## [#90](https://github.com/joestables/lifeos/pull/90) — Stage 7b: deleting a repeating Item, Today's "+" as Week's, an Alarm's time aligned

Branch `claude/great-albattani-b7azsb` · 2026-11-14

**What it did**
- **Delete asks which, for a repeating Task, Event or Reminder** (ITM-002
  3): this one (with Undo), or this and all following, ones I'd changed
  too, the series ended the day before (`core.delete_following`, migration
  `delete_following`; ADR-0022 amended). A Google-linked series goes to
  Google as one change: while a series is deleted, a changed occurrence is
  queued with its series rather than as a delete of its own instance,
  which Google refuses once the instance falls after the rule's end.
- **Joe's Sunday Event, fixed by hand** (14 November): "New event" weekly
  on Sunday had every occurrence marked changed by a Google sync, so Repeat
  None (ended 6 December) kept them all, and four deletes after that end
  were refused by Google and retried. Its occurrences after 6 December
  were archived and those four retries closed.
- **Today's "+" is Week's** (TDY-004 4): every Schedulable Type, from one
  shared list and one set of dialogs (`add-choices`, `add-to-day`).
- **An Alarm's time on a Week card sits on the line**, no longer lifted by
  its icon.

## [#89](https://github.com/joestables/lifeos/pull/89) — Performance: faster to answer, less to load

Branch `claude/lucid-tesla-0fhoxt` · 2026-11-14

**What it did**
- **Measured first** (Chrome at a quarter speed, the stand-in with 990
  Items; figures in
  [non-functional](../10-requirements/non-functional.md#performance)):
  ticking a Task on Plan took 2.2–3.7 s to answer, because every write
  drew every row of the page again, several times over.
- **A tick answers in under half a second**: a Task's row is drawn again
  only when what it shows changes; tick-done and Convert read the series
  and my settings when pressed (`seriesNow`, `settingsNow`) rather than
  each row listening to every write; the Items with unsent writes laid over
  them are worked out once for all who read them; the write queue says
  nothing when it reads itself and finds the same; my settings' readers
  hear only writes to my settings; the drawer's Today count is kept
  between draws.
- **Timezone formatters are made once**, not for every Event each time a
  list is drawn (`zonedParts`, `zonedInstant`, `todayIn`): a sixth of the
  time a tick took.
- **A run of writes refreshes once**: each sent write is still folded in at
  once; the queries it touched are fetched when the last one waiting has
  gone, not after each (ADR-0042).
- **Less to load**: the shared components are no longer sent whole to every
  page (608 KB in one file, the body map and the Gym's charts with it); the
  Calendar loads once the page is idle; React, Supabase, TanStack, Base UI
  and the icons are files of their own, cached for a year, so a deploy
  sends only the app's own code. Today's first visit: 500 KB in 67 files
  to 443 KB in 48 (compressed). The design-system pages are no longer kept
  offline; the first Supabase request finds its connection made.
- **Checked and left alone**: the database (the advisors report only
  unused indexes on a small database and foreign keys without one); the
  Android app's own code, which waits on the network and the clock and
  does no work in between, and whose pages are the web app's, so it gains
  all of the above with no new APK.

**Left for later**
- Every Item is still fetched whole on each refresh (ADR-0042): fine at
  hundreds, worth fetching only what changed once there are thousands.
- A page's popups (an Item's details, New, Search) still load with it.

## [#88](https://github.com/joestables/lifeos/pull/88) — Stage 7b: Joe's eight changes (14 November)

Branch `claude/great-albattani-b7azsb` · 2026-11-14

**What it did**
- **Filters on a phone are a popup** (FilterDialog): Recipes, All workouts,
  the exercise library and Progression's muscle groups. The right Sheet sat
  under Android's status bar; the Sheet is now the drawer only, and a
  Dialog's height keeps clear of the status and gesture bars.
- **Done is struck through, never greyed**: ItemRow, PlanCard, MealCard,
  ExerciseCard and the Today widget (the app 0.1.14). Past Items still fade.
- **Meals don't fade on Today**; on Week and the Meal plan, a Meal on a day
  gone by does (TDY-003 2, PLN-001 6); the widget mutes no Meal.
- **Today has a Fab on a phone**: Plan's "New" menu, a Task, Event or
  Reminder for today (TDY-004 4).
- **"Not sent yet" waits 3 seconds** (an ItemRow's meta and the drawer's
  SyncStatus), so a change sent at once never flashes it (OFF-001 1).
- **A BackLink is the browser's Back** (`useBack`): it names the page Back
  returns to and goes there ("Today" for a workout opened from Today); only
  a page reached from outside LifeOS keeps its own parent.
- **Long text wraps**: New's SmartLine, and the titles of a Task, an Event
  and New task, event and reminder (TitleField); long Item titles and
  bodies in a popup wrap anywhere. The Reminder Joe lost once couldn't be
  traced (no refused change in the error log).
- **Edit exercise** in a workout exercise's "…", in the session and the
  backlog (GYM-010 5).
- `public/android.json` raised to 0.1.14 for the widget.

## [#87](https://github.com/joestables/lifeos/pull/87) — Stage 7b: the Android app's old names gone

Branch `claude/relaxed-fermi-nehy7e` · 2026-11-11

**What it did**
- **The old wire names leave the server** (ADR-0065 4), Joe's phone being
  on 0.1.13 (the logs: `device-alerts` called from 20:48, `device-reminders`
  last at 20:38): `device-reminders` answers 410 Gone, its code removed
  from the repository; `notification-action` takes the Alert as `alert`
  only; the site hands the app `alertsUrl` only. The app's own fallbacks
  for what it kept from 0.1.12 stay until its next release, harmless.
- `device-reminders` can be deleted in Supabase's dashboard; no tool Claude
  has deletes an Edge Function.

## [#86](https://github.com/joestables/lifeos/pull/86) — Stage 7b: a bug hunt

Branch `claude/relaxed-fermi-nehy7e` · 2026-11-11

**What it did**
- **Production, checked** (11 November): no database or Edge Function
  errors from this stage; the nightly jobs and the minute run clean;
  Joe's Reminders each with their day and Alerts, none on a Thought or a
  Note, no Labels on Tasks or Events; notifications sent or set on the
  phone, none failed.
- **Settings crashed** on a device holding what a build before Stage 7b
  had kept (10 November, Joe's phone, once): Settings' field had been
  renamed, and the kept copy was read as the new shape. The kept cache now
  has a shape version (`CACHE_SHAPE`), raised with any such change, and an
  older copy is dropped (ADR-0042, OFF-005); a unit test checks it.
- The plan records 0.1.13's release.
- Found and left for Joe: a Google birthday Event changed in LifeOS can't
  be sent back (Google refuses it), so its change is retried (Stage 3's
  sending, not this stage's).

## [#85](https://github.com/joestables/lifeos/pull/85) — Stage 7b, step 10c: the Android app 0.1.13

Branch `claude/relaxed-fermi-nehy7e` · 2026-11-11

**What it did**
- **The widget's date opens Today** (TDY-006 2), and its "+" opens Week
  with its "+" pressed for today (`/week?add=1`).
- **The Android app speaks of Alerts** (ADR-0065 4): it fetches from
  `device-alerts` (new) and sends Done and Snooze by `alert`; it still reads
  `reminder` in what it kept and device-reminders' address from before, so
  nothing is lost on updating. `notification-action` takes either; the
  site hands both addresses, for 0.1.12 too. `device-reminders` stays
  until no phone uses it.
- `public/android.json` raised to 0.1.13, and the release run once merged.
- The first pull request since the repository went public (11 November),
  so CI ran again.

## [#84](https://github.com/joestables/lifeos/pull/84) — Stage 7b, step 10b: the old names gone

Branch `claude/relaxed-fermi-nehy7e` · 2026-11-11

**What it did**
- **The names from before Alerts leave the database** (ADR-0065 4): the
  `core.reminders` view, Settings' `default_reminder_time` and
  `reminder_defaults`, and the eight wrapper functions step 4 kept for
  writes queued before the rename and apps left open. The API logs showed
  the last request by them on 10 November at 19:36 UTC; none since.
- The installed Android app never called them (it speaks to the Edge
  Functions, which use the new names), so no release was needed; its own
  wire names wait for the release, now step 10c.
- Migration `stage7b_old_names_gone` (applied as `20261111184957`;
  the advisors found nothing new); `alerts_rename_test` checks they are gone; the database types
  regenerated.
- Merged without CI, as Joe had #81–#83 merged, the month's minutes
  having run out; its checks ran in the session instead.

## [#83](https://github.com/joestables/lifeos/pull/83) — Stage 7b, step 10a: Reminder notifications and the widget as Today

Branch `claude/relaxed-fermi-nehy7e` · 2026-11-11

**What it did**
- **A Reminder's notification** ([RMD-005](../10-requirements/cross-cutting/today-reminders-plan.md#rmd-005--a-reminders-notification))
  says its Alert's time and offers Done, which only clears it, and Snooze;
  all on the server, so the installed Android app and the web have it.
- **The widget is Today** (TDY-006 1): its cards are Today's list, overdue
  Tasks first, then the day from Anytime to Evening, a Reminder at its first
  time that day, faded after its last; worked out by the web app
  (`widgetDays` from `todayList`) and by `core.device_plan`
  (`core_private.today_cards`), so no release is needed. A change to
  anything dated before today tells the phone to look.
- **`core.plan_items`** places a Reminder from its first Alert's day to its
  last (ADR-0065 2).
- Migration `stage7b_reminder_notifications_and_widget` (applied as
  `20261111121610`; the advisors found nothing new). Step 10 split: the release, the widget's
  date opening Today and the old wire names wait for the release, once
  Actions credit is added.
- Merged without CI, at Joe's word, the month's minutes having run out;
  its checks ran in the session instead.

## [#82](https://github.com/joestables/lifeos/pull/82) — CI: browser tests once a pull request is ready

Branch `claude/relaxed-fermi-nehy7e` · 2026-11-10

**What it did**
- **The browser tests wait until a pull request is marked ready** (Joe, 10
  November, after the month's Actions minutes ran out): a draft's pushes
  get the checks and the database tests alone; marking it ready, and each
  push after, runs the four browser-test parts too.
  [Environments](../40-operations/environments.md#ci) and `CLAUDE.md` say so,
  and that Claude pushes as few times as it can and marks a pull request
  ready only once all its work, migrations renamed included, is pushed.
- #81 and this pull request were merged without CI, at Joe's word, as the
  month's minutes had run out (they come back on 1 December); #81's checks
  ran in the session instead, and this one's first run is December's.

## [#81](https://github.com/joestables/lifeos/pull/81) — Stage 7b, step 9: Labels off Tasks and Events, sub-tasks gone

Branch `claude/relaxed-fermi-nehy7e` · 2026-11-10

**What it did**
- **Labels are for Notes and Thoughts** ([PLA-007](../10-requirements/views/plan.md#pla-007--no-labels-on-tasks-and-events-no-sub-tasks)):
  the ontology's `uses_labels` is false for Tasks and Events, so the
  database refuses one; their popups, New task and New event have no
  Labels field, and a repeat's occurrences take none.
- **Sub-tasks are gone**: `core.subtasks`, its functions and
  `has_subtasks` dropped; the SubtaskList component, the sub-task writes
  and Plan's "2/5" with them.
- **Joe's data**, migration `stage7b_labels_and_subtasks` (applied as
  `20261110213408`, with `ontology` as `20261110213425`; the advisors: nothing new): the
  "Work" Label came off 18 Events and one repeating Event's pattern, and
  "Work" and "Home" off 5 Tasks; the one Task with sub-tasks ("Test Note",
  two lines) lost them. The Labels themselves stay.
- PLA-007 moved into Plan's spec; TSK-006 superseded; ITM-005 is Labels on
  Thoughts and Notes; Events, Google Calendar, Sharing, Notes, the
  glossary, data model, capability map and design system say no Labels on
  Tasks and Events and no sub-tasks; the database and browser tests that
  labelled Tasks and Events now check they can't be.

## [#80](https://github.com/joestables/lifeos/pull/80) — Stage 7b, step 8: Thoughts lose their Alerts

Branch `claude/relaxed-fermi-nehy7e` · 2026-11-10

**What it did**
- **Thoughts and Notes take no Alerts** ([ALR-001](../10-requirements/cross-cutting/reminders.md#alr-001--reminders-become-alerts-thoughts-have-none)):
  the ontology's `takes_alerts` is false for a Thought, so the database
  refuses one; a Thought's popup has no Alerts.
- **The morning digest counts no Thoughts** ("2 overdue · 5 today") and
  opens Today. The Thought default leaves my settings.
- **`convert_item` takes the time a Thought's text names** (`p_alert_at`):
  converting a Thought into a Reminder gives it that Alert once it is a
  Reminder, as the Thought can't hold it first.
- **Joe's data**, migration `stage7b_thoughts_lose_alerts` (applied as
  `20261110200905`, with `ontology` as `20261110200921`; the advisors found
  nothing new): the 3 Thoughts with an Alert still to come became
  Reminders, keeping it; the other 36 Alerts on a Thought or a Note were
  removed.
- ALR-001 moved into the Alerts spec; REM-003, REM-005 and REM-008 say no
  Thoughts; the database tests that gave Thoughts Alerts give them to
  Reminders, and a new one checks the data change.

## [#79](https://github.com/joestables/lifeos/pull/79) — Stage 7b, step 7: "New"

Branch `claude/relaxed-fermi-nehy7e` · 2026-11-10

**What it did**
- **"New" is one smart line** ([NEW-001–006](../10-requirements/cross-cutting/capture.md#new)):
  a time in it makes a Reminder, none a Thought, and SavesAs at the top
  right says which. Its Alerts are pills in the line; the typed words leave
  for them once a whole word follows, or on Save; a pill opens the Alert
  dialog (Alarm there), × or Backspace removes it.
- **`readLine`** in `packages/capture` reads several times in a line, "tues",
  "thurs" and "weds", a date alone at my default time, a time gone today as
  tomorrow, "tonight" and "this weekend" as the quick times, and nothing in
  the past; "every" sets no Repeat.
- **Quick times** (`src/lib/new-line.ts`): In 1 hour, This evening before
  17:00 or Tomorrow morning after, and More, with This weekend and "Pick a
  date and time".
- The bell-plus "New" button everywhere. CaptureDialog and its switch to
  Task are gone, and with them Settings' "Dated thoughts".
- Capture's spec takes NEW-001–006; CAP-004 is superseded.

## [#78](https://github.com/joestables/lifeos/pull/78) — Stage 7b, step 6: Today, Week, Plan and Notes' Thoughts

Branch `claude/relaxed-fermi-nehy7e` · 2026-11-10

**What it did**
- **Today** (`/today`, [views/home.md](../10-requirements/views/home.md),
  TDY-001–005) replaces Inbox: overdue Tasks, then everything Week has on
  today in Anytime, Morning, Afternoon and Evening (`src/lib/today.ts`);
  done and past stay, faded; no Thoughts but a line counting them; the
  drawer's count is the page's.
- **Week** (`/week`) is Plan renamed (WEK-001–002); a Reminder's Alarm has
  its alarm clock on its card.
- **Plan** (`/plan`) is Tasks reshaped: Tasks, Events, Reminders and
  Recurring tabs (`src/lib/plan-lists.ts`, PLA-001–005); no Completed tab
  or Label pills; a Task ticked today stays in Today.
- **Notes** has a Thoughts tab (NTE-005), where Inbox's Thought rows went,
  with Reminder a tap away beside Task and Note.
- `/inbox`, `/tasks` and Week's old `/plan?day=`, `/plan?add=1` redirect.
  Tasks and Reminders convert from their rows' menus.
- Migration `stage7b_series_reminders` (applied as `20261110155215`; the
  advisors found nothing new): the nightly series run closes only
  occurrences whose Type has *cancelled*, so a repeating Reminder can't fail
  it.
- The specs moved into their pages' own (`views/home.md`, `week.md`,
  `plan.md`, `notes.md`), and every document says Today, Week and Plan.

## [#77](https://github.com/joestables/lifeos/pull/77) — Stage 7b, step 5: the Reminder Type

Branch `claude/relaxed-fermi-nehy7e` · 2026-11-09

**What it did**
- **A Reminder is a Type** ([ADR-0065](../20-architecture/adr/0065-reminders-alerts-and-the-day.md) 1,
  RMD-001): `reminder` in the ontology (stage 7.5; blue, a ringing bell;
  Schedulable and Capturable, never done, Personal), and a new
  `*_ontology.sql` (applied as `20261109235154` and `20261109235204`; the
  advisors found nothing new). Migration `stage7b_reminder_type` adds
  `item_types.takes_alerts` (ADR-0065 5: the database refuses an Alert on
  a Note; a Thought keeps taking them until step 8), refuses a Reminder a
  Repeat "after it's done", and teaches `core.convert_item` to make a
  Thought, Task or Event into a Reminder and back (RMD-006).
- **Its Alerts hang on its day** (ADR-0065 2, amended): each is anchored to
  its `do_on`, so dragging it on Plan, or a Repeat, moves them. Plan
  (still the week page) places it from its Alerts on each day one falls,
  saying that day's times, faded once all have gone (RMD-003); the widget
  feed too. A day's "+" makes one (New reminder: its first Alert an hour
  from now today, else my default time). Its popup holds its Alerts
  (never the last removed, never a time gone) and its Repeat, on a
  schedule only (RMD-002, RMD-004).
- A Note isn't offered Reminder: it is more than a title.
- **A new Task starts today** (PLA-006), its default Alert an hour from
  now when that time has gone.
- Database tests `reminder_type_test`; walks in `plan.spec.ts`,
  `tasks.spec.ts`, `items.spec.ts`; unit tests for placing a Reminder.
  The spec's statuses, ADR-0065, the glossary, data model, components,
  patterns and the plan updated.

## [#76](https://github.com/joestables/lifeos/pull/76) — Stage 7b, step 4: Alerts by name

Branch `claude/relaxed-fermi-nehy7e` · 2026-11-10

**What it did**
- **An Item's Reminders are its Alerts**, by name, everywhere but the
  wire ([ADR-0065](../20-architecture/adr/0065-reminders-alerts-and-the-day.md) 4,
  ALR-001 1): migration `stage7b_alerts` renames `core.reminders` and
  `core.reminder_deliveries` to `core.alerts` and `core.alert_deliveries`,
  with their columns (`alert_id`, `default_alert`, `default_alert_time`,
  `alert_defaults`), constraints, indexes, triggers, policies and
  functions; the ontology's `defaultAlert`, and a new `*_ontology.sql`
  (applied as `20261109225036` and `20261109225050`; the advisors found
  nothing new); the
  app's code (`AlertList`, `AlertEditDialog`, `useAlerts`) and its words
  ("Alerts", "Add an alert", the "Alert" dialog); the Edge Functions
  (`device_alerts`, `alert_for_action`, `act_on_alert`), `device-reminders` and
  `notification-action` redeployed. Nothing behaves differently.
- **The old names keep working until step 10**, for a write queued before
  the rename (the old functions wrap the new; `update_settings` takes the
  old keys), the app still open in a browser (`core.reminders` a view;
  the old Settings columns generated from the new) and the Android app as
  installed (`device-reminders`' and `notification-action`'s fields, and
  the notifications' `kind` and `key`). `alerts_rename_test` proves them.
- The database tests renamed; the design page's screenshots refreshed for
  the words; the specs, glossary and data model say Alerts; the stage
  plan's building split into steps 4–11.

## [#75](https://github.com/joestables/lifeos/pull/75) — Stage 7b: the plan, design, specs and decisions

Branch `claude/relaxed-fermi-nehy7e` · 2026-11-09

**What it did**
- **Stage 7b's plan**, written from Joe's notes after a few days' use:
  Thoughts used as reminders, Events too much friction. Joe's four rounds
  of answers are in it.
- **The design**, on `/design-stage-7b` and the
  [Stage 7b design canvas](https://claude.ai/artifact/EqX4D326Apjs5aGVF2W4Gs):
  Today (was Inbox), Week (was Plan), Plan (was Tasks: Tasks, Events,
  Reminders, Recurring), Notes' Thoughts tab, the Reminder Type and its
  Alerts, New task on today, the widget as Today; "New" as one smart line,
  chosen by Joe from five variations; the "New" button with a bell and a
  plus. Draft components in the spec and `@/components/lifeos` (ItemRow
  `past`, ReminderList `noun`, CaptureButton `look`, NewDialog, SmartLine,
  SavesAs, QuickChip, ChipRow, AddAlertMenu), unused by the app until
  built. Joe agreed it.
- **The spec**, [Today, Reminders and Plan](../10-requirements/cross-cutting/today-reminders-plan.md)
  (RMD, ALR, TDY, NEW, WEK, PLA, NTE-005), agreed by Joe; each spec it
  changes points to it until it is built.
- **The decision**, [ADR-0065](../20-architecture/adr/0065-reminders-alerts-and-the-day.md),
  Provisionally agreed, the full rename to Alerts included; ADR-0014,
  0020, 0023, 0026, 0027, 0029 and 0037 say what it changes.

## [#74](https://github.com/joestables/lifeos/pull/74) — Stage 7, step 11: the app icon, and a bug hunt

Branch `claude/intelligent-shannon-umfm64` · 2026-11-07

**What it did**
- **The app icon was too big** on Joe's home screen: the graph filled
  Android's circle, its outer nodes cut. It is drawn at 60% now, with room
  around it as other apps' icons have (the themed icon too).
- **From a bug hunt through the Android app:**
  - Snooze pressed on a Reminder the phone set came back twice an hour
    later: the phone's own hour (for no signal) wasn't replaced by the
    server's. It is now kept with the phone's other alarms, so the
    server's replaces it.
  - A link that opened the app from closed (a notification, the widget,
    Google's sign-in) was taken twice, by Capacitor's kept `appUrlOpen` and
    its launch URL; a sign-in then said "Couldn't sign in", and a reload
    of the page went back to that link. Only `appUrlOpen` now.
  - The widget's lines, drawn as pictures, kept the colours of the theme
    they were drawn in, so turning the phone dark or light could leave
    them unreadable; they are drawn in white and tinted by the theme's
    colour where they show.
  - After a restart with no signal, the widget's turn at midnight wasn't
    set again; it is, on starting.
  - Signing out left Cooking timers set on the phone; they are cleared.
- `public/android.json` says 0.1.12.

**Documents touched:** patterns (the Android app's icon), ADR-0064 (as
built), the Stage 7 plan.

## [#73](https://github.com/joestables/lifeos/pull/73) — Stage 7, step 11: the widget's "+" opens Plan's

Branch `claude/intelligent-shannon-umfm64` · 2026-11-07

**What it did**
- **The widget's Add list still showed no Types** on Joe's phone (0.1.10),
  so, as Joe chose, "+" goes back to opening the app on Plan with its "+"
  already pressed for today (`/plan?add=1`), Plan open or not. The Add
  list on the widget, its Glance callback and state, the Types the app
  handed over, and Plan's `?add=<type>` are gone; what an earlier version
  kept for them is cleared.
- `public/android.json` says 0.1.11.

**Documents touched:** Android (WID-002 8), ADR-0064 (as built),
components (TodayWidget), patterns, the Stage 7 plan.

## [#72](https://github.com/joestables/lifeos/pull/72) — Stage 7, step 11: the widget's Add list shows its Types

Branch `claude/intelligent-shannon-umfm64` · 2026-11-07

**What it did**
- **The Add list opened empty** on Joe's phone (0.1.9): "Add to today" and
  × showed, but no Types. What draws (the date, the notes) is outside the
  widget's scrolling list and what didn't is inside it, so the TextView
  layouts carrying LifeOS's font don't show inside a scrolling list. The
  Add list is now a grid of Types two to a row, not a scrolling list; and
  the day's lines, which must scroll, draw their words as pictures in the
  font (`WidgetText.kt`), so they show too.
- `public/android.json` says 0.1.10.

**Documents touched:** components (TodayWidget), ADR-0064 (as built), the
Stage 7 plan.

## [#71](https://github.com/joestables/lifeos/pull/71) — Stage 7, step 11: the widget's "+" works

Branch `claude/intelligent-shannon-umfm64` · 2026-11-07

**What it did**
- **The Today widget's "+" did nothing** on Joe's phone (0.1.8): the
  widget read whether its Add list shows only when it was first set up,
  and a widget still running doesn't set up again, so a tap changed the
  setting but not the widget. The list's state is now the widget's own
  Glance state, read each time it draws, flipped by the tap; and a stamp
  in it, bumped whenever its cards change, redraws a running widget at
  once.
- `public/android.json` says 0.1.9.

**Documents touched:** ADR-0064 (as built), the Stage 7 plan.

## [#70](https://github.com/joestables/lifeos/pull/70) — Stage 7, step 11: the Add list on the Today widget

Branch `claude/intelligent-shannon-umfm64` · 2026-11-07

**What it did**
- **"+" on the Today widget shows Plan's Add list on the widget itself**
  (WID-002 8, Joe, 7 November): "Add to today" and the Schedulable Types
  as Plan's "+" offers them, handed over by the app with the cards; one
  chosen opens the app on that Type's new popup, dated today
  (`/plan?add=<type>`), and the list closes; × closes it too.
- `public/android.json` says 0.1.8.

**Documents touched:** android (WID-002), components (TodayWidget),
patterns, ADR-0064 (as built), the Stage 7 plan.

## [#69](https://github.com/joestables/lifeos/pull/69) — Stage 7, step 11: LifeOS's font on the phone; the widget's "+"

Branch `claude/intelligent-shannon-umfm64` · 2026-11-06

**What it did**
- **LifeOS's font** on the Alarm screen and the Today widget (Joe): Plus
  Jakarta Sans as static TTFs at the design system's weights, written from
  the web app's own font by `scripts/android-fonts.py`; the widget's text
  through small TextView layouts, as Glance can't load an app's font.
- **The widget's "+"** opens Plan's list for today whether or not Plan was
  already open (it opened only on a fresh Plan).
- Ten minutes' ringing, then a notification, agreed (REM-011 2).
- `public/android.json` says 0.1.7.

**Documents touched:** reminders (REM-011), components (AlarmScreen,
TodayWidget), the design README, ADR-0064 (as built), the Stage 7 plan.

## [#68](https://github.com/joestables/lifeos/pull/68) — Stage 7, step 10: the Today widget

Branch `claude/intelligent-shannon-umfm64` · 2026-11-06

**What it did**
- **Today's Plan on the home screen** (WID-002, ADR-0064): a resizable
  Glance widget with the date (opening Plan), "+" (opening Plan's own "+"
  on today) and today's cards in Plan's order as widget lines, scrolling,
  each opening its Item; "Nothing planned"; signed out, "Sign in to
  LifeOS". No checkboxes.
- **Kept on the phone** as today's and tomorrow's cards, so it shows with
  no signal and turns at midnight: written by the app whenever they change
  there, and fetched from the new `device-plan` when a change elsewhere
  says to look, on opening, at midnight and half-hourly.
- Migration `stage7_today_widget`, applied as `20261106170858`, and
  `device-plan` deployed (`core.device_plan` in Plan's order, and
  looks on changes near today and to the Types shown on Plan); database
  tests `today_widget_test` (10); unit tests for the cards and the
  function; a browser walk for `/plan?add=1`.
- A link opening the app from closed goes to its page.
- `public/android.json` says 0.1.6.

**Documents touched:** ADR-0064 (as built), android (WID-002),
components (TodayWidget), the runbook, the Stage 7 plan.

## [#67](https://github.com/joestables/lifeos/pull/67) — Stage 7, step 9: sharing into the app; the Alarm screen opens itself

Branch `claude/intelligent-shannon-umfm64` · 2026-11-06 · one pull request
and one build for both (Joe)

**What it did**
- **Sharing into the Android app** (AND-004, RCP-003 5, ADR-0055): LifeOS
  in Android's share sheet; a shared link goes to `/share` through the
  plugin and is kept as an Idea as on the web; once saved, the app goes
  back to the app shared from.
- **An Alarm opens its screen** (REM-011 2, Joe on 0.1.4: it rang only as
  a notification): the alarm set by `setAlarmClock` opens the Alarm screen
  itself, over the lock screen or the phone in use, and it rings from
  there, so Stop is one tap on the screen. The notification stays, with
  its buttons, as before.
- `public/android.json` says 0.1.5.

**Documents touched:** ADR-0055 and ADR-0063 (as built), android (AND-004),
recipes (RCP-003 5), the Stage 7 plan.

## [#66](https://github.com/joestables/lifeos/pull/66) — Stage 7, step 8b: Alarms

Branch `claude/intelligent-shannon-umfm64` · 2026-11-06

**What it did**
- **A Reminder can be an Alarm** (REM-011): the Reminder dialog's Alarm
  switch, off to start, on any device; ReminderList shows `alarm-clock`;
  a repeated Item's occurrences keep it. Elsewhere than the Android app it
  is an ordinary notification.
- **On the Android app it rings** (ADR-0063): set by `setAlarmClock`; the
  Alarm screen over the lock screen, drawn natively from the AlarmScreen
  spec (the Type icons and colours carried into Android's resources and
  held to the theme by `tokens:check`); the alarm sound on the alarm
  stream, through silent and Do Not Disturb, and vibration, until Stop,
  Snooze 1 hour or Done; quiet after ten minutes, as the clock's alarms,
  and left as a notification. Settings shows "Full-screen alarms · Not
  allowed · Allow" while Android hasn't allowed it.
- **Cooking timers' ends are set on the phone** to the second (REM-010 5).
- Migration `stage7_alarms` (applied as `20261106113517`), database
  tests `alarms_test` (9); unit tests
  and a browser walk for the switch.
- `public/android.json` says 0.1.4.

**Documents touched:** ADR-0063 (as built), reminders (REM-010, REM-011),
the data model, components (AlarmScreen), the design README, the Stage 7
plan.

## [#65](https://github.com/joestables/lifeos/pull/65) — Stage 7, step 8a: Reminders on time from the Android app

Branch `claude/intelligent-shannon-umfm64` · 2026-11-06

**What it did**
- **The phone sets its own Reminders** (REM-010, ADR-0063): it reads a
  week's Reminders from the new `device-reminders` with its device's
  secret and sets an exact alarm for each, so each arrives at its minute,
  idle or offline; set again after a restart; fetched again when the
  server says to look (any change to the person's Reminders or their
  Items), when the app opens, and daily.
- **One notification:** the minute run records the Android app's
  Reminders *on device* and sends them nothing; Done and Snooze from the
  phone are proved by the device's secret.
- **A device gets only what comes due after it was turned on** (Joe's
  phone, turned on at 10:34 on 0.1.2, was sent the 09:00 and 10:30
  Reminders already delivered to Chrome).
- Migration `stage7_on_device_reminders` (applied as `20261106104949`;
  the three Edge Functions deployed), database tests
  `on_device_reminders_test` (16); unit tests for the three functions;
  a Kotlin unit test for the phone's reading of times.
- `public/android.json` says 0.1.3.

**Documents touched:** ADR-0063 (as built), reminders (REM-010), the
data model, the runbook, the Stage 7 plan.

**Left for later:** Joe checking it on 0.1.3; step 8b, Alarms and the
Cooking timer.

## [#64](https://github.com/joestables/lifeos/pull/64) — Stage 7, step 7: notifications in the Android app

Branch `claude/intelligent-shannon-umfm64` · 2026-11-06

**What it did**
- **The Android app as an FCM device** (REM-001 4, ADR-0063): Settings'
  Turn on asks Android and registers the phone's token as "Android app";
  a changed token is registered when the app opens; signing out ends it.
- **Sending:** migration `stage7_fcm_devices` (`register_fcm_device`,
  `claim_deliveries` saying each device's kind, `fcm_service_account`, the
  Type's colour in the payload); `send-notifications` sends `fcm` devices
  a data message through FCM's HTTP v1 API, signed in as the service
  account (Vault's `fcm_service_account`).
- **On the phone:** notifications in four groups (Reminders, Alarms,
  Morning digest, Overdue), tinted with the Type's colour, a tap opening
  the Item, Done and Snooze sent through WorkManager when there's signal.
- `public/android.json` says 0.1.2.

**Documents touched:** ADR-0063 (as built), reminders (REM-001 4), the
runbook (notifications), integration setup (Firebase), the Stage 7 plan.

**Left for later:** Joe checking it on 0.1.2; step 8, Reminders set on the
phone and Alarms.

## [#63](https://github.com/joestables/lifeos/pull/63) — Faster CI; the Android app's text the web's size

Branch `claude/intelligent-shannon-umfm64` · 2026-11-05

**What it did**
- **CI** (Joe: every check took too long): the browser tests run in four
  parts at once (`--shard`), and are skipped when only documents, the
  Android app or its site files changed.
- **The Android app, after Joe's first use of 0.1.0:** the web view's text
  zoom pinned to 100%, as Android scaled the text by the phone's font
  size and it read larger than the web app in Chrome (AND-003 6); the
  Android app Card moved to the foot of Settings; `public/android.json`
  says 0.1.1, so the app offers the new APK once it is released.
- **Claude merges its own pull requests** once CI is green, and runs the
  Android release when native parts changed (Joe, 6 November):
  `CLAUDE.md`, environments, the runbook.
- **Recovery's walks just after midnight:** their workout "an hour ago"
  fell yesterday between midnight and 1am in London, so GYM-016's said
  "Yesterday" (the first sharded run, at 00:12). The walks' now is three
  hours later in the hours after midnight, and the page shares it.

**Documents touched:** `CLAUDE.md` (merging and releasing), environments
(CI), the runbook, the Android app spec (AND-003 6), ADR-0061 (as built), patterns (Settings in the app), the Stage 7 plan.

**Left for later:** releasing 0.1.1 once merged, and Joe checking it.

## [#62](https://github.com/joestables/lifeos/pull/62) — Stage 7: links into the Android app

Branch `claude/intelligent-shannon-umfm64` · 2026-11-05

**What it did**
- The first signed release, [android-v0.1.0](https://github.com/joestables/lifeos/releases/tag/android-v0.1.0),
  built by Run workflow from `master` after #61 merged.
- `public/.well-known/assetlinks.json`: the release certificate's
  fingerprint, so joestables.uk links open in the app (AND-003 3).

**Documents touched:** the Stage 7 plan.

**Left for later:** Joe installing the app and checking steps 5 and 6 on
his phone; then step 7, notifications by FCM.

## [#61](https://github.com/joestables/lifeos/pull/61) — Stage 7: the Android app — plan, spec, decisions, design and toolchain

Branch `claude/intelligent-shannon-umfm64` · 2026-11-05

**What it did**
- **Explored** whether LifeOS could have widgets and be an Android app,
  at Joe's asking after the Gym was complete. Widgets need the Android
  app. Capacitor (ADR-0034) fits the stack, costs nothing, and leaves the
  web version unchanged. The findings are kept in the plan.
- **Wrote the [Stage 7 plan](plans/stage-7.md)**, started ahead of Stage 6
  at Joe's asking: specs, decisions, design, the toolchain, the app,
  sign-in, FCM notifications, exact alarms, sharing in, widgets
  (Recovery and next workout first), Health Connect, Joe's use. Five
  questions for Joe, each with a recommendation.
- **Closed Stage 5's step 11**: Joe called the Gym complete (5 November).
  Goals and the measures registry (step 12) wait behind Stage 7.
- **Joe's answers** (5 November): the live site; Alarms as recommended;
  two widgets only, Capture a thought (moved from Stage 10) and Today's
  Plan, no Recovery widget; Health Connect moved to Stage 8; Stage 7
  before Wardrobe, Goals and Shopping's last steps.
- **Drafted step 1's spec** for Joe's agreement:
  [the Android app](../10-requirements/cross-cutting/android.md)
  (AND-001–005, WID-001–002, three open points), REM-001 4, REM-010 (on
  time on the Android app), REM-011 (an Alarm), RCP-003 5.
- **Then deferred the Thought widget** (WID-001), as Joe may change how
  Thoughts work: Today's Plan is the only widget, with "+" doing Plan's
  "+" for today (PLN-006) and no checkboxes, as on the web. The spec's
  open points answered.
- **Joe agreed the spec** (5 November), and **step 2's decisions** are
  written, Proposed: ADR-0061 (the Android app), ADR-0062 (signing in),
  ADR-0063 (notifications, on time, Alarms), ADR-0064 (the Today widget);
  the ADRs they would amend point to them.
- **Joe agreed the decisions**; ADR-0034, 0044, 0047, 0055 and 0056
  amended to match.
- **Step 3, the design, first pass** on `/design-stage-7`: the Today
  widget (one-line widget lines; sizes; empty and signed out), the Alarm
  screen (`text-clock`, a new token), the Reminder's Alarm switch, Settings
  in the app, the first launch with no signal, the adaptive and themed
  icon. Specced as drafts in components.md, patterns.md and tokens.md.
- **Joe agreed the design**: marked agreed, and the widget and the
  Alarm's reminder line added to `/design` (screenshots refreshed).
- **Step 4, the toolchain:** Capacitor 8.5.3 (pinned); `capacitor.config.ts`
  loading joestables.uk, `native-shell/` with the no-connection page;
  `android/` generated; `src/native/platform.ts`; the Android workflow
  (`.github/workflows/android.yml`).
- **Step 5, under way:** the icon and opening screen; Back, links into
  the app and "a new version is ready" (`src/native/app.ts`, loaded only
  in the app; `public/android.json`; Settings' Android app Card);
  `tokens:check` holds the Android colours; the runbook's Android app
  section; LifeOS's own Kotlin plugin, keeping the screen awake while
  Cooking.
- **Step 6, signing in:** Google through a Custom Tab and back by
  `uk.joestables.lifeos://`, PKCE in the app only; Calendar's connect the
  same way, `allowedReturn` widened (tests) and `calendar-connect` and
  `calendar-callback` redeployed.
- **A Gym race CI found** (GYM-007 1): New workout fixed its template
  when it opened, so opened before the templates had loaded it stayed on
  Empty. The choice is now worked out as they load, until I choose; a
  walk holds Items back to show it.

**Documents touched:** the roadmap (Stages 7, 8 and 10, where we are),
the docs README, `CLAUDE.md`, the capability map, the architecture
overview, the glossary (Alarm, Widget), the Android app spec (new),
reminders, capture, recipes (RCP-003), integrations, non-functional,
integration setup (Health Connect), ADR-0028, ADR-0061–0064 (new), ADR-0034, 0044, 0047, 0055 and 0056 (amended), the overview's stack, the design system (components, patterns, tokens; the enforcement's exception for the bundled page), integration setup (Android app), environments (CI), the runbook (the Android app), the Android app spec (AND-001–003 built), ADR-0062 (as built), integrations' runbook (the app's return address), `CLAUDE.md` (Android checks), the Stage 5 plan, the
Stage 7 plan (new).

**Left for later:** `assetlinks.json` from the first signed release;
Joe adding the app's return address to Supabase; then Joe installing
the app.

## [#60](https://github.com/joestables/lifeos/pull/60) — A multi-user bug hunt: who made an Item, notifications after leaving, one person's device

Branch `claude/lifeos-bug-hunt-94zgs1` · 2026-11-04

**What it did**
- **Hunted** for what breaks once people other than Joe use LifeOS: every
  row-level policy and the functions behind them, the column grants, the
  `SECURITY DEFINER` functions a signed-in person can call, Storage, a new
  Google sign-up and a second person in Joe's Household (run on the live
  project as a made-up person, rolled back), the notification queue, the
  Edge Functions' link reading, the device's cache, write queue and
  storage, logs, cron runs and `ops.events`.
- **Who made an Item stays who made it** (HSH-003 3): a Household member
  could make someone else's shared Item theirs, then take it to their own
  Personal Space. `owner_id` on Items and series can't be changed by a
  signed-in person.
- **A Reminder only on what I can see** (REM-004 6): adding one checked,
  changing one didn't, so a Reminder could be moved onto anyone's private
  Task and its title arrive as my notification. Changing a Reminder, a cook
  or a recent view now checks it too.
- **Nothing more after leaving** (HSH-004 5): someone who left a Household,
  or was removed, kept getting its Items' Reminders, and Done on the
  notification still ticked them off. Notifications go only about what the
  person can still see (`core_private.readable_by`), and Done needs them
  still in its Space.
- Migration `multi_user_bug_hunt`; database tests in `multi_user_test` (9).
  Applied by the tool, and the same attempts repeated on the live project
  as a made-up person (rolled back) now refused; advisors: nothing new.
- **One person's device** (ACC-003 1, 4): a session can end without
  signing out here (signed out on another device signs out everywhere; or
  expired). Then the cache, the photos and the unsent writes stayed, and
  whoever signed in next saw them, and the writes were sent as them. The
  device now knows whose it is: someone else signing in clears it first
  (and stops the last person's notifications there), and a write is only
  sent as the person who made it. Signing out also clears the photos kept
  for offline and what pages remembered. A walk in `sign-in.spec.ts`.
- **Link reading at each redirect** (ADR-0054): a public page that
  redirected to an address inside a network was followed; each redirect is
  now checked, five at most. `ai` and `link-preview` redeployed.

- **Sharing Tasks and Events** from Joe's answers (4 November; Stage 4b
  step 11), specified (HSH-005, GCL-007) and built:
  - Space at the foot of a Task's and an Event's popup, on my own, with a
    Household; a repeat moves whole; Labels are the Item's Space's.
  - No assignee: a shared Task in every member's Inbox, digest and overdue
    nudges; each member's own default Reminder, given and taken as Items
    move and people join and leave.
  - A shared Event in each member's default Google calendar, as their own
    copy (`core_private.event_copies`, `series_copies`); an edit to any copy
    changes it for all; a copy deleted in Google leaves only that calendar.
    Not one from an incoming-only calendar: it is Google's.
  - Leaving removes links across the Household; someone else's Item seen
    through a link is read-only ("Sam's") and out of my Inbox and Tasks;
    mine linked to a shared one says "Visible to Home" (`ItemNote`).
  - An Event's Reminders just below its end.
  - Migration `shared_tasks_and_events`; database tests `shared_tasks_test`
    (15), `shared_events_calendar_test` (12); walks `sharing.spec.ts`.
    Applied by the tool, checked live as a made-up member (rolled back):
    each member's own default and digest; advisors: nothing new but the
    two private tables, which have no policies as their neighbours.

**Documents touched:** spaces and sharing (ACC-003 1, 4; HSH-003 3;
HSH-004 1, 5; HSH-005), reminders (REM-002 1, REM-004 6, REM-008 1),
events (EVT-001–003), tasks (TSK-001 4, TSK-002 1), integrations (GCL-003
5, GCL-007), non-functional (privacy), the capability map, the data model
(Task's and Event's Space, from the ontology), components (TaskDetails,
EventDetails, ItemRow), patterns (Tasks, Opening an Item), ADR-0016,
ADR-0048, ADR-0054, the runbook (calendar-push), the Stage 4b plan.

**Left for later:** two people and two real Google calendars, by hand;
every new person's home timezone is
London, with nowhere to change it; deleting an account. The crash on
`/gym` on 2 November (build `4f72a8f`, a preview not on `master`) had
nothing to trace.

## [#59](https://github.com/joestables/lifeos/pull/59) — New task and New event show the default Reminder

Branch `claude/lifeos-production-bug-hunt-siwl01` · 2026-11-04

**What it did**
- From the bug hunt (#55): "Put the bins out" had its default at 20:00 and
  one Joe set at 20:00, as New task never showed the default.
- New task and New event show the default the Item will get, first among
  its Reminders: a dated Task's on the day at its time (else my default
  time), a timed Event's 30 minutes before; none with that default off.
  Left, the server makes it; changed, it is one of mine; removed, it goes.
- `default_reminder_shown`: `core.remove_default_reminder`, sent straight
  after the Item when the default was changed or removed. Database tests
  in `default_reminder_shown_test`. Applied by the tool; advisors: nothing
  new.
- The stand-in gives defaults as the server does; walks for New task
  (left, changed, removed) and New event (left, removed).

**Documents touched:** reminders (REM-002 1), events (EVT-001 1, EVT-003
1), tasks (TSK-001 4), components (ReminderList), the Stage 4b plan.

**Left for later:** a repeating Task made with its default changed or
removed still gives its other occurrences the default, as a repeat set
from a Task's details does.

## [#58](https://github.com/joestables/lifeos/pull/58) — The readiness scale: no olive in light mode, and 50 % a third of the way

Branch `claude/gym-body-map-redesign-yejlfi` · 2026-11-03

**What it did**
- **`--readiness-mid`:** the readiness scale's amber is its own token.
  Light mode's `--warning` is dark for text, and mixed towards green it
  read olive; the scale's amber in light mode is `oklch(0.82 0.17 80)`,
  as bright as dark mode's (which stays `--warning`).
- **50 % a third of the way along:** 50 % shows the colour 33⅓ % used to
  (an orange) and amber comes at about 63 %, so 50–100 %, where Joe's
  readiness mostly lies, spans two thirds of the scale. Rings, bars and
  the body map follow.
- **Tests:** `readiness.test.ts`; the design page's screenshots
  refreshed (only its three readiness rings changed).

**Documents touched:** gym (GYM-016), tokens, components, patterns, the
Stage 5 plan.

**Left for later:** nothing.

## [#57](https://github.com/joestables/lifeos/pull/57) — The body map, rendered from an anatomical model

Branch `claude/gym-body-map-redesign-yejlfi` · 2026-11-03

**What it did**
- **Stage 5 step 11a:** Joe found the stand-in body map childish. The map
  is now rendered from Z-Anatomy's open atlas (CC BY-SA 4.0) with Blender,
  into layers the page colours with CSS
  ([ADR-0060](../20-architecture/adr/0060-body-map-rendered.md),
  provisionally agreed).
- **The pipeline, `scripts/body-map/`:** the atlas fetched at a pinned
  commit; its muscles mapped to the twenty built-in groups; the model
  fixed (sheets cut to show the abs and lumbar erectors, deep muscles
  hidden, a depth pass so a gap into the trunk shows the body, the head's
  hair and carved eyes, the neck's skin, the arms out 8° and in 15°); the
  layers, seams, masks, outlines and tap areas written to
  `src/assets/body-map/` (about 300 KB, precached, with a `LICENSE`).
- **The look,** chosen by Joe over two look-dev rounds on a private page:
  Slate, the fibres, dark seams, tone 35, shine 55, depth 120, the outline
  trimmed; `--body-map-body` and `--body-map-seam`.
- **`BodyMap` rebuilt:** one named button per group, on the view it shows
  most, and a shape to tap on the other; tap areas that never overlap,
  each group keeping its own shape and the gaps going to the nearest (the
  biceps went from 0 of 10 taps to 8 of 10 on a phone); outlines on hover,
  focus and when chosen. The figure was enlarged after Joe's first look.
  The credit line in Settings → Gym was tried, then removed as clutter;
  the `LICENSE` carries it.
- **Tests:** `BodyMap.test.tsx`; GYM-016 7 in `gym-recovery.spec.ts`
  (taps spread over every group's shape, desktop and phone); GYM-016 5
  taps inside the chest's shape.

**Documents touched:** gym (GYM-016 1 and 7, the Recovery decisions,
non-goals), ADR-0060, docs README, tokens, components (BodyMap), patterns
(Recovery), the Stage 5 plan, the pipeline's README.

**Left for later:** light mode's body tone (52) is a suggestion; the
readiness scale reads olive around 50–75 % in light mode (the shared scale,
not the map).

## [#56](https://github.com/joestables/lifeos/pull/56) — The Gym: schema, calculations, settings, exercise library, templates, workouts, recovery and progression

Branch `claude/eloquent-darwin-gudbuj` · 2026-11-01

**What it did**
- **Stage 5 steps 1–3:** the Gym spec (GYM-001–022, with Joe's recovery
  engine as Annex A), ADR-0058 and ADR-0059, and the design, agreed by Joe
  over four passes (design canvas, `/design-stage-5`, the Gym section of
  `/design`, components and patterns).
- **The ontology's `fitness` Module:** Exercise, Workout template and
  Workout, always Personal, coral; a Workout planned for a day (`do_on`)
  and completable; a Workout *follows* its template.
- **The schema (step 4):** equipment, the twenty built-in muscle groups,
  each person's muscle settings and Gym settings; `fitness.exercise` and
  `fitness.workout`; an Exercise's muscle groups (one primary), a
  template's exercises, a workout's entries and sets (a quick set has no
  numbers); the rules (Personal only, unique Exercise names, one workout in
  progress, equipment and groups of the owner's, stage and status
  together); the activity log; 22 write functions, and six removals for
  Joe to run. 53 database tests in `fitness_test`.
- **`packages/fitness` (step 5):** the recovery engine exactly as Annex A
  (a workout applied on its own, or the last 60 days replayed), strength,
  the best set, Beat current and the PR, template coverage, weekly targets,
  average frequency, an exercise's progression and Stalled, a muscle
  group's lines, and what to do next; weights in whole grams. 70 unit
  tests, Annex A's tables value by value. Joe's Stalled rule adds
  Workouts to stall to the Gym settings (`stage5_workouts_to_stall`).
- **Settings → Gym and the exercise library (step 6):** Preferred RIR
  and Workouts to stall; Equipment, Muscle groups and their targets,
  Recovery and Archived exercises; the Gym's three tabs, with Progression →
  Exercises the library (search, filters, sort; the chosen Exercise beside
  the list or on its own page) and New, Edit and Archive exercise. The data
  layer for the Gym, the stand-in's fitness tables, 18 browser tests.
- **Templates (step 7):** the add-exercise picker by muscle group; a
  template's page (drag to reorder, sets, Swap, Remove, coverage, Rename,
  Duplicate, Delete); All templates (sort, pages, New template); the
  Workouts tab's Templates card. 10 browser tests.
- **Workouts (step 8a):** New workout; a planned workout's page (Start,
  Change day, Change template, Rename, Delete) and on Plan; Start, offline
  too; the backlog and the session (Add, back to the backlog, Swap,
  Remove, Add exercise); the set popup (Tracked · Quick) and the set
  table; Strength history; done and undone; End and the review (Update
  current, Beat current, stimulus sets); Discard with Undo
  (`stage5_workout_discard`); Today and Recent workouts; an Exercise's
  last done and PR. 8 browser tests, 60 database tests.
- **Workouts (step 8b):** All workouts (figures, filters with ranges and
  dates, sorts, pages, all kept); Edit on a finished workout; Search and
  offline tested for the Gym; Pagination's pages buttons when they aren't
  links. 13 browser tests in `gym-workouts.spec.ts` in all.
- **Recovery (step 9):** readiness worked out on the device from the last
  60 days; the Recovery tab (overall readiness, look-ahead, body map, every
  group sorted and kept, a group's readiness and week); Today's suggested
  template. Slider thumbs named. 4 browser tests in `gym-recovery.spec.ts`.
- **Progression (step 10):** the period; an Exercise's Strength chart,
  figures and best sets; Stalled; Progression → Muscles with a group's
  lines, three of a kind at most, over its stimulus sets; a muscle's page
  on a phone. 4 browser tests in `gym-progression.spec.ts`.
- **Bug hunt before Joe uses it (step 11):**
  - checked against the live database: every write's arguments and patch
    keys, every column read, the limits, and two full workouts run as Joe
    in transactions rolled back;
  - **reads page past 1000 rows** (app-wide): the Data API returns at most
    1000 rows a request, so sets, Items, links, reminders and the rest are
    now read a page at a time (`src/data/paging.ts`);
  - **the write queue sends at once when back online** (app-wide), even if
    a send was still failing at that moment; it used to wait out its
    backoff, up to a minute;
  - Start dates a workout today; a deleted set's Undo keeps its time; the
    weight steppers stop at 1000 kg; readiness and progression keep current
    while the page stays open (`useNow`); All workouts' kept filters drop a
    template, exercise or muscle no longer offered.
- **Joe's first round (2 November):** dragging on a phone no longer
  selects text, and the page scrolls at the edges; Today shows today's
  done workouts rather than a suggestion; a template a planned workout
  follows isn't deleted; Workouts on Plan's filter and Add; a finished
  workout's exercise stays when its last set is deleted.
- **Joe's second round (2 November):** the Recovery popup shows the 28-day
  average frequency again; a drag never pulls the page to refresh; dragging
  is the same everywhere (patterns.md's new Dragging): onto a space, the
  space is shaded and nothing is drawn inside it (Plan's week, the Meal
  plan); to reorder, a 2px line in the gap where it will go (templates,
  a Variation's lines). The design page's screenshots refreshed.
- **Joe's third round (3 November):** the Meal plan's slot is outlined
  again as well as shaded while a Meal is dragged over it on a computer.
  In a workout, Done is a button in both states (Button's new `success`
  variant once done) and a done exercise still opens to its sets; the set
  popup's Tracked · Quick toggle is now a Quick button at its bottom
  left. Strength as a bare figure is gone (the PR, Current and best set
  figures say weight × reps and RIR; the tables keep their Strength
  column). Averages a week are over the whole weeks since the first
  workout when fewer than their span (`availableWeeks`). Today's done
  workout shows its duration. Weight steppers never say kg (the heading
  does), the Exercise popup's Current set uses the set popup's steppers.
  Progression: both lists alike (search, Filters, short sorts; a Templates
  filter for exercises; muscles with a `biceps-flexed` tile, category and
  last trained); Exercise's icon is `dumbbell`; ProgressChart rewritten on
  time, a point per workout with its own tooltip, bars with theirs, an
  exercise's best set as weight with its reps over each point, a span
  limited to the weeks with data; ChartKey removed. Recovery's slider sits
  under the map, inset, with short sorts on a phone. App-wide: LifeOS's
  own PullToRefresh ignores a touch a drag has taken (`drag-hold`), a
  reorder handle cancels its touches from the start; a page opened starts
  at its top and Back returns to where it was (`scrollToTopSelectors`).
  The hover jump Joe reported couldn't be reproduced.

**Documents touched:** gym, ADR-0058, ADR-0059, the data model, glossary,
components, patterns, tokens, the design system's README, integration
setup (the `fitness` schema to expose), the Stage 5 plan, the roadmap,
the README and CLAUDE.md.

**Left for later:** workouts, recovery and progression (steps 8–10).

## [#55](https://github.com/joestables/lifeos/pull/55) — Production bug hunt: one notification for one moment, a quiet health check

Branch `claude/lifeos-production-bug-hunt-siwl01` · 2026-10-30

**What it did**
- **Hunted** the whole app in production: Supabase logs, advisors, cron
  runs, `ops.events` and `ops.health_runs`; the live data checked against
  the specs' rules; Edge Functions against the repository; every
  `SECURITY DEFINER` function a signed-in stranger can call; the
  signed-out app in a browser; Reminder times across the clock change of
  25 October; and the write queue, overlay, Shopping, moving Meals, the
  service worker and notifications read.
- **Two notifications at once:** "Put the bins out" buzzed twice at 20:00
  on 27 October, its default and a Reminder Joe set at its time (New task
  doesn't show the default). `stage4b_bug_hunt`: two of a person's
  Reminders on one Item at the same moment reach each device once, the
  oldest's, and snoozing it doesn't send the other. Database tests in
  `one_notification_test`.
- **The health check was red four nights of five:** it counted each AI
  use in `ops.events` as a problem. It now leaves them out (`ai_failed`
  still counts); a test in `ops_events_test`. Applied by the tool;
  advisors: nothing new.

**Documents touched:** reminders (REM-004 2), ADR-0044, the runbook, the
Stage 4b plan.

**Left for later:** findings reported to Joe and not fixed: a Task's
Reminder list still shows its default beside an identical one; leftovers
left before their Meal by a move on 26 October, before #54; Googlebot's
refused reports from `registerSW.js`.

## [#54](https://github.com/joestables/lifeos/pull/54) — Leftovers when a Meal moves, ticks offline, faded Recipes

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-27

**What it did**
- **A Meal moved** (the week's drag, Move to…, Plan's drag) goes anywhere;
  its leftovers at or before where it goes are removed, and Undo brings
  them back (`leftoversBefore`).
- **Ticks offline:** `stage4b_meal_line_ids` gives a Meal's line on a shop
  the id `shopping_private.line_id(list, meal, source)` (MD5) every time
  it is written; the app works out the same (`mealLineId`), so a line
  ticked before its Meal is sent, or after the Meal rewrote its lines, is
  the line ticked; and such a tick now shows at once (the ticks were laid
  over before the unsent Meal's lines were). Database tests in
  `meal_line_ids_test`.
- **Choosing several Recipes:** a Household member's fades, saying whose,
  as Meals that can't be chosen do.

**Documents touched:** meals (MPL-003 2, SHP-004 3), recipes (RCP-004 1),
ADR-0057, the data model, components (RecipeCard), patterns (moving a
Meal), the Stage 4b plan.

**Left for later:** nothing from Joe's list.

## [#53](https://github.com/joestables/lifeos/pull/53) — Lost imports, New variation, a second bug hunt

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-26

**What it did**
- **An import lost after a deploy:** opened on old code, the new service
  worker took over and its old files went; when the import finished,
  Check the import's code couldn't load, the page reloaded and the import,
  held only in memory, was gone. It is now held for the tab
  (`import-store`), and a reload for new code lands on the page being
  opened (`reloadForNewCode(href)`).
- **Import closed while it works** on Recipes goes on, as a Variation's
  does: a toast with Check it (or Choose) when it's read.
- **New variation** (RCP-009 5): an empty Draft of mine, named, opened to
  fill.
- **Bug hunt**, every Shopping, Meal plan and Recipes file read: a name
  taken by an archived Recipe or an Idea says so (it was "You already have
  a recipe with this name", for one out of sight); eaten Meals aren't
  offered for a shop (New shop ticked them); a ticked line's × on All,
  which did nothing, is gone; Shop details won't save an empty name;
  Delete recipe on a Recipe's own page.

**Documents touched:** recipes (RCP-004, RCP-006 6, RCP-009 5, RCP-014 1),
meals (SHP-002 4), patterns (a Recipe's menu, Complete list), the Stage 4b
plan.

**Left for later:** the findings reported to Joe and not fixed.

## [#52](https://github.com/joestables/lifeos/pull/52) — Joe's second round: review and bug hunt

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-26

**What it did**
- Reviewed Shopping, Recipes and the Meal plan at both widths in dark
  mode, and read their code.
- A name chosen on a Recipe that only a Household member's list had now
  goes onto my own list too, so Recipe lists shows it (RCP-006 5).
- Add a meal offers only the categories of Recipes I can plan, matched
  whatever their case: a category of Ideas alone, or one on my list that
  nothing uses, no longer leads to "No recipes match" (MPL-002 1).

**Documents touched:** recipes (RCP-006 5), meals (MPL-002 1), patterns
(adding a Meal), the Stage 4b plan.

**Left for later:** Joe uses it in a real shop.

## [#51](https://github.com/joestables/lifeos/pull/51) — Settings → Food: Recipe lists

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-26

**What it did**
- `stage4b_value_settings`: `food.move_value_uses` moves my Recipes
  (archived and deleted too) from one name to another, a tag once in its
  place; `food.rename_value` now renames on my Recipes too; neither is
  logged on each Recipe (`food.quiet`); a Recipe restored from Recently
  deleted puts its names back on its author's lists. Database tests in
  `value_settings_test`. Advisors: nothing new.
- Settings → Food → Recipe lists: a Card per list with counts, New,
  Rename (onto another name, a merge, asked first) and Delete (not while
  in use). Laid over at once, my Recipes only.

**Documents touched:** recipes (RCP-018), ADR-0052, the data model,
patterns (Settings), the Stage 4b plan.

**Left for later:** the UI review and bug hunt.

## [#50](https://github.com/joestables/lifeos/pull/50) — Import: the right cuisine

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-26

**What it did**
- BBC Good Food's easy chicken curry came in as Chinese. The model now
  writes `dishCuisine`, where the dish comes from, before `cuisineName`,
  and `ai` keeps `dishCuisine` (as my list spells it, else in Title Case),
  so a near miss from my list never wins (`cuisineOf`, with a test).
- The rules' Category and Cuisine section rewritten, with worked examples;
  `PROMPT_VERSION` 2026-10-26.1. `ai` deployed as one bundled file
  (version 7).

**Documents touched:** recipes (RCP-014 8), ADR-0054, the runbook, the
Stage 4b plan.

**Left for later:** Settings → Food, the UI review and bug hunt.

## [#49](https://github.com/joestables/lifeos/pull/49) — Add a meal: Recently viewed

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-26

**What it did**
- `stage4b_recent_views`: `food.recent_views`, each person's own (RLS),
  a row per Recipe moved on by `food.view_recipe` (the later view wins, so
  a view sent late by the queue never moves it back); it goes with its
  Recipe. Database tests in `recent_views_test`.
- Opening a Recipe's page records a view through the write queue
  (`viewRecipe`, `useRecentViews`).
- Add a meal: the search and categories (none chosen), then Recently
  viewed, three Recipes; every match only while searching or narrowing.
  Much smaller on both widths.

**Documents touched:** data model, meals (MPL-002 1), patterns (adding a
Meal), the Stage 4b plan.

**Left for later:** the AI's cuisines, Settings → Food, the UI review and
bug hunt.

## [#48](https://github.com/joestables/lifeos/pull/48) — Joe's second round: quick fixes

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-26

**What it did**
- Pantry: Show → Number of recipes (on a phone too); on a phone Pending
  beside whose, the ToggleGroup its own width.
- Shopping: ticked lines stay put; Lists is Other, without done lists;
  Complete list in a row's menu, asking first (shared `completeList`,
  `CompleteListDialog`); a new list is laid over the Items at once, so its
  page never flashes "This can't be found".
- Meal plan: the phone's Show select 160px; dragged cards don't turn (Plan
  too); "28 Sept – 4 Oct" on a phone; a phone's day is its "+" and its
  Meals saying their slot (MealSlotRow gone); Meals that can't be chosen
  fade and say why; Recipes using an entry spaced in their Dialog.
- Dialogs focus themselves; New dialogs' first field opts in with
  `data-autofocus`.
- Walks: shared `mealCards` and `addMeal` for both layouts; new walks for
  Complete from a row, ticks staying, and focus.

**Documents touched:** components (Dialog, PlanCard, MealCard, MealDay,
PantryRow), patterns (Meal plan, Pantry, Shopping), meals (SHP-001 1, 4,
5; SHP-002 1; MPL-001 2; MPL-002 1; PAN-001 1; decisions, pages),
glossary, ADR-0050, the Stage 4b plan.

**Left for later:** Recently viewed in Add a meal, the AI's cuisines,
Settings → Food, the UI review and bug hunt.

## [#47](https://github.com/joestables/lifeos/pull/47) — Shopping: what's needed on the shop by itself, Extra in two columns

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-25

**What it did**
- A shop's Space's out-of-stock staples and Required Essentials are on
  every open food shop by themselves, in All and Extra, worked out on the
  device; ticking one stores and ticks it (clearing needed), × unmarks it.
- Extra: Add staples (the staples its Meals use, the out-of-stock ones
  Added) over Add essentials (every Space's, once, the Required ones
  Added) on the left, Added on the right; on a phone Added first.
  OfferRow is now a fixed-width Add / Added Pill. Other Spaces'
  out-of-stock staples are no longer offered.
- Fixed: a staple showed Added when only a Meal's line had it.
- A shop's "2 of 27" counts All's rows; All names no Meals under a row; a
  line I added comes off with an ×.
- `stage4b_live_space_entries`: `food.space_entries` joins the Realtime
  publication, so marks made on another device reach an open shop.

**Documents touched:** components (ShoppingLine, OfferRow), patterns
(a shop's All and Extra), meals (decisions, SHP-002 3, SHP-003 1, 3,
SHP-005 3), ADR-0012, ADR-0050 and ADR-0057 amended, the Stage 4b plan.

**Left for later:** step 10 goes on: Joe shops with it.

## [#46](https://github.com/joestables/lifeos/pull/46) — The Pantry: sorts, Show, Pending, Staples and Essentials

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-25

**What it did**
- Staples and Essentials moved from Shopping → Food to the Pantry: whose
  (Personal or a Household), All · Staples · Essentials, and on every
  entry KeepToggles (a new component): Staple (`package`) and Essential
  (`star`), one or the other, with its Out of stock or Required pill; one
  taken off while only those show leaves with Undo.
- Sorts in a SortMenu: By aisle, Recently used (the latest Recipe, Meal or
  shop with it), Most popular (Recipes and Meals using it) and A–Z, either
  way round; Show the aisle and default unit on each row. Kept on the
  device.
- Pending, a page of its own (its count on the button), holds the names
  kept as typed.
- Shopping → Food shows only the shops.

**Documents touched:** components (PantryRow, KeepToggles, KeptRow),
patterns (the Pantry, Pending, Shopping), meals (decisions, pages,
PAN-001 1, PAN-002, PAN-004 2, SHP-005 1–2), glossary, ADR-0050 and
ADR-0051 amended, the Stage 4b plan.

**Left for later:** Shopping's part of Joe's first round (added by
themselves, Extra's two columns).

## [#45](https://github.com/joestables/lifeos/pull/45) — Meal plan: photos that stay, a phone's week that fits

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-25

**What it did**
- Planning a Meal no longer reloads every photo: each photo's signed link
  is kept on its own, and only paths without one are asked for (a walk
  that fails on the old code).
- On a phone, a slot's "+" opens the Add a meal Dialog with that slot
  chosen; the Popover drew under the page's days, so a tap could land on
  the page.
- A phone's week: the toolbar's Show and Select on a row of their own, so
  the dates show whole; each slot a new MealSlotRow (its name, fainter,
  beside its Meals; a compact "+"), Meals as one-line MealCards (`row`),
  dates 16px and days further apart (Joe chose this of two layouts).
- The lock marks a Personal Meal only when the week has Household Meals.
- Copy week removed (MPL-004, MPL-006 5).

**Documents touched:** components, patterns, meals (MPL-001 2, 6;
MPL-002 1; MPL-004; MPL-006 5), the Stage 4b plan.

**Left for later:** the Pantry and Shopping parts of Joe's first round.

## [#44](https://github.com/joestables/lifeos/pull/44) — Recipes: filters that stay put, sorts either way round

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-25

**What it did**
- Choosing a filter moves nothing: the FilterPanel's collapsed groups are
  exactly 36px, their count Badge inside; a filter's values show a muted
  `plus` that the tick replaces, so a pill never widens or rewraps its row
  (the Meal plan's Add meal categories too); a phone's Filters count sits
  on the button's corner.
- The State filter reads All · Draft · Complete (All to start).
- **SortMenu**, a new component: the sort and its arrow; in the menu the
  active one shows its arrow, and choosing it again reverses it. The
  library and Ideas use it; a sort kept from before keeps its way.

**Documents touched:** components, patterns, recipes (RCP-001 2, 6;
RCP-002 2), the Stage 4b plan (Joe's first round, step 10).

**Left for later:** the Meal plan, the Pantry and Shopping parts of Joe's
first round, each its own pull request.

## [#43](https://github.com/joestables/lifeos/pull/43) — joestables.uk live

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-25

**What it did**
- Recorded the move: Joe took `joestables.uk` off v1's project, and Claude
  added it to `lifeos` with `www` redirecting to it; both verified, the
  site and its manifest served.

**Documents touched:** integration setup.

**Left for later:** Joe installs LifeOS again from `https://joestables.uk`
on his phones.

## [#42](https://github.com/joestables/lifeos/pull/42) — LifeOS at joestables.uk

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-25

**What it did**
- Google Calendar connecting trusts `joestables.uk` (and `www.`) as the
  app's address, and falls back to `https://joestables.uk/settings`;
  `calendar-connect` and `calendar-callback` redeployed, each as one
  bundled file.
- The address moved in the docs: environments, integration setup (Supabase
  and Google settings Joe changed, the domain move, the iOS Shortcut),
  runbook.

**Documents touched:** environments, integration setup, runbook.

**Left for later:** Joe removed the domain from v1's Vercel project and
Claude added it to `lifeos` the same day (recorded in the next pull
request).

## [#41](https://github.com/joestables/lifeos/pull/41) — Stage 4b, step 9: sharing a recipe in

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-25

**What it did**
- Android: the manifest's `share_target` opens `/share`, which keeps an
  Idea at once, offline too, and shows "Saved as an idea", or "Already
  saved" with Open for a link saved before (on the device, or on the
  server with signal); signed out, it carries on after sign-in.
- `link-preview` answers the link's name as well as its picture, and the
  device fills shared Ideas' names and photos when there's signal.
  Deployed by the tool as one bundled file (`scripts/bundle-function.mjs`).
- iPhone: New idea opens with a link from `/recipes?tab=ideas&share=…`, for
  an iOS Shortcut whose steps are in integration setup.
- Unit tests and walks.

**Documents touched:** ADR-0055 (as built), ADR-0054, runbook, integration
setup (sharing, the iOS Shortcut), recipes spec (RCP-003), design patterns,
plans/stage-4b.md.

**Left for later:** Joe installs LifeOS again on Android, makes the
Shortcut and tries both; step 10, Joe uses Shopping.

## [#40](https://github.com/joestables/lifeos/pull/40) — Stage 4b, step 8: a Thought or Note made a food shop

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-25

**What it did**
- Convert to offers Shopping list only to a Thought or Note naming a
  Pantry ingredient (Joe, 25 October); it becomes a food shop, its lines
  read from its text and matched to the Pantry, or its lines go onto an
  open food shop chosen in a small Dialog.
- `writtenLines` reads the text: commas, line breaks, a list's last "and",
  bullets and checkboxes, "buy", amounts and plurals.
- Unit tests and walks.

**Documents touched:** meals spec (SHP-003), items spec (ITM-006), ADR-0050,
design patterns (Convert to), plans/stage-4b.md.

**Left for later:** step 9, sharing a recipe in from Android and an iOS
Shortcut; step 10, Joe uses Shopping.

## [#39](https://github.com/joestables/lifeos/pull/39) — Stage 4b, step 7: shopping together, live

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-25

**What it did**
- `useLiveShopping`: while Shopping or a list is open, Supabase Realtime's
  Postgres Changes on the shopping tables refresh what they touch, so
  another device's ticks, lines and Meals arrive within a second or two;
  deletes counted only when they name a line or list on the device; joining
  again after a dropped connection refreshes everything.
- The browser walks' stand-in answers Realtime's websocket; walks for
  another device's changes arriving and a tick made with no signal.

**Documents touched:** ADR-0057 (as built), ADR-0042, meals spec (SHP-004),
plans/stage-4b.md.

**Left for later:** step 8, a Thought or Note made a Shopping list; two
people on the real database when Joe uses it (step 10).

## [#38](https://github.com/joestables/lifeos/pull/38) — Stage 4b, step 6: a food shop from the Meal plan

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-24

**What it did**
- The Meal plan's Select: a SelectionBar in the week's toolbar, MealCards
  chosen (not eaten Meals, leftovers, or Meals on another open shop), and
  Add to shop making a new food shop of them, dated the first one's day,
  which opens.
- Walks: Select and Add to shop; a Meal on a shop not offered again; a Meal
  rescaled and the shop following; a Meal taken off and added back.

**Documents touched:** meals spec (SHP-002 built), design patterns and
components (MealCard's choosing, SelectionBar), plans/stage-4b.md.

**Left for later:** step 7, Realtime; step 8, a Thought or Note made a
Shopping list.

## [#37](https://github.com/joestables/lifeos/pull/37) — Stage 4b, step 5: the Shopping page

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-24

**What it did**
- `food.staples` renamed `food.space_entries`, `out_of_stock` now `needed`:
  `stage4b_space_entries` applied by the tool;
  `stage4b_space_entries_removing` (drops `set_staple`, adds
  `remove_entry`, merges moving staples and Essentials) for Joe in the SQL
  editor. The Pantry's staple marks removed (PAN-002).
- The shopping data layer: lists, lines, a shop's Meals, space entries,
  queued writes laid over offline, a Meal's lines worked out on the device
  until the server's arrive; totals in `packages/food`.
- Shopping in the drawer: Food (shops; each Space's Staples and Essentials,
  out of stock and Required) and Lists; New shop and New list; a shop's
  page with All, Meals and Extra; a list's page with subheadings; ticking,
  Done and Complete list with Undo; deleting with Undo.
- Dated lists on Plan, moved by dragging; Plan's "+" → Shopping list;
  Search finding a list by a line.
- Walks `shopping.spec.ts`; database tests updated for space entries;
  design screenshots updated for the Pantry without staples.

**Documents touched:** ADR-0057 (as built), ADR-0052, data model,
integration setup, meals spec (SHP-001–005, MPL-003, MPL-006 statuses),
Plan, Search and items specs, design patterns and components,
plans/stage-4b.md.

**Left for later:** Joe runs `stage4b_space_entries_removing`; reordering
a list's lines; step 6, a shop from the Meal plan's Select; step 7,
Realtime; step 8, a Thought or Note made a Shopping list.

## [#36](https://github.com/joestables/lifeos/pull/36) — Stage 4b, step 4: the shopping schema

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-24

**What it did**
- Shopping list in the ontology, in a new `shopping` Module (stage 4b).
- Migrations `ontology` and `stage4b_shopping_schema`, applied by the tool:
  lists, a food shop's Meals and lines, each through the list's Space;
  guards on a Meal's lines; the write functions; staples' kind; the
  Realtime publication.
- `stage4b_shopping_refresh`, for Joe in the SQL editor: a Meal's lines
  written by the database as it changes, taking a Meal off, deleting a
  line, merges moving shopping lines.
- `shopping_test` (31); the generated types include `shopping`.

**Documents touched:** ADR-0057 (as built), ADR-0052, data model,
integration setup, plans/stage-4b.md.

**Left for later:** Joe runs `stage4b_shopping_refresh` and exposes
`shopping` in the Data API; step 5, the Shopping page.

## [#35](https://github.com/joestables/lifeos/pull/35) — Stage 4b, step 3: the Shopping design agreed

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-24

**What it did**
- Joe's two changes: New shop asks Name, Date and For only, and no
  Shopping list has a time or place (ADR-0050, ADR-0057, the data model,
  SHP-001, PLN-008); Shopping's Food and Lists at one reading width,
  `max-w-3xl`, now a rule in patterns' page anatomy.
- The design written into the spec: patterns' Shopping section and the
  Meal plan's Select; the drafted components made final in components.md;
  ShoppingLine, OfferRow, KeptRow, MealCard's choosing and Badge's
  `warning` on `/design`, its screenshots refreshed.

**Left for later:** step 4, the database.

## [#34](https://github.com/joestables/lifeos/pull/34) — Stage 4b, step 3: the Shopping design, first pass

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-24

**What it did**
- ADR-0057 agreed by Joe; step 2 done.
- `/design-stage-4b` (development and preview builds only): Shopping's Food
  and Lists tabs, New shop, a shop's All, Meals and Extra, everything
  ticked, Complete list, a list, the Meal plan's Select and Add to shop,
  and "Saved as an idea", drawn from the real components; screenshots on a
  [design canvas](https://claude.ai/artifact/KZyE2VPa3jTsVZ4mjxanGk) for
  Joe.
- Drafted components, in components.md as Stage 4b drafts: ShoppingLine,
  OfferRow, KeptRow, MealCard's choosing, Badge's `warning`.

**Left for later:** Joe's comments on the design, then the design spec
(patterns) and the screenshot tests.

## [#33](https://github.com/joestables/lifeos/pull/33) — Stage 4b, step 2: Shopping in the database

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-24

**What it did**
- Step 1 closed: Joe agreed the Shopping specs.
- [ADR-0057](../20-architecture/adr/0057-shopping-in-the-database.md)
  (Proposed): a Meal's lines on a food shop are rows the database writes
  as the Meal changes, ticked ones kept; a shop's Meals in
  `shopping.list_meals`; staples and Essentials in `food.space_entries`;
  totals on the device; live updates by Supabase Realtime, refreshing the
  queries they touch.
- ADR-0052, ADR-0042, the data model and the ADR index amended.

**Left for later:** Joe's agreement to ADR-0057; the design (step 3).

## [#32](https://github.com/joestables/lifeos/pull/32) — Stage 4b: making a shop, and staples beside Essentials

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-24

**What it did**
- A food shop is made from the Meal plan's Select and Add to shop, or from
  Shopping → Food's New shop offering the plan's Meals to toggle; Meals are
  added or taken off afterwards.
- Staples move from the Pantry to Shopping → Food, each Space's list beside
  its Essentials; a staple may be out of stock, an Essential Required, and
  Extra offers both first. PAN-002 is replaced by SHP-005; the Pantry's
  built marks go in step 5.
- Joe's agreement to the earlier suggestions recorded, their marks removed.

**Documents touched:** meals (Pantry, Shopping, PAN-001, PAN-002,
SHP-001–005), recipes (RCP-003), ADR-0050, 0051, 0052, 0012, patterns
(the Meal plan's PageAction, the Pantry, Settings → Food), glossary,
plans/stage-4b.md.

**Left for later:** Joe's agreement to the specs; step 2's decisions.

## [#31](https://github.com/joestables/lifeos/pull/31) — Stage 4b: the Shopping specs, third draft

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-24

**What it did**
- Joe's answers written in: Shopping's Food, Lists and Online (later) tabs;
  a food shop linked to Meals and following their ingredients; All · Meals ·
  Extra; each Space's Essentials; out of stock and Essentials offered on
  Extra by Space, staples the Meals use highlighted; back in stock in the
  Space the line came from; a food shop for one Space; Done and Complete
  list; no repeating lists.
- A recipe shared from Android kept as an Idea with nothing to press, and
  an iOS Shortcut opening New idea filled in (RCP-003, in Stage 4b).
- Claude's suggestions marked: a Meal on one open food shop at most; a
  Meal's line not changed on a shop, more added on Extra; a sorted Thought
  a food shop when a line matches the Pantry; a link shared twice not saved
  again.

**Documents touched:** meals (Pantry, Shopping, PAN-002, MPL-003, SHP-001–005),
recipes (RCP-003), items (ITM-006), spaces and sharing, ADR-0050, 0051,
0052, 0053, 0012, 0055, 0028, data model, glossary, capability map, ADR-0026's
drawer, roadmap, plans/stage-4b.md.

**Left for later:** Joe's agreement to the specs; step 2's decisions.

## [#30](https://github.com/joestables/lifeos/pull/30) — Stage 4b plan: Shopping

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-24

**What it did**
- Stage 4 marked done (Joe, 24 October), with what it left listed in its
  plan.
- Wrote the [Stage 4b plan](plans/stage-4b.md): ten steps from the specs to
  Joe shopping with it, and six questions for the specs with Claude's
  recommendations (no repeating lists in 4b, Clear ticked on a standing
  list, ticking an out-of-stock staple, a Meal changed after its list is
  made, a list's done, Android's share target carried over).
- RCP-017's status corrected to built (it was built in Stage 4's step 8).

**Documents touched:** plans/stage-4.md, plans/stage-4b.md, roadmap,
docs/README, CLAUDE.md, recipes (RCP-017).

**Left for later:** Joe's answers and agreement to the specs (step 1).

## [#29](https://github.com/joestables/lifeos/pull/29) — Stage 4, step 10 closed

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-24

**What it did**
- The Import Dialog's Import is primary, beside Cancel at the bottom right.
- Add to the Pantry opens with the Dialog itself focused, so a phone's
  keyboard stays down.
- Step 10 closed: Joe is happy with Recipes and the Meal plan for now.

## [#28](https://github.com/joestables/lifeos/pull/28) — Stage 4: Joe's second list

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-24

**What it did**
- Pantry delete warns only of Meals today or later. Before an entry goes,
  the lines of past, deleted or cancelled Meals become typed with its name
  (migration `stage4_past_meal_lines`, `past_meal_lines_test` (3)).
- The AI names the dish's own cuisine before looking at my list: Pad Thai
  is Thai, not Chinese (`PROMPT_VERSION` 2026-10-24.1, `ai` version 6).
- Check the import on a phone: its lines and steps were jammed together
  with no gap; they are now spaced as editing a Variation's, with "Add an
  ingredient" and "Add a step".
- Lines matching no Pantry entry carry the `package-plus` mark, opening Add
  to the Pantry with the AI's aisle. They are added on Keep; a line left
  unadded is kept as typed. No "New" badge.
- No mark on a line in the Pantry; the `package-plus` mark only on one
  that isn't.
- In the method, Backspace in an empty step removes it, when editing and
  on Check the import; Enter starts the next step on both.
- Popup buttons are as wide as their words and sit at the bottom right, on
  a phone too.
- The Idea popup opens without the keyboard. Its Delete and Make it a
  draft share a line, with Done under them on a phone.

## [#27](https://github.com/joestables/lifeos/pull/27) — Stage 4: fixes from Joe's first use, and a bug hunt

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-23

**What it did**
- Joe's list (23 October):
  - deleting a Pantry entry names the Meals that use it too;
  - Import is never greyed while the AI is asked;
  - Import from a link goes on when its Dialog is closed, the Cards
    loading until it is kept;
  - Dialogs scroll: ScrollArea's viewport is a flex child, so a Dialog's
    body no longer grows past it; with a mouse the scrollbar always shows;
  - the log's "Edited" is for ingredients and method only;
  - a Recipe's Meal follows its Variation's servings;
  - Meals show their Recipe's photo, or a typed Meal's picture from its
    link (`link-preview`, new: not AI);
  - Merge into…, keeping the chosen entry's name and aisle;
  - editing's columns equally wide;
  - a typed line's mark adds it to the Pantry, with a default unit;
  - an entry's default unit is learnt from its first line with one
    (migration `stage4_default_units`, `default_units_test` (5)) and
    fills a new line;
  - decimals, never fractions;
  - steps aren't dragged;
  - no units in the Pantry list;
  - Cooking picks out no step.
- The bug hunt, of production and the code:
  - a write sent again by a reload, whose own id was then taken, was
    refused (seen once, `create_recipe`); now it counts as sent;
  - a page's code gone with a deploy crashed the page; it reloads once
    instead;
  - the browser's ResizeObserver notice is no longer reported;
  - a Pantry entry used only by a deleted Recipe or Meal was queued for
    deleting and refused; now it says so instead;
  - the Meal's popup put its old servings back on closing after Get
    ingredients.
- Checked and clean:
  - every function the app calls exists in production, with its
    arguments and permission;
  - every column it selects exists;
  - food data has no orphans, and no photo without its file;
  - no new security advisories.

## [#26](https://github.com/joestables/lifeos/pull/26) — Stage 4, step 9d: a Meal's own ingredients and link

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-23

**What it did**
- Migrations `stage4_meal_lines` (applied by the tool) and
  `stage4_meal_lines_removing` (run by Joe, its deletes): a typed Meal's
  link, `food.meal_lines` with RLS as the Meal's, never on leftovers;
  merges move Meals' lines too. `meal_lines_test` (11).
- `meal.ingredients` in the `ai` Edge Function: a link's ingredient lines
  and servings only.
- The AI asks Flash-Lite first, then Flash (Joe, 23 October).
- The Meal's popup: Ingredients ("Extra ingredients" on a Recipe's Meal),
  a typed Meal's Link with Get ingredients and Undo, lines from the Pantry;
  Copy week copies them (MPL-006). The ingredient row is shared with
  editing a Variation.

## [#25](https://github.com/joestables/lifeos/pull/25) — The AI answers sooner, and says when it took too long

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-23

**What it did**
- Joe's first imports stuck on "Writing it up", then said "The AI needs a
  connection": Gemini, thinking at its default, ran past the function's
  two minutes. The `ai` function (version 3) now asks for little thinking
  in whichever form the model takes, sends less of a page that has
  structured recipe data, gives up after 100 seconds as "took too long",
  and logs each call's time.
- The app says "The AI took too long" for a long wait cut off, and "needs
  a connection" only with no signal.

## [#24](https://github.com/joestables/lifeos/pull/24) — Stage 4, step 9c: Fill from method, and Import into a Draft

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-23

**What it did**
- `recipe.fill_lines` in the `ai` Edge Function: the lines a Variation's
  method uses, in Joe's line rules, checked against the Pantry.
- Edit variation: Fill from method in Ingredients (RCP-007 5) and, on a
  Draft, Import from a link in Method (RCP-014 10), each replacing what is
  there after asking, with Undo; lines matching no Pantry entry kept as
  typed (RCP-014 11).
- The editor's servings, times, notes and sources follow changes made
  elsewhere. Walks in `import.spec.ts`.

## [#23](https://github.com/joestables/lifeos/pull/23) — Stage 4, step 9b: the AI service and Import

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-23

**What it did**
- Migrations `stage4_ai` and `stage4_cup`, applied: a daily AI allowance
  per person counted in `ops.events`; `food.keep_import`, which keeps an
  imported Draft (or my Idea imported into) with its new Pantry entries
  and list names, all together; cup as a unit (250 ml). `ai_test` (14).
- The `ai` Edge Function on Gemini's free tier: `status` and
  `recipe.import`, reading a page, a YouTube video or a TikTok or Instagram
  caption, written in Joe's style (v1's rules adapted, `rules.ts`), the
  reply checked before use. Unit tests (12).
- New (New recipe, New idea, Import) on both tabs; the Import Dialog;
  Check the import; an Idea's Import from its link (RCP-014 1–9, 11).
  Walks in `import.spec.ts`; the Recipes walks use the New menu.

## [#22](https://github.com/joestables/lifeos/pull/22) — Stage 4, step 9a: specs for the AI features

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-23

**What it did**
- Wrote in Joe's answers of 23 October: "New" (New recipe, New idea,
  Import) on both tabs; Import from a link into a Draft Variation
  (RCP-014 10–11); Fill from method replacing the lines (RCP-007 5); a
  Meal's own ingredients, and a typed Meal's link read for its ingredients
  (MPL-006, new); cups kept; v1's style rules adapted.
- Amended ADR-0054 (tasks, the rules, the method sent, unmatched lines),
  ADR-0053 (cup), ADR-0052 (`food.meal_lines`, a Meal's link) and ADR-0012;
  the design spec's Import, Check the import, the card buttons and the
  Meal's Ingredients; the plan's step 9 split into 9a–9d.

## [#21](https://github.com/joestables/lifeos/pull/21) — Bug hunt after Households: only its maker moves an Item to another Space

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-21

**What it did**
- A member could change the For of someone else's Household Meal to their
  own Personal, and its maker lost it. The database now refuses moving
  someone else's Item to another Space, except back to its maker's own
  Personal Space, which leaving a Household does (migration
  `stage4_space_moves`; `meal_space_test`, 9); a Meal's For shows only on
  my own (HSH-003 3, new).
- A Household made offline listed me as "You (you)": now "You".

## [#20](https://github.com/joestables/lifeos/pull/20) — Stage 4, step 8b: food shared through Households

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-21

**What it did**
- Where my new Meals go (MPL-005): `core.people.meal_space_id`, set only to
  one of my Spaces (migration `stage4_meal_space`; `meal_space_test`, 7),
  chosen in Settings → Food with a Household. New Meals go there; leftovers
  go where their Meal is.
- The week's Show (MPL-001 5): All my meals, Personal or one Household,
  kept on the device; a lock on Personal Meals among Household ones, and a
  Household's name on its Meals among two or more (HSH-003 1).
- A Meal's For (MPL-003 1, HSH-003 2), moving its leftovers with it.
- The Pantry's staples are those of where new Meals go (PAN-002 1), so a
  Household's staples are shared by its members.
- Recipe authors: Created by in the library (RCP-001 5), "By Sam" first
  among a member's Recipe's facts, "(Sam's)" on a member's Variation, and
  "· Sam" in the Meal picker. On Plan, a Household's Item ends its line
  with the Household's name.
- New: `SpaceSelect` (Personal or a Household); MealCard's Household
  name. Walks in `food-sharing.spec.ts`.

## [#19](https://github.com/joestables/lifeos/pull/19) — Settings read by my id, not the first person I can see

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-21

**What it did**
- My settings were read as the first row of `core.people`, right only while
  I could read no one else's. Since Households (#18) I read the people of
  my Households, so it could have been another member's timezone and
  Reminder settings. They are now asked for by my id.

## [#18](https://github.com/joestables/lifeos/pull/18) — Stage 4, step 8a: Households

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-21

**What it did**
- Steps 8 and 9 swapped in the plan (Joe, 21 October): Households before
  the AI.
- The database (HSH-001, HSH-002, HSH-004; ADR-0016, ADR-0039, ADR-0051):
  members are owners or members; invitations by email wait for that
  address to sign in; I see the people of my Households by name. Making
  a Household (my first takes a copy of my staples), renaming, inviting,
  withdrawing, joining, declining, leaving, removing and deleting, each
  a function that checks who may. Parting makes the shared Items someone
  made theirs, and moves a Variation whose author no longer shares a
  Household with its Recipe's author onto their own copy of its heading.
  Four migrations, two run by Joe in the SQL editor because their
  `delete`s wait on a confirmation the tool never receives.
- Settings → Households: invitations first, with the Household's name,
  who sent it, Decline and Join (icons on a phone), then each Household
  I'm in. A Household's page: Members (Invite, pending invitations with
  Withdraw, Remove for the owner), Rename and Delete for the owner, Leave
  for a member, each asking first and saying what happens.
- The data layer reads Households, members and invitations, lays unsent
  Household writes over them, and fetches everything again after joining
  or parting. CardRow gains `destructive`.
- Database tests `households_test` (33); walks in `households.spec.ts`.

## [#17](https://github.com/joestables/lifeos/pull/17) — Stage 4, step 7: the Meal plan's week

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-21

**What it did**
- The Meal plan has Week and Pantry tabs. The week runs Monday to Sunday:
  MealWeek on a computer, MealDays down a phone opening on today; other
  weeks by ‹, ›, Today or a date (MPL-001).
- A slot's "+" plans a Meal (MPL-002): my Recipes, planned lately first,
  narrowed by a search and my categories (the slot's chosen), a Recipe's
  Variations when it has several; a Meal typed; or leftovers of the week
  before. A new Meal serves what its Variation does.
- A Meal opens over the page (MPL-003): eaten (no cook logged), its Recipe
  and Variation, servings, what it is leftovers of and its own leftovers;
  Move to…, Add leftovers… and Remove, which takes its leftovers, with
  Undo. Meals drag between slots with a mouse, or by pressing and holding
  on a phone, with Undo. Copy this week… makes a week's Meals again in
  another (MPL-004).
- On Plan (PLN-008): Meals in slot order, their slot where a time would
  be; Plan's "+" → Meal; dragging to another day keeps the slot.
- The data layer reads Meals and lays unsent ones, their servings and the
  Variation they use over what is shown. New: `PickRow`, and MealSlot and
  MealWeek as places to let a dragged Meal go. No migration.
- Spec first: the week's gaps (moving on a phone, the picker's modes, the
  Meal popup's menu, Copy this week, Plan's Add a meal) in `patterns.md`.

## [#16](https://github.com/joestables/lifeos/pull/16) — Stage 4, step 6: the Pantry

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-21

**What it did**
- Meal plan joins the drawer after Recipes; until the week (step 7) it is
  the Pantry alone, with "New entry" ending its toolbar on a computer.
- The Pantry (PAN-001): ingredients in a Card per aisle, in aisle order,
  then household items, each with how many Recipes use it on a computer;
  a search and All, Staples and Out of stock. New entry and Edit entry
  (an ingredient or household item, name, aisle, default unit; a name the
  Pantry has refused), Recipes that use it, and Delete with Undo, refused
  for an entry in use with where it is used.
- Staples and out of stock (PAN-002 1), kept in my personal Space until
  Households; Out of stock in amber, a new `--warning` token: amber, like
  red and green, keeps its usual meaning (ADR-0043 amended; Joe, 21
  October). Merge with… for two entries I added (PAN-003), nothing chosen
  to start.
- From a Recipe (PAN-004): an entry added from a line takes its unit as
  default; names kept as typed in my Recipes are listed, added one at a
  time or all at once, their lines then using the entry.
- The data layer reads staples and my Space, and lays unsent changes,
  deletions, merges and staples over what is shown. No migration.
- Spec first: the Pantry's menus, dialogs and kept-as-typed list in
  `patterns.md`; PAN-001 4 and PAN-004 2 made exact in `meals.md`.

## [#15](https://github.com/joestables/lifeos/pull/15) — Stage 4: Recipes — specs, decisions, design, the food schema and the Recipes page

Branch `claude/kind-dijkstra-kf2zvz` · 2026-10-17 to 2026-10-21

**What it did**
- Wrote [Stage 4's plan](plans/stage-4.md) from Joe's brief: Recipes (the
  library and saved ideas) and Meal plan (planning Meals, and the Ingredient
  database) as their own pages, with Shopping — shopping lists made by hand
  or from the meal plan — as a third, in Stage 4b. Its first step is the
  specs, with eleven questions for Joe, among them shopping lists replacing
  the List and Shop Types.
- The drawer's new order: Inbox, Plan, Tasks, Notes, Gym, Cardio, Recipes,
  Goals, Wardrobe, then Finance under "Later". Cardio moved out of "Later"
  as a blank coral page (`/cardio`); Meal plan and Shopping join when built.
  ADR-0026 amended (the pages and their order), ADR-0043 (Meal plan green,
  Shopping yellow), the drawer pattern, the Notes spec (no longer "Notes,
  Lists and Ideas"), the capability map, roadmap, docs index and
  `CLAUDE.md` follow; the drawer's Playwright walk checks the new order.

- Joe agreed all eleven recommendations. ADR-0050: one Shopping list Type,
  in place of List and Shop (ADR-0010 superseded; ADR-0012 and ADR-0013
  amended); the `lists` Module becomes `shopping`; the glossary, data
  model, capability map, Modules list, design system, specs and other ADRs
  follow.
- A first draft of the food spec drew partly on v1's Recipes documents; Joe
  wanted first principles instead, so it was withdrawn. The second draft,
  from Joe's notes with Claude's suggestions marked, is two specs:
  [recipes](../10-requirements/modules/recipes.md) (RCP-001–017) and
  [meals](../10-requirements/modules/meals.md) (MPL-001–004, ING-001–002,
  SHP-001–004), all *proposed*. ADR-0011 (states Idea, Draft, Complete,
  Archived, set on each Variation; a cook keeps a snapshot), ADR-0012 (a
  line is an amount, a unit and an ingredient; six aisles), ADR-0014
  (Recipes' tags) and ADR-0028 (Android's share target in Stage 4) amended;
  the data model, glossary, capture spec and roadmap follow. The plan sets
  out three ways to share with Joe's girlfriend.

- Joe's comments on the second draft folded in (third draft): recipes
  RCP-001–018 (Draft · Complete · All; ideas need only a name; no way back
  to Idea; Cooking's timers and wake lock; import from a video link; Joe's
  recipe style in code; optional ingredient subheadings; Household members
  see each other's Recipes and add their own Variations) and meals
  MPL-001–004, PAN-001–004, SHP-001–004 (the Pantry of ingredients and
  household items, one for everyone; staples and out of stock; three fixed
  slots; typed Meals and leftovers; a Meal's lines protected on a list;
  subheadings on lists by hand; a Thought split at commas into a list).
  ADR-0051 (who sees and edits food); ADR-0011, 0012, 0016, 0017 and 0021
  amended; the data model, glossary (Pantry, Slot), capture, Plan, sharing
  spec, design tokens and roadmap follow.

- Joe's answers to the third draft: Households settled — no Contacts; an
  owner invites by email; members can't invite; several Households per
  person; core, for every Module (HSH-001–004 in spaces and sharing;
  ADR-0039 amended). Recipes: unique names but for copies kept on leaving,
  a Created by filter and pooled lists in a Household, iPhone sharing to
  follow. Meals: a Household aisle for household items, kept apart; merging
  only by whoever added both; staples per Household; a default Space for
  new Meals in Settings and a Household filter; Copy week tucked away.

- Joe's later answers: an owner can't leave a Household, only delete it
  for everyone (HSH-004; ADR-0039); same-named Recipes from before joining
  both stay; a list holding a Household Meal is seen whole by the
  Household; the recipe style is in v1's code, to be pointed to later; a list holding Meals of two
  Households is seen by both.

- The rest of step 1: capture (sorting a Thought into a Recipe Idea or a
  Shopping list), Inbox (food puts nothing there, Joe), items (ITM-006),
  search (SRC-003) and Plan (PLN-008), all *proposed*.

- Merged `master` (#14, CI's fewer minutes) into the branch.
- Step 2's decisions, as Proposed ADRs for Joe: ADR-0052 (food in the
  database), ADR-0053 (quantities and units), ADR-0054 (the AI service and
  recipe import, on Gemini's free tier, never billed — first written for a
  paid model, rewritten at Joe's word), ADR-0055 (sharing into LifeOS), ADR-0056 (Cooking on the
  device), with the facts they rest on re-checked.

- Joe agreed ADR-0052, 0053, 0055 and 0056; ADR-0030, 0036 and 0044
  amended to match; the data model's food rows follow. ADR-0054: the AI
  is given the Pantry and judges each line's match or a new entry (Joe).

- Joe agreed ADR-0054 (Gemini's free tier, the AI matching lines to the
  Pantry). Step 3's first design pass: Stage 4's screens drawn from the real
  components on `/design-stage-4`, on a [design canvas](https://claude.ai/artifact/6GfJTp2G1BF6n573dqHxpy)
  for Joe, with the food components drafted in `@/components/lifeos`
  (recipe cards and grid, ingredient list, method steps, timers, the log,
  meal cards and the aligned week); `scripts/design-shots.mjs` takes any
  stage's design page.

- Step 3's second pass, on Joe's answers: S / M / L card sizes; Filters
  always showing in a column on the left (FilterPanel); separate amount,
  unit and ingredient boxes (IngredientLineEditor, SubheadingEditor);
  Cooking on a phone as one long page; a tap-to-toggle Staple (and Out of
  stock) on every Pantry row (PantryRow); an invitation only in Settings →
  Households. Then a polish pass over every screen: back links, the phone
  recipe's title, slot names once down the week, a lock for the Personal
  exception, form-height selects, a dash for no unit, Settings rows aligned.

- Third pass, on Joe's notes: the filters in one Card (State and Category
  open, the rest an Accordion, collapsed, with a count), and on a phone in
  a Sheet; selecting several Recipes (Select on a computer, a long press on
  a phone) with a shared SelectionBar, Ideas too; the phone toolbar without
  S / M / L and with Group beside Sort; the Pantry's recipe count hidden on
  a phone. RCP-001 and PAN-001 follow.

- Joe agreed the design (Cooking's ingredients aren't ticked off). Into
  the design spec: components.md gains the food components (RecipePhoto to
  PantryRow), FilterPanel, SelectionBar and Accordion's `sm`; patterns.md
  gains Recipes, the Meal plan, Settings' Households and Food, and the
  drawer's icons for Meal plan and Shopping. `/design` shows them, its
  screenshots refreshed. The Meal plan's action is "New shopping list"
  everywhere (meals.md, ADR-0012).

- Step 4, the schema: the ontology's `food` Module (Recipe, Variation,
  Meal; *uses*, *variation of*); the `food` schema with its rules and write
  functions; Recipes and Variations seen through a Household, read-only;
  the data model's Types table and metamodel generated from the ontology;
  database tests for every path ADR-0052 names; the visibility benchmark
  re-run.

- Step 5, Recipes: the library and Ideas, a Recipe's page with its
  Variations and log, editing a Variation and its heading, comparing,
  Cooking with timers and logging a cook, favourites, Archived recipes in
  Settings, Recipes in Search, and a Thought or Note sorted into a Recipe.
  New in the design spec, with the components: Suggestions, RecipePanel,
  RecipeColumns, VariationFieldsCard and FilterLayout; PageHeader's
  eyebrow and trailing controls; the editors kept as they are left and
  reordered by their handle; a card's long press. `APP_STAGE` is 4,
  offering Stage 4's Types only as they are built. The stand-in Supabase
  knows the food schema.

- Recipe photos: `core.attachments` and a private Storage bucket
  (migration `stage4_photos`, applied; `photos_test`); a photo made WebP of
  about 250 KB on the device, from a file, the camera or a link; shown on
  cards and a Recipe's page, and kept for offline. `npm run db:test` makes
  Storage's two tables on the bare image first.

- Joe's round on a phone: an aisle for a new Pantry entry; ingredient
  lines name first and on one line, dragged on a phone; subheadings as
  they read; the editor's fields two across, Done at the foot, nothing
  typed lost on a swipe back; a source's X; "Edited" in the log, with the
  maker's own note (migration `stage4_change_notes`), and See all twenty
  at a time; the phone's heading with a smaller photo; a bigger heart; an
  Idea in a popup, notes only, deleted not archived, sorted; a category
  and cuisine required from Draft; a refined selection bar on a phone;
  Dialogs that scroll.

- A production bug hunt after it: new lines saved once; a copied
  Variation's rows keep the ids the app gave them (migration
  `stage4_copy_ids_and_notes`, which also makes `note_change` the only
  way to write a note); a name closed with Escape kept; Edit heading kept
  as it goes; Make it the default, Ideas' Select and Reset fixed; a photo
  with no signal says so; cooks in progress kept apart; Button `link` and
  `ghost-destructive`, and Badge's X, for the hand-made buttons.

**Left for later**
- Photos in Search's results; the timer's notification from the server;
  steps 6 onwards; Joe's
  further rounds on the specs.

## [#14](https://github.com/joestables/lifeos/pull/14) — CI: fewer GitHub Actions minutes

Branch `claude/stoic-ramanujan-9attfe` · 2026-10-18

**What it did**
- GitHub warned that 90% of the month's 2,000 Actions minutes were used:
  each push cost about 11 (three jobs, each rounded up; the browser tests
  7), a push to a pull request ran CI twice, and document-only pushes ran
  everything.
- CI now runs once per push to a pull request and on `master` after a
  merge; the database and browser tests wait for the checks and are skipped
  when only documents change; the browser tests run on pull requests only
  ([CI](../40-operations/environments.md#ci)).
- A migration needs a pull request, a draft at least, before CI can pass
  for it: ADR-0040 and ADR-0035 amended; migrations, environments and
  CLAUDE.md follow. ADR-0035's `main` corrected to `master`.

## [#13](https://github.com/joestables/lifeos/pull/13) — Stage 3: Plan, Events and Google Calendar

Branch `claude/kind-babbage-p00wl4` · 2026-10-14 to 2026-10-17

**What it did**
- Closed Stage 2 (Joe, 14 October); its nightly smoke walk stays deferred.
- Wrote [Stage 3's plan](plans/stage-3.md) from Joe's brief: Plan shows
  every Schedulable Type, filtered by Type, a week on a computer (or a day)
  and a day on a phone; Events, repeating, with the Task ↔ Event switch;
  Google Calendar, incoming only or two-way, always Personal. Its first
  step is the specs, with eleven questions for Joe.
- Moved Lists, Shops and list templates (with live updates and ingredients
  to shopping lists) to a new Stage 4b, after Recipes: the roadmap,
  capability map, data model, Modules list and Notes spec follow, and
  ADR-0042 (live updates) and ADR-0036 (the generated data-model now comes
  with the first Module, `food`, in Stage 4) are amended.
- Drafted Stage 3's specs with Joe's answers: [Plan](../10-requirements/views/week.md#requirements)
  (PLN-001–007), a new [Events](../10-requirements/cross-cutting/events.md#requirements)
  spec (EVT-001–006) and [Google Calendar](../10-requirements/cross-cutting/integrations.md#google-calendar)
  (GCL-001–006), all *proposed*. Capture stays Thoughts and Tasks
  (ADR-0027 amended); Events take Labels (ADR-0014 amended); capture,
  Inbox, items, Reminders, Search, the data model, glossary and capability
  map follow.
- Joe agreed the specs; step 2's decisions written as Proposed ADRs:
  ADR-0047 (how Google Calendar comes in), ADR-0048 (two-way), ADR-0049
  (how Plan reads a week), with Google's rules re-checked; Joe agreed them.
- Step 3's first design pass: Stage 3's screens drawn from the real
  components on `/design-stage-3`, on a design canvas for Joe, with the
  Plan components drafted (PlanWeek, PlanDay, PlanToolbar, WeekStrip,
  AddToDay; PlanCard extended). A second pass after Joe's comments, closer
  to the first Plan design, with "Link a task" on an Event; agreed, and
  written into the design spec (components, patterns) and `/design`.
- Step 4, the schema: an Event's place, Labels and default Reminder; all-day
  Events as dates; Task ↔ Event mapping times; repeating Events;
  `core.plan_items`; Plan's hidden Types; Google Calendar's connections,
  calendars and references, with Google's fields locked on incoming
  calendars. 35 database tests. Applied to the live project on 15 October
  in eleven smaller migrations (`stage3_columns` … `stage3_plan_items`,
  `ontology`), since the connector timed out on larger ones.
  `stage3_convert` (Task ↔ Event mapping times), which the connector holds
  for a confirmation that never reaches the session (it contains a
  `DELETE`), was run by Joe in the SQL editor, checked and recorded.
- Step 5, Events in the app: the Event popup and "New event" (from Plan's
  main action until Plan is built), times kept as dates when all day, an
  end before the start refused; place, notes, Labels; Reminders before an
  Event starts or on its day at a time, its notification saying when and
  where (two small migrations), and the Event default in Settings; the
  Task ↔ Event switch, and a Thought sorted into an Event; Events in
  Search; Tasks *for* an Event, linked or made there, shown on the Task.
  The design spec gains EventTimesField and the Event's Reminder choices.
- Step 6, repeating Events: Repeat on an Event (on a schedule only), each
  occurrence at its time in London either side of the clocks changing,
  shown at once offline; one occurrence changed alone, or the repeat
  stopped from one on; a repeating Event found once in Search. Undoing a
  new repeating Task or Event now takes its repeat with it.
- Step 7, Plan: the week on a computer and the day (a phone's, and a
  computer's when chosen), each Item on its days, the Type filter kept on
  every device, previous, Today, next and any date; adding a Task or an
  Event on a day; dragging to another day with Undo. ADR-0049 amended: Plan
  places Items from what the device holds (for Joe to confirm).
- Steps 8 and 9, Google Calendar incoming: Joe set up Google Cloud; five
  migrations and three Edge Functions (`calendar-connect`,
  `calendar-callback`, `calendar-sync` every five minutes), live; Settings
  connects, sets each calendar Off or Incoming, syncs and disconnects;
  Events from Google are read-only on Plan and in their popup, with "Open
  in Google Calendar"; a broken connection shows in Inbox and the health
  check. ADR-0047's as-built choices recorded for Joe to confirm.
- Step 10, Google Calendar two-way: an outbox on the server filled by
  triggers on Events and their series, and the `calendar-push` Edge
  Function, woken each minute while something waits, sending each Event (a
  repeating one as one Google repeating event) to its calendar, with
  retries and a later change winning; incoming sync recognises what LifeOS
  sent. Four migrations and the function, live; 16 database tests and unit
  tests against a stand-in for Google. Settings offers Two-way and "New
  events go to"; an Event from a two-way calendar is editable and
  draggable. ADR-0048's as-built choices recorded for Joe to confirm.
- Step 11, Joe's first round: "Default calendar" (with None) in place of
  "New events go to", and a Calendar field on a new Event; a Task's and an
  Event's popup one height on a phone (440px), scrolling inside; TimeField
  a Select of quarter hours. Then a bug hunt of Plan and Calendar, its
  findings fixed: Events made in LifeOS stay on disconnecting; a Task
  switched from an Event isn't deleted by Google; changes made mid-push
  aren't lost; Google's older cancellations, changed repeats, deleted
  repeats and repeats made from Events handled; Plan's midnight ends, a new
  Event's start time and dragging while loading fixed. Six migrations and
  four Edge Functions, live; 19 database tests, unit tests and walks.
- After Joe's report: the app's read of my calendars was refused the new
  `made_in_lifeos` column, so Settings lost its Google Calendar card or
  offered Connect; granted, tested, and Settings now says when it can't
  load. No empty "…" menu. Connecting Google Calendar is finished in the
  app by the person who began it (`calendar_received`, `calendar_finish`);
  `calendar-callback` and `calendar-connect` redeployed.
- Stage 3 closed (Joe, 17 October): plan, roadmap and CLAUDE.md say so;
  the as-built choices in ADR-0047, 0048 and 0049 carried to the roadmap's
  open questions for Joe to confirm.

## [#12](https://github.com/joestables/lifeos/pull/12) — Stage 2, step 14: Labels as filters, Thoughts ticked off

Branch `claude/laughing-babbage-maqg0k` · 2026-10-13

**What it did**
- Joe's second round from using LifeOS (plan step 14), each specified
  first in the design system:
  - `LabelChips`: my Labels as pills to choose, any number at once, kept in
    the page's address. On Notes they replace the Label tabs; on Tasks they
    replace By label, sit under the view Tabs, stay chosen across views and
    are given to a "New task"; on Inbox they sit at the top (INB-007).
  - Capture shows the Labels as pills, given to the Thought or Task saved
    (CAP-009).
  - Thoughts take Labels, shown in their row and set in their popup, and
    kept when sorted (ADR-0014 amended).
  - A Thought has a checkbox, as a Task does: ticked off, it is *done* and
    leaves Inbox, with Undo; a Thought's notification offers Done
    (INB-006, REM-005; ADR-0037 amended).
  - Inbox's "To sort" is "Thoughts"; the morning digest says "4 thoughts".
  - Done Tasks are struck through: a line-through didn't reach the title's
    button in a row.
- Converting keeps the status where the new Type has it, else active, as
  ADR-0019 says (a done Thought made a Note is an active Note).
- Two migrations (conversion's status, the digest; the generated ontology:
  Thought is Completable, with *done* and Labels), a new database test file,
  and browser tests for each change on desktop and phone.
- Live: the migrations are applied as `20261013190144` and `20261013190156`;
  the advisors found nothing new.

## [#11](https://github.com/joestables/lifeos/pull/11) — Stage 2, step 14: Joe's first round, and a bug hunt

Branch `claude/kind-dijkstra-1kv0xt` · 2026-10-12

**What it did**
- Joe's first round from using LifeOS (plan step 14). The changes, each
  specified first in the design system:
  - Convert's toast has Undo (ITM-004 3).
  - Whatever can be pressed shows the pointing hand.
  - Capture is "New" with a speech bubble at the top right of every page,
    no longer in the drawer (`CaptureButton`).
  - Pull to refresh on a phone (`PullToRefresh`): the page scrolls in its
    own box, which the browser's can't reach.
  - Search is a popup on a phone too, closed by a tap outside; the Search
    page is gone.
  - A checkbox fills with its tint on hover.
  - "New task" opens a new Task with every field, kept on Save
    (`NewTaskDialog`, sharing `TaskFields` with the Task popup; TSK-001 4).
  - Notes sit in a masonry, like Keep.
  - The drawer says nothing while all is saved.
  - "New task" and "New note" sit just after the Tabs (`PageAction`,
    `TabsRow`).
- A bug hunt across the app and database, with fixes:
  - A default Reminder no longer comes back or doubles when a date moves.
  - A Reminder already past when it was set isn't sent.
  - Converting keeps a Thought's Reminder when Tasks get no default.
  - Refused changes can be cleared (OFF-004 2).
  - Signing out stops this device's notifications (ACC-003 3).
  - N and / don't fire in menus.
  - A Label made twice offline is one Label.
  - Undo of "done" restores Someday and takes away a repeat's next
    occurrence.
  - A fixed Reminder is read in the home timezone.
  - The date picker closes after a pick.
  - Settings' times are kept on leaving the field.
  - Two fixes to the nightly run and the notification sender.
  - The full list is in the [plan](plans/stage-2.md#bug-hunt-12-october).
- Plan step 13, the nightly smoke walk, is deferred until the roadmap is
  complete; Stage 2 is provisionally closed (Joe, 12 October), with step
  14's fixes still coming.
- The Notes masonry places cards from what they show, so they never
  jump; the design screenshot test waits for its page to be drawn (it
  sometimes caught a blank page).
- One migration (undoing a conversion, the default Reminder, past
  Reminders, Label aliases, the nightly run, stuck notifications), 12 new
  database tests, and browser tests for each change on desktop and phone.
- Live: the migration is applied as `20261012214527`; the advisors found
  nothing new.

## [#10](https://github.com/joestables/lifeos/pull/10) — Stage 2, step 12: Search

Branch `claude/kind-dijkstra-1kv0xt` · 2026-10-12

**What it did**
- Plan step 12. Search opens from a button beside the brand in the drawer,
  or with / on a computer: over the page on a computer (`CommandDialog`),
  as its own page on a phone, which keeps what was typed in its address so
  going back from a result finds it again.
- Results come as I type, from `core.search_items` (step 4's full-text
  search over titles, Labels and bodies), best match first, grouped by
  Type, each with its TypeTile, its title and one line — the body line it
  found, the Labels that matched, or a Task's dates — the words matched in
  bold. They are shown as the device has them, so unsent changes count; a
  repeating Task shows once. The arrow keys and Enter, or a tap, open the
  Item where its Type opens.
- Offline, or with the server out of reach, the Items on the device are
  searched the same way, and Search says "Offline · Results may be
  incomplete". Searches are never kept on the device.
- New in the design spec first: Command's states and keys, the drawer's
  Search button, and a Search section in patterns. Command is on the
  design-system page.
- 16 unit tests and 4 browser tests (desktop and phone; / on a computer
  only). No migration: the database's part came with step 4.

## [#9](https://github.com/joestables/lifeos/pull/9) — Stage 2, step 11: Reminders and notifications

Branch `claude/kind-dijkstra-1kv0xt` · 2026-10-12

**What it did**
- Plan step 11
  ([ADR-0044](../20-architecture/adr/0044-reminder-delivery.md)). Each
  minute `pg_cron` queues what has come due, one row per notification and
  device: Reminders (up to 12 hours late, then recorded as missed), each
  person's morning digest at their digest time ("2 overdue · 3 today · 4 to
  sort", skipped when nothing needs them), and, for those without a digest,
  one nudge per overdue Task at their default time. When rows wait it wakes
  `send-notifications`, which sends them by Web Push (topic and tag so a
  repeat replaces itself, high urgency) and records each: sent, failed and
  tried again, gone (the device stops being sent to, and `ops.events` says
  so), skipped (done or deleted meanwhile) or missed.
- Done and Snooze on a notification go to `notification-action` with the
  delivery's token; Done on a Task repeated after completion makes its
  next with the engine; Snooze brings it back in an hour, for me only.
- LifeOS's own service worker (vite-plugin-pwa's injectManifest): the
  offline files as before, the notification (its title, time and buttons),
  a tap that opens the Item in the window already open, and presses made
  with no signal kept and sent later.
- Settings gains Notifications (this device's "Turn on", each device with
  its switch and Remove; "Add LifeOS to your Home Screen first" in an
  iPhone's browser) and Reminders (default time, dated Tasks and Thoughts,
  the morning digest and its time). Inbox offers to turn notifications on
  while no device has them, with "Not now". A Task's popup lists its
  Reminders, each changed or removed, and adds them on its do-on or due
  date or at a set time; a Thought's at a set time. A repeating Task's own
  Reminders go to each occurrence. A dated Thought's Reminder respects the
  Thought default.
- New in the design spec first: ReminderList, ReminderDialog, Alert's
  action, the Settings cards and Inbox's offer. ADR-0044 now says the VAPID
  keys are made by the sender and kept in Vault, every secret is checked
  by the database (nothing typed into a dashboard), and the health check
  looks for notifications waiting over an hour.
- 29 database tests, 9 tests of the two functions, 10 unit tests and 9
  browser tests (each on desktop and phone). A browser can't be made to
  show a real notification in a test, so what a push becomes is a unit
  test, and a real one on each device is checked by hand.
- Live: the migration is applied as `20261012105115`; `send-notifications`
  and `notification-action` are deployed; Vault holds `push_secret` (made in
  the database) and the VAPID keys, which the sender made on its first run;
  `minute-notifications` runs each minute. A call to `notification-action`
  with a wrong token is refused. The security advisor's note that signed-in
  people can call `core.vapid_public_key` is meant: it returns only the
  public key a device subscribes with.

## [#8](https://github.com/joestables/lifeos/pull/8) — Stage 2, step 10: repeating Tasks

Branch `claude/kind-dijkstra-1kv0xt` · 2026-10-12

**What it did**
- Plan step 10. `packages/recurrence`, the one repeat engine
  ([ADR-0045](../20-architecture/adr/0045-extending-series.md)), ported from
  v1 with its cases and no dependencies, now in calendar days: daily, every
  weekday, weekly on chosen days, every N days, weeks, months or years,
  monthly on a date, the nth or last weekday or the last day, yearly
  (skipping 29 February), an end by date or count, after completion, and
  the window a run makes. The app and the Edge Function import the same
  files.
- A Task's Repeat field opens the Repeat Dialog (the first RadioGroup of
  `cards`: on a schedule, or after it's done). The device works out twelve
  weeks of occurrences and the one after, and `core.set_repeat` writes the
  series and them in one call, offline too. Changing the repeat of an
  occurrence starts a new series from it, keeping occurrences I had
  changed; "Don't repeat" stops it there. Ticking a Task repeated after
  it's done makes its next (`core.complete_occurrence`).
- Only a series' next open occurrence shows, in Tasks and Inbox; one
  overtaken by a newer due one is skipped unless I changed it. Rows show
  the repeat ("Weekly"); the Recurring view lists each repeating Task once,
  on a schedule then after it's done, with its repeat in full. Occurrences
  a repeat took away stay out of Recently deleted (ITM-003).
- The nightly run: the `extend-series` Edge Function, called at 02:00 UTC
  by the `nightly-series` job through `pg_net` with a secret in Vault, keeps
  every series twelve weeks ahead, makes a missing after-completion next,
  skips overtaken occurrences and records its heartbeat, which the health
  check now watches ([runbook](../40-operations/runbook.md#the-nightly-series-run)).
- ADR-0045 now says each window includes the first occurrence beyond it,
  so ticking a yearly Task still shows the next, and that the engine works
  in days. 38 engine tests, 27 database tests, 5 tests of the nightly run,
  11 more unit tests and 5 browser tests (each on desktop and phone).
- Live: the migration is applied as `20261012024305`; `extend-series` is
  deployed; Vault holds `project_url` and `series_secret` (made in the
  database, never copied out); a run by hand made the heartbeat, and a call
  with the wrong secret was refused. The secret is checked against Vault by
  the database, so nobody types a copy into the dashboard. `pg_net` was left
  in `public`: moving it hangs on the live project
  ([runbook](../40-operations/runbook.md#the-nightly-series-run)).

## [#7](https://github.com/joestables/lifeos/pull/7) — Stage 2, step 9: Tasks

Branch `claude/kind-dijkstra-1kv0xt` · 2026-10-12

**What it did**
- Plan step 9, the Tasks page: All tasks (Overdue, Today, Tomorrow, each
  remaining day of the week by name, Later, No date, Someday), By label (an
  open group per Label, then No label; each Label's group ends with "Add a
  task", which gives the new Task that Label, its date understood) and
  Completed (most recently changed first: the database keeps no done
  time). "New task" opens capture as a Task. The Recurring view comes with
  repeating Tasks (step 10).
- A Task's row, shared with Inbox: tick done (with Undo; unticked in
  Completed it is open again), time, "Since Thu", due (red once passed),
  Labels, sub-tasks "2/5", Tomorrow and the star on hover, and a "…" menu
  with Tomorrow, Someday and Delete.
- The Task popup: its title and notes kept as typed, do-on date and time
  (a time with no day opens the Calendar to ask for one), due date,
  Labels from the LabelPicker, sub-tasks (tick, rename, remove, add), the
  star. Someday clears the do-on date; a date makes it active again.
- New in the design spec first: DateField, TimeField, SubtaskList, AddRow,
  TaskDetails, and a Tasks section in patterns. The app reads sub-tasks.
- Found on the way: By label's groups were all closed when they arrived
  after the page was drawn; the do-on Calendar stayed open after asking
  for a time's day; the stand-in's session expired when a test's clock ran
  ahead of the real one. 7 unit tests and 7 browser tests (each on desktop
  and phone).

## [#6](https://github.com/joestables/lifeos/pull/6) — Stage 2, step 8: Notes

Branch `claude/kind-dijkstra-1kv0xt` · 2026-10-11

**What it did**
- [ADR-0046](../20-architecture/adr/0046-note-bodies.md), chosen by Joe: a
  Note's body is Markdown, edited in place with TipTap (lists, checklists,
  bold, italic, links; no headings, quotes or code), loaded only when a
  Note opens (about 145 KB compressed). A round-trip test keeps the editor
  from changing what it is given. The data model says an Item's body is
  Markdown.
- Plan step 8, the Notes page: Tabs of the Labels my Notes have; Pinned,
  then Others, most recently changed first, as NoteCards in a grid (the
  start of the body as it reads, cut after 8 lines; Labels at the foot);
  "No notes yet". "New note" opens an empty Note with its title ready to
  type, kept only once something is typed. A Note opens in a 640px popup
  on a computer and on its own page on a phone, its title and body edited
  in place and kept as they are typed (a short pause, then the write
  queue; on closing or leaving at once). Its Labels are given from the
  LabelPicker, where a new one can be made. An untitled Note's first line
  stands in without its Markdown marks.
- New in the design spec first: NoteCard and NoteGrid, NoteEditor,
  LabelPicker, ItemDialog's 640px and editable title, ItemPage's editable
  title, and a Notes section in patterns.
- Found on the way: TipTap's focus command waits a frame, so what was typed
  straight after Enter in the title could land in the wrong place; the
  body is now focused at once. Ticking a checklist line no longer moves
  the keyboard focus. Checklist lines use the editor's own markup, styled
  like the Checkbox: CI's phone runs showed Enter on an empty checklist line
  not leaving the list with a custom line component, because on Chrome for
  Android the editor reads Enter from the page's change. 11 unit tests (the reader, the round trip) and 6
  browser tests (each on desktop and phone).

## [#5](https://github.com/joestables/lifeos/pull/5) — Stage 2, step 7: Inbox

Branch `claude/kind-dijkstra-1kv0xt` · 2026-10-11

**What it did**
- Plan step 7, the Inbox: Overdue (only a due date makes a Task overdue),
  Today (timed first) and To sort (Thoughts, newest first, with when they
  were captured and any Reminder), each hidden when empty, and "Nothing
  needs you". A repeating Task shows only its next open occurrence. Tick a
  Task done or move it to tomorrow, with Undo. A Thought becomes a Task or
  a Note in one action (buttons on hover; on a phone the "…" menu, or a
  swipe right to make it a Task), or is deleted with Undo. Made a Task,
  its dates are read as they were meant when it was captured, its title
  loses them, and a Reminder at the same moment as the Task's own is
  removed rather than kept twice (added to INB-002); the "…" menu's
  Convert to does the same. Inbox's count is in the drawer. Tapping a row
  opens its Item.
- The app now reads my Reminders. New in the design spec first: ItemRow's
  hover actions, "…" menu and tap to open; SwipeAction; SectionLabel's red
  Overdue. 6 unit tests (groups, dates) and 6 browser tests (each on
  desktop and phone); a captured Thought is now checked to show in Inbox at
  once, so CAP-001 is verified.

## [#4](https://github.com/joestables/lifeos/pull/4) — Stage 2, step 6: capture in the app

Branch `claude/kind-dijkstra-1kv0xt` · 2026-10-11

**What it did**
- Plan step 6, capture in the app. Capture opens over any page from the
  drawer's button or N on a computer, the top bar or Inbox's Fab on a
  phone, and leaves the page as it was. It makes a Thought unless switched
  to Task. A new package, `packages/capture`, reads dates with chrono-node
  and the spec's rules (the coming weekday, today included; "next week" is
  Monday; "may", "sun", "march" only next to a number or after "on"; "due"
  and "by" for deadlines; date words out of a Task's title), so the capture
  address can share it later. A dated Thought is offered as a Task ("Task,
  Fri 18:00?") and, kept as a Thought, gets a Reminder at that time or my
  default time, in my timezone; a Task shows the dates it will be saved
  with. A toast says what was made, with Undo. The app now reads my
  settings (timezone, default Reminder time). New in the design spec,
  first: the CaptureDialog, Input `lg`, a Capture section in patterns, and
  toasts above the Fab on a phone (found on the walk: a toast covered it).
  One rule added to CAP-003: "at 6" with no am or pm is 18:00. 33 parser
  tests, 2 date tests and 6 browser tests (each on desktop and phone).

## [#3](https://github.com/joestables/lifeos/pull/3) — Stage 2, steps 1–5: specs, design, schema, working with Items

Branch `claude/kind-dijkstra-1kv0xt` · 2026-10-10 to 2026-10-11

**What it did**
- Wrote the [Stage 2 plan](plans/stage-2.md), shaped like Stage 1's, with
  five questions for Joe, since answered.
- Drafted the Stage 2 requirements, all *proposed*: capture (CAP-001–008),
  Inbox (INB-001–005), Notes (NTE-001–005), Tasks with repeats
  (TSK-001–011), Reminders (REM-001–009), working with Items (ITM-001–007)
  and Search (SRC-001–003). New specs: `views/notes.md`, `views/plan.md`,
  `cross-cutting/items.md`.
- Re-checked before Stage 2: iOS Web Push still shows no notification
  buttons; Gemini can't post to a custom address. Recorded in the reminders
  and capture specs and the roadmap.
- The capability map, roadmap, docs index and `CLAUDE.md` say Stage 2 is in
  progress; the data model marks a Note's colour as an open question
  (colour means Module).

- Joe's answers (10 October), and every document they touch:
  - Capture from outside the app (CAP-005–008, an Android widget) deferred
    to a new Stage 10, after every other stage: ADR-0027 and 0028 amended;
    roadmap, capability map, overview, integration setup, data model and
    non-functional updated.
  - Capture opens over any page and leaves you where you were; on a phone,
    from a button in the top bar (patterns and components).
  - Specs rewritten without implementation detail. Items open on their own
    page or in a popup; one Recently deleted page; no Recent; marks per Type
    (Notes pinned, Tasks starred, Recipes favourited); Labels on Notes and
    Tasks only, filtering Notes rather than heading them (ADR-0014
    amended); Notes have no *idea* status (ADR-0037 amended); steps became
    sub-tasks; Reminders go to every registered device.
  - Colour by Type, with no Module name above page titles: ADR-0043, and
    ADR-0041 amended. The design-language, glossary, data model and
    `CLAUDE.md` state the new rule; tokens, components and patterns carry a
    note until the colours are designed (plan step 3).
  - The data model's Types table gains each Type's colour, Labels and mark;
    `core.stars` and `core.recent` became `core.marks`; `task_steps` became
    `subtasks`.

- Designed every Stage 2 screen (plan step 3, first pass) on a design
  canvas, desktop and phone, dark and light, from the design system's tokens
  and components, with proposed values for the Type colours. Nothing in the
  design spec or code changes until Joe has commented.

- Second design pass after Joe's comments (plan step 3): the standard
  shadcn Sidebar, one place and style for each page's main action, no hint
  text, Tasks opening as a centred popup, the Tasks views All Tasks, By
  Label, Recurring and Completed, ScrollArea instead of browser scrollbars,
  and a fixed stylesheet bug that made primary buttons unreadable. The Tasks
  and Notes specs say how their Items open and which views the Tasks page
  has.

- Joe agreed the specs and the second pass (11 October), with sentence case
  for the Tasks views and main actions and a "+" only on a phone's floating
  buttons; every Stage 2 requirement is now *agreed*.
- Plan step 2: [ADR-0044](../20-architecture/adr/0044-reminder-delivery.md)
  (how Reminders are delivered) and
  [ADR-0045](../20-architecture/adr/0045-extending-series.md) (where
  repeating Items are made), both *Proposed*; the data model, overview,
  reminders spec, non-functional, runbook and integration setup cite them.

- Plan step 3: the agreed designs went into the design system — Type colour
  tokens with text and foreground values that reach 4.5:1, `TypeScope`,
  `TypeTile`, `TypeBadge`, `TypeDot` and a coloured Checkbox in place of the
  Module components; shadcn's standard Sidebar (256px, full height);
  ScrollArea for the page and the drawer, with a thin themed scrollbar for
  anything else; the phone's Fab; PageHeader's main action; no kicker; and
  in the spec, how Items open, RadioGroup `cards`, Command, the empty state
  and no hint text. ADR-0026 amended: Settings opens from your row. The
  design-page screenshots were refreshed and looked at, and the shell walked
  in dark and light, desktop and phone.

- Joe agreed ADR-0044 and ADR-0045 (11 October): both are now
  *Provisionally agreed*, and every document citing them says so.
- Six app icon options on the design canvas, each shown as the icon,
  Android's round crop, on dark and light home screens, in a browser tab and
  as the drawer's mark.

- Joe chose option C, the graph. It is in the design spec (patterns, "The
  app icon"; `BrandMark` in components), as `public/icon.svg` and
  `public/favicon.svg` with the PNGs drawn from them, in the manifest
  (`any` and `maskable`), as the favicon and Apple touch icon, and as the
  brand mark in the drawer, the phone's top bar and sign-in.

- Plan step 4, the Stage 2 schema. The ontology package gains each Type's
  colour, Labels, mark, sub-tasks and default Reminder, and a Note loses
  its *idea* status. Three migrations: Labels (one set per Space, "home" is
  "Home"), marks, sub-tasks, series with one occurrence per date made,
  Reminders whose `fires_at` follows the Item in the person's timezone (a
  dated Task's default Reminder made and removed by a trigger), push
  devices, deliveries kept from the app, each person's settings, a hand-made
  order, `touched_at` kept by triggers, and full-text search; then the write
  functions for all of them and `search_items`. 74 new database tests
  (Labels, marks and sub-tasks 27; Reminders and devices 26; series and
  search 21). The app reads every Item column but the search index.
  Applied to the live project after CI passed; then the security advisor
  showed every LifeOS function was executable by PUBLIC: Stage 1's
  per-schema "revoke from public" can't work in Postgres. A fourth
  migration revokes it and changes the default for everything `postgres`
  makes; `core_privileges_test.sql` keeps it so. Signed-out visitors could
  never reach them (no usage on the schemas).
- After applying: the advisors show no function open to people signed out.
  Left as they are: `register_device` runs as its owner, by design (a
  browser's push endpoint moves to whoever registers it); deliveries,
  heartbeats and health runs have row-level security and no policies, so
  only the jobs read them; leaked-password protection is off, as only the
  test account can use a password.

- Plan step 5, working with Items. Every Item has a link of its own,
  `/item/<id>`; a Thought or Task opens in a Dialog over the page
  (`?item=<id>`, so Back closes it), a Note too on a computer and on a page
  of its own on a phone; an unknown link says "This can't be found". The
  Dialog and page carry the Type's tile and name, the star or pin, and a
  "…" menu with Convert to (only Types the app has, from the ontology's new
  `stage`) and Delete, which says so with Undo. Settings, reached from your
  row in the drawer: Labels (a Card on a computer, its own page on a phone:
  new, rename, delete with a count), Recently deleted (newest first, Restore
  with Undo) and Sign out. An offline notice tops every page. New shared
  components, specified first: ItemDialog, ItemPage, BackLink, CardRow,
  EmptyState, a large TypeTile, ItemRow's always-shown control, PageHeader's
  back link. The data layer reads deleted Items too, and Labels, Label
  links and marks, each laid over by unsent writes; a new database function
  `convert_item`. Found on the way: reopening the app within 30 seconds of
  a change showed the device's copy without asking the server — it now
  always refreshes on start. 12 unit tests and 8 browser tests (each on desktop and
  phone) added; the stand-in Supabase now keeps the writes it is sent.
- Before merging: the items browser test moves between pages inside the
  app after a write, as a reload a moment after Undo could come before the
  write was stored (it failed CI once on a slow runner).

**Left for later**
- Merged mid-stage, at Joe's request, so production shows the work so far.
- The build (plan steps 6–14): capture in the app, the Inbox, Notes and
  Tasks lists, series' occurrence functions (step 10) and the notification
  job (step 11).

## [#2](https://github.com/joestables/lifeos/pull/2) — Phone menu button; Supabase URL settings

Branch `claude/stage-1-foundation` · 2026-10-10

**What it did**
- Signing in on production landed on `joestables.uk`: Supabase's Site URL
  was v1's site and production wasn't an allowed return address. Joe fixed
  the settings; integration-setup.md now records them exactly.
- Joe found the phone's menu button cramped: it is now 48px with a 22px
  icon, in a 64px top bar (tokens and components first).

## [#1](https://github.com/joestables/lifeos/pull/1) — Stage 1: the foundation

Branch `claude/stage-1-foundation` · 2026-10-09 to 2026-10-10

**What it did**
- Wrote the [Stage 1 plan](plans/stage-1.md).
- Drafted the Stage 1 requirements: sign-in and Spaces (ACC-001–003) and
  offline writes (OFF-001–005), all *proposed*.
- `CLAUDE.md` and the docs index now say Stage 1 is in progress.
- Joe agreed the eight requirements.
- Checked access from the cloud session: Supabase (new `lifeos` project in
  London, empty), GitHub and Vercel all reachable through their connectors;
  direct HTTPS to `*.supabase.co` and `*.vercel.app` is blocked by the
  environment's network policy.
- ADR-0040: migrations are applied by Claude through the Supabase MCP.
  Recorded the new environment in `environments.md` and the Google sign-in
  settings in `integration-setup.md`.

- Published three design directions for the look-and-feel exercise (plan
  step 3). Joe chose Stone, to be made monotone and coloured by Module;
  published three variations of that and recorded the direction in the
  design language. Joe chose B1's neutrals; published two subtle
  refinements of it (C2, C3) beside it (C1). Joe chose C1 with C2's hairline
  edges: ADR-0041.
- Wrote the design system as a specification in `docs/30-design/` (README
  with the checklist and enforcement, tokens, components, patterns, a frozen
  reference page) and amended ADR-0038 with how it is kept consistent.
- Merged Joe's `.claude/settings.json` change from `master` (whole Supabase,
  Vercel and GitHub servers allowed) and updated `environments.md`.
- Set Vercel's deployment protection to previews only, so production is
  public. Joe finished the Supabase and Google sign-in settings. Cut-over
  done: v1 paused without a `pg_dump` (Joe's choice); ADR-0003, the runbook
  and backups updated.
- Re-checked shadcn's default (Base UI, ADR-0034) and drafted the data
  layer as ADR-0042, which Joe agreed; linked it from ADR-0009, the offline spec,
  the data model, contracts, overview and roadmap.
- Scaffolded the app (plan step 5): Vite, React, TypeScript, Tailwind,
  TanStack Router and Query, the PWA plugin, ESLint (including the rule that
  only `src/data/` imports Supabase), Prettier, Vitest and Playwright;
  `npm run check` runs them. Wrote `src/styles/theme.css` from the tokens,
  since the build needs them. shadcn's CLI can't reach its registry from the
  cloud session, so `components.json` is written by hand.
- The ontology package (plan step 6): the core Types, their link types and
  in-place conversions, with the generated lookup-table migration and its
  staleness check.
- The core schema (plan step 7): people, Spaces, Items, links and the
  activity log, with row-level security, the visibility rule in
  `core_private`, and the write functions of ADR-0042. 42 database tests;
  `npm run db:test` runs them in a cloud session. A first CI workflow
  (plan step 10) runs the checks, the build and the database tests. Once CI
  passed, applied the three migrations to `lifeos` and renamed the files to
  the versions it recorded; the security advisor is clean (the
  `rls_auto_enable` warnings are gone).
- The data layer (plan step 8): `src/data/` with the write queue, unsent
  changes laid over the cache, the cache kept on the device, and sign-out;
  generated database types with a CI check; 19 unit tests. OFF-001–003 and
  ACC-002 verified; OFF-004, OFF-005 and ACC-003 built. Set the public
  Supabase values on Vercel.
- The design system in code (plan step 9): every shadcn component in
  components.md restyled from shadcn's Base UI source, LifeOS's own
  components, the `/design` page, the lint rules and the token check.
  Added to the spec first: `--switch-thumb`, `--shadow-thumb`, `--m-core`,
  `--selected`, `--selected-foreground`, `--pressed-foreground`, the "Not
  saved" state, and the DropdownMenu label rule; `--radius-full` added to
  the theme. Token tables are checked against the theme rather than
  generated (ADR-0038 amended).
- The app shell (plan step 9a): sign-in with Google only, the drawer, empty
  pages, sign-out with the unsent-writes warning, the privacy page Google
  asks for; email/password sign-up refused by a database trigger. Browser
  tests against a stand-in Supabase, with screenshot tests of `/design`
  (plan step 10); Playwright pinned to the Chromium in the cloud session.
  ACC-001 and ACC-003 verified.
- The `can_read` benchmark (plan step 11): reading every Item was slow
  through per-row checks, so the policies now work visibility out as sets
  once per query: 3–6 ms on 7,600 seeded Items. ADR-0017 amended; the result
  is in non-functional.md.
- `ops.events` and the nightly health check (plan step 12): the app reports
  crashes, uncaught errors and refused writes without any Item content; a
  `pg_cron` job records the day's findings. OFF-004 verified. The crash
  screen went into patterns.md first.
- Joe dropped plan step 13: no backups for now, and no notifications; the
  health check's findings stay in `ops.health_runs` for Joe or Claude to
  read. ADR-0035 amended; backups, runbook, environments, overview,
  non-functional, data model, roadmap and the plan updated.
- Joe's first sign-in worked. On his phone the app felt slow, cramped, and
  the drawer floated like a popup. The drawer is now shadcn's Sidebar; on a
  phone it is a Sheet attached to the left edge (288px, full height), kept
  in the page while closed so it opens without rendering, sliding in over
  300ms (new tokens `--duration-sheet`, `--ease-sheet`). Every Sheet is now
  attached to its edge. Pages scroll with the window, a top bar sits clear
  of the notch, drawer items are 44px on a phone, phone page padding went
  from 14px to 20px, and each page's code starts loading when its link is
  touched. Spec first: tokens, components and patterns.
- Closed Stage 1: ACC-001's Google round trip checked by Joe; the plan says
  what carries into Stage 2; `CLAUDE.md`, the docs index and the roadmap
  say Stage 2 is next and starts with its plan and specs.

**Left for later**
- An app icon: the design system has none yet, so the manifest has no icon
  and the app can't be installed until one is designed.
- Joe published the Google sign-in app. Its home page and `/privacy` page
  go live with the first deploy (plan step 9a); brand verification is
  optional and waits until then.

## No PR — Docs structure for LifeOS v2 (Stage 0)

Branch `claude/affectionate-lamport-cukhtr` · 2026-10-09 · pushed straight to
`master` to create it, since the repository had no `master` yet

**What it did**
- Created the `docs/` structure (foundation, requirements, architecture,
  design, operations, roadmap, history) and `CLAUDE.md`, from the redesign
  summary of 8–9 October, which is not kept in the repository. The
  hand-drawn knowledge graph is frozen in `docs/history/`.
- Recorded 36 ADRs: decisions agreed in the redesign discussion, and leans
  as Proposed.
- Added the **Provisionally agreed** ADR status and moved every agreed
  decision to it (Joe is open to changing course while the design is
  young).
- Introduced **Thoughts** (ADR-0037): capture makes a Thought that waits in
  Inbox to be sorted into Notes, Tasks, Lists and other Types. Amended ADR-0005, 0006,
  0007, 0018, 0019, 0023, 0027, 0028 and 0033, and updated every document
  that mentioned Notes as captures.
- Added **one design system, built from shared components** (ADR-0038), set
  up in Stage 1.
- Joe's ADR review: every Proposed ADR moved to Provisionally agreed except
  ADR-0030 (activity log), agreed afterwards to start small: items and
  links only in Stage 1. Notes are Personal only.
  Sign-up is open to anyone with Google; people connect as Contacts, then
  invite each other into a Household (ADR-0039, amending 0003 and 0017).
  Deleted Items can be recovered from Settings (ADR-0032, amending 0026).
- Moved Stage 2's requirements out of Stage 0, to the start of Stage 2.
- Strengthened the documentation-consistency rules in `docs/README.md` and
  `CLAUDE.md`; added this `50-progress/` folder.
- Added `.claude/settings.json`, pre-approving the Supabase MCP tools under
  both server names, and the rules for Claude running SQL.

- Drew the context and container diagrams in the architecture overview;
  Stage 0 is done ([plan](plans/stage-0.md)).

**Left for later**
- Stage 1's plan and specs (sign-in and Spaces, offline writes).
