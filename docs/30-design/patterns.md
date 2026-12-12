# Patterns

*How screens are put together from the [components](components.md) and
[tokens](tokens.md). See them in [reference.html](reference.html).*

## Page anatomy

```
AppShell
├── Drawer (Sidebar)          brand and Search · pages · sync status · you
└── Page                      the page's wash at its top
    ├── PageHeader            title · Capture (right, on a computer)
    └── Content               36px sides, 20px between sections, in a ScrollArea
        ├── Tabs (optional) · main action (just after them; a Fab on a phone)
        └── Sections          SectionLabel + rows, cards or a grid
```

- One PageHeader and at most one primary button per page: the page's main
  action ("New task", "New note"), always in the same place and style — a
  PageAction just after the page's Tabs on a computer, 16px from them (a
  little more than they are from each other), and a Fab on a phone.
- Capture (a pen on a square, and the word, a glass pill) is at the top
  right of every page: in the PageHeader on a computer, the top bar on a
  phone ([ADR-0070](../20-architecture/adr/0070-visual-direction-deep.md)).
  Search (a glass circle with `search`) is in the drawer, beside the name
  (Joe, 11 December). No
  page's own button shares Capture's word: Recipes' says "New recipe" (Joe,
  15 November).
- Items open in a Dialog or on their own page ([below](#opening-an-item));
  focused tasks (capture, confirming) in a Dialog.
- No browser scrollbars: whatever scrolls is a ScrollArea.
- Content never fills edge to edge without the 36px page padding.
- **One reading width for rows** (Joe, 24 October): a page or tab whose
  content is a column of rows or Cards — Home, Plan, Notes' Thoughts, Settings,
  the Pantry, Week's day, Recipes' Shop, a List — is 696px wide
  at most, the same on every one of them (Joe, 15 November; `max-w-reading`,
  or `max-w-3xl` on the box that also carries the page's 36px padding),
  left-aligned. Grids and weeks (the library,
  Notes and its Lists, Recipes' Week, Week's week) and a food shop's aisles take
  the page's width.

## The page

*([ADR-0070](../20-architecture/adr/0070-visual-direction-deep.md),
Provisionally agreed: the Deep look.)*

- **The wash:** the page area's top carries a soft light of colour, a
  straight fade and a glow at the top right, gone by 420px. It is the
  page's Type colour on a page about one family of Types (Plan blue, Notes
  yellow, Gym coral, Recipes green, Wardrobe orange; `--wash-type-strength`)
  and a neutral slate on Home, Week, Search and Settings (`--wash`,
  `--wash-strength`). AppShell sets it (`data-wash`) from the drawer page
  the address is under; a page in a colour of its own takes that colour's
  wash wherever it is (the review of 10 December): a shop green, a List
  yellow, and the Settings pages about one family of Types — Recipe lists
  and Archived recipes green; Equipment, Muscle groups, Recovery and
  Archived exercises coral; Wardrobe's lists and Retired garments orange —
  their back links in that colour too.
- **Cards are translucent** over it; what floats (the drawer, glass buttons,
  menus, popovers, dialogs, toasts) is glass, blurring what is behind it
  ([tokens](tokens.md#colour-glass)).
- **A page opening:** its title and Cards rise 8px and fade in, the Cards
  30ms apart up to the sixth; a Tab's panel fades in. Nothing else moves,
  and never the box that holds the floating button
  ([tokens](tokens.md#motion)).

## The drawer

- Order and pages are fixed by [ADR-0026](../20-architecture/adr/0026-navigation-drawer.md):
  Today, Week, Plan, Notes, Gym, Recipes and Wardrobe. The Meal plan and
  Shopping are Recipes' tabs, and a page not built yet (Cardio, Goals,
  Finance) isn't in the drawer until its stage builds it (Joe, 20 November;
  [ADR-0069](../20-architecture/adr/0069-lists-and-recipes-tabs.md)).
- shadcn's standard Sidebar, floating: 12px in from the window's top, left
  and bottom, `--radius-xl`, glass (`--sidebar` with `--backdrop`), lit by
  `--shadow-card`'s edge
  ([ADR-0070](../20-architecture/adr/0070-visual-direction-deep.md)). On a
  phone a left Sheet attached to the edge, the full height of the screen,
  opened by the menu button at the top left. 240px on both (Joe, 11
  December: a little narrower).
- Each page's icon is in its Type colour; Home's and Week's are grey.
- The current page is a glass pill, filled `--sidebar-accent` with
  `--shadow-glass`, its text in `--foreground` at weight 700, on every page;
  the others are 600.
- Counts are 12px, muted, tabular, on the right.
- Each page's icon: Home `house`, Week `calendar-days`, Plan
  `list-todo`, Notes `sticky-note`, Gym `dumbbell`, Recipes `chef-hat`,
  Wardrobe `shirt`; once built, Cardio `footprints`, Goals `target` and
  Finance `wallet`.
- The header holds the brand (the app icon at 24px, then "LifeOS" at 16px
  weight 750) and, at the end of its row, Search, a 40px glass circle
  (SearchButton), on a phone and a computer alike (Joe, 11 December).
  Capture isn't in the drawer: it is at the top right of the page, and in
  a phone's top bar beside the menu button. The foot
  holds your row (Avatar, name, Space), with SyncStatus over it only while
  changes wait to send or weren't saved. Your row opens Settings, where
  Sign out is, and ends with a muted `settings` gear that says so (Joe, 15
  November).

## The app icon

Agreed with Joe on 11 October 2026 (option C on the
[Stage 2 design canvas](https://claude.ai/artifact/N5ZmkZnYg51kcHySQ8c6F6)):
**a graph** — a node in each Type colour, on a hexagon, linked to a white
centre and to each other, on the dark `--background`.

- The same icon in light and dark: the dark theme's colours, as hex, since
  icons can't read the theme. Drawn again in the Deep look's colours on
  9 December ([ADR-0070](../20-architecture/adr/0070-visual-direction-deep.md)).
- `public/icon.svg` is full bleed (the Apple touch icon and Android's
  maskable icon, cropped by the system; everything sits inside the central
  80%); `public/favicon.svg` has 112/512 rounded corners (the browser tab,
  the installed app's "any" icon, and the brand mark).
- The brand mark is `BrandMark`: the icon at 24px, beside "LifeOS" in the
  drawer and on the sign-in page.
- The PNGs (`icon-192`, `icon-512`, `icon-maskable-512`,
  `apple-touch-icon`) are drawn from the SVGs; change the SVGs and draw them
  again, never the PNGs alone.

## Sign-in page

- The brand above one Card, centred on `--background`, 360px wide.
- One button, "Continue with Google": `outline`, full width, with Google's
  own multicoloured "G" — the one colour that isn't a token, because
  Google's branding rules require it.
- No email or password fields ([ACC-001](../10-requirements/cross-cutting/spaces-and-sharing.md#acc-001--sign-up-and-sign-in-with-google)).

## Privacy page

The one page with paragraphs: a legal page that exists only because Google
asks for one. It lives at `/privacy`, reachable without signing in, and
nothing in the app links to it. 720px wide, `text-h1` title and `text-h2`
sections.

## Colour by Type

*([ADR-0043](../20-architecture/adr/0043-colour-by-type.md), Provisionally
agreed.)* The rule: **colour says what Type an Item is, and nothing else**,
used the same way on every screen.

| Where | Neutral page (Home, Week, Search, Settings) | Page about one family of Types (Plan, Notes, Recipes, Gym…) |
|---|---|---|
| Drawer icon | Each page's own colour | Each page's own colour |
| An Item anywhere | Its TypeTile, or its checkbox, in its Type's colour | Same |
| Main action, checked, selected tab, progress, focus ring | Ink | The page's Type colour (`TypeScope`) |
| Current drawer item | `--sidebar-accent` | `--sidebar-accent` |
| Page background, cards, body text, meta | Never coloured | Never coloured |
| Overdue, delete, error · saved, done | Red · green, with a word or icon | Same |
| Needs seeing to: out of stock | Amber (`--warning`), with a word | Same |

- An Item keeps its own colour on another page: the Goal a workout counts
  towards stays purple on the Gym page; a Task's checkbox is blue on Home.
- **No line above the page title** naming the Module: the title and the
  colour say where you are.
- **Text in a Type colour** uses its text value (`--tc-text`), which reaches
  4.5:1 on the page; text on a filled Type colour uses its foreground.
- **A state is never colour alone:** Overdue is red and says "Due…"; a
  Recipe's green is never read as "done".
- **The one exception: a garment's colour Swatch** shows the garment's own
  colour, data rather than meaning, always with its colour's name, and
  colours nothing else ([ADR-0067](../20-architecture/adr/0067-garment-colours.md);
  its component is specified in Stage 6's design step).
- **And the weather** on the Wardrobe's Week and Home: its sky drawn
  filled and in colour, as a weather forecast has it (a yellow sun, a pale
  cloud, blue rain, pale blue snow, a yellow bolt), and a 20%-or-more
  chance of rain in rain's blue, so a day's weather reads at a glance
  (Joe, 20 November and 11 December; [tokens](tokens.md#colour-weather)). It
  always says its sky in words to a screen reader.

## Opening an Item

| Type | On a computer | On a phone |
|---|---|---|
| Thought | A Dialog over the page | A Dialog over the page |
| Task | A Dialog over the page | A Dialog over the page |
| Event | A Dialog over the page | A Dialog over the page |
| Reminder | A Dialog over the page | A Dialog over the page |
| Note | A Dialog over the page | Its own page, with a back link to where you were |

- **Every Item has a link of its own**, `/item/<id>`: its own page where its
  Type opens as one, otherwise its home page (Notes for a Note or a Thought;
  Plan for a Task, an Event or a Reminder; Home for the rest) with it open in a Dialog. A Dialog is `?item=<id>` on the page
  beneath, so Back closes it; a link to an Item that can't be seen says
  "This can't be found" (ITM-001).
- A Dialog keeps the page beneath where it was; closing it returns there,
  and Back from an Item's own page returns to the same place on the list.
- **A page's BackLink is the browser's Back** (Joe, 14 November): it names
  the page Back returns to and goes there — a workout opened from Today
  says "Today". Only a page reached from outside LifeOS (a link, a
  notification, the widget) names and opens its own parent.
- An Item's own page keeps the top bar (menu, Capture), with a back
  link above the title.
- On a phone, a Task's and an Event's Dialog are one height, 440px
  ([tokens](tokens.md#sizes)): a Task shows down to its Alerts, an Event
  to its Place and Repeat, and the rest scrolls inside the Dialog.
- Changes are kept as they are made; there is no Save in an Item's Dialog.
- **Shared and seen** (HSH-005 7, ADR-0016): under the title, as an Event
  from Google has its line, a muted 13px line with a muted icon. My
  Personal Item linked to a shared one: `users` "Visible to Joe&Candia". Someone
  else's Personal Item I see only through a link: `lock` "Sam's", and its
  fields are lines, not fields, with no Delete, as an incoming Event's.
- The Dialog's header holds the Type's tile and name, the Item's mark
  (star, pin), its "…" menu (Convert to, Delete) and Close, with no "…"
  when it would be empty; it opens with the Dialog itself focused, not its
  first control.
- **Convert to** lists only the Types this Type converts into that the app
  has yet; a toast says what it became ("Converted into a Task", "Converted
  into an Event"), with Undo. A Thought's row offers Task and Note as its
  own buttons; Event is in its "…" menu, and so is List, a Thought's only:
  "Converted into a List", with Undo. Nothing converts into a Shopping
  list (ADR-0069).
- **Delete** closes the Item and says so in a toast with Undo ("Deleted
  "Renew insurance""); the Item waits in Recently deleted.

## Capture

[NEW-001–006](../10-requirements/cross-cutting/capture.md#the-capture-popup) and
[CAP-001–003](../10-requirements/cross-cutting/capture.md#requirements);
NewDialog, SmartLine, SavesAs, QuickChip, ChipRow and AddAlertMenu in
[components](components.md). Agreed with Joe on 9 November on the
[Stage 7b design canvas](https://claude.ai/artifact/EqX4D326Apjs5aGVF2W4Gs)
(private to Joe), option 5, refined.

- Opens over the page from Capture at the top right (the CaptureButton), Notes' New thought, or N on a computer (not while typing
  in a field or with a menu open; over an open Item it is fine), the line
  ready to type, "Remind me to…" in it; Enter saves. Saving or closing
  changes nothing on the page but the new Item.
- One line and no switch: SavesAs at the top right says what Save makes,
  in a word and its tile: "Reminder" and its blue bell while the line has
  an Alert, else "Thought" and its yellow lightbulb. The button says only "Save", off while there is
  nothing to save.
- A time typed shows as a pill at once; its words leave the line for it
  when a word that isn't part of a time follows, or on Save. The title is
  saved without them, its first letter a capital.
- Under the line, a ChipRow: In 1 hour, the likeliest next time, More.
  No Labels: a Thought is given its own on Notes' Thoughts (Joe, 15
  November).
- A toast says what was made, with Undo: "Thought saved", "Reminder saved ·
  Tue 10 Nov, 20:00".

## Search

[SRC-001, SRC-002](../10-requirements/cross-cutting/search.md#requirements);
Command in [components](components.md). Neutral, as it mixes Types.

- Opens from Search in the drawer, beside the name (a glass circle,
  "Search /" in its Tooltip on a computer), or with / on a computer (not while
  typing in a field, nor over a Dialog or menu), ready to type: a Dialog near
  the top, on a phone too; a tap outside it closes it.
- Results come as I type, best match first, grouped by Type ("Tasks",
  "Notes", "Thoughts"), each group where its best result is. Each shows a
  small TypeTile, its title and one muted line, the words matched in bold.
- The line: the line of its body the search found; else its Labels, if they
  matched; else a Task's day and time, its due date (red once passed),
  "Completed Sun 4 Oct" or "Someday"; an Event's day and times and its place
  ("Sat 17 Oct 13:00–15:00 · The Ivy"); or when a Thought was captured.
- The arrow keys move the highlight; Enter or a tap opens the Item where its
  Type opens ([Opening an Item](#opening-an-item)), closing the Dialog.
- Nothing matching: "Nothing found". Offline, or with the server out of
  reach, the Items on the device are searched, and a muted line with
  `cloud-off` says "Offline · Results may be incomplete" (or "Can't reach
  LifeOS · …").

## Notes

[NTE-001–005](../10-requirements/views/notes.md#requirements); NoteCard,
NoteEditor and LabelPicker in [components](components.md).

- Under the title, a TabsRow: the Tabs Notes, Thoughts and Lists, then the
  tab's PageAction ("New note", "New thought", "New list") on a computer;
  12px under them, LabelChips: every Label I have, A–Z; choosing one or
  more narrows any tab to what has any of them, until they are unchosen.
- **Thoughts** (Stage 7b, NTE-005): an ItemList, the reading width,
  newest first: the yellow Checkbox, the title, "08:12 · Family"; on hover
  outline `sm` Reminder, Task and Note, each with its Type's icon in its
  colour; the "…" menu has Convert to (Reminder, Task, Event, Note, then
  the rest) and Delete. A swipe right makes a Task on a phone. "New
  thought" opens Capture. None: "No thoughts to sort".
- "Pinned", then "Others", each NoteCards in a masonry, as Keep has them:
  columns of cards fitting together with no gaps however tall each is, the
  most recently changed first (left to right, then down); without pinned
  Notes it has no heading.
- "New note" (beside the Tabs on a computer, the Fab on a phone) opens an
  empty Note — in a popup on a computer, on its own page on a phone — with
  its title ready to type; nothing is
  kept until something is typed, so closing it untouched leaves nothing
  behind.
- No Notes: an empty state, "No notes yet"; none with the Labels chosen,
  "No notes labelled Home" (or "with these labels").
- **Lists** ([NTE-006–008](../10-requirements/views/notes.md#nte-006--a-list);
  ADR-0069): "Pinned", then "Others", as Notes, each a NoteCard of its name,
  its first unticked lines (8 at most) with empty boxes, and its Labels; the
  most recently changed first, a line's change too. None: "No lists yet"
  (`list-checks`), with New list; none with the Labels chosen, "No lists
  labelled Home". **New list** is a Dialog: Name, then For (a Select of
  Personal and my Households, Personal to start; only with a Household);
  Cancel and Create, waiting for a name; made, the List's page opens.
- **A List's page:** yellow; a BackLink to Lists, its name (`text-h1`) with
  Pin and its "…" menu (Edit details…, Complete list — Not done once done —
  and Delete) at the title's end; a muted line of who it's for (with a
  Household) and "Done"; its Labels (Badges and a ghost "Add"); then, at the
  reading width, its lines before any subheading as an untitled
  PantryAisle Card (shown only with lines, or with no subheadings: "Add an
  item"), each subheading as a PantryAisle Card of its ShoppingLines
  (yellow, each with a "…" menu: Delete), each Card ending in an AddRow
  ("Add to Clothes"); then an AddRow "Add a subheading". A ticked line stays
  in its place. **Edit details…** is New list's Dialog, "List details",
  Save. **Ticking the last line** asks in an AlertDialog, "Complete
  Garden?", "Everything's ticked", Complete and Not yet; **Complete list**
  with lines unticked asks the same, "2 items aren't ticked", Complete and
  Cancel. Completed, it goes back to Lists, with a toast and Undo.

## Tasks

[TSK-001–011](../10-requirements/views/plan.md#requirements); TaskDetails,
DateField, TimeField and RepeatField in
[components](components.md). Tasks are listed on Plan ([Plan](#plan)), Home
and Week.
- "New task" opens a new Task in a popup with every field a Task has —
  title, notes, do-on date and time, due date, repeat, Alerts, and with a
  Household its Space last; no Labels or sub-tasks (PLA-007) — and Cancel
  and Save at
  its foot; nothing is kept until Save,
  and once anything is typed a click outside doesn't close it. Changing a
  Task needs no Save: each change is kept as it is made.
- A repeating Task shows only its next open occurrence, in every list.
- **Plan's Tasks**: Overdue, Today, Tomorrow, each remaining day of this week by
  its name, Later, No date, Someday; each a SectionLabel and its rows,
  hidden when empty. A Task sits under its do-on date, or its due date when
  it has none; one ticked today stays in Today, struck through.
- **Plan's Recurring**: Tasks, Events and Reminders, each a
  SectionLabel and rows of each repeating one's next occurrence, soonest
  first; the row's meta gives its repeat in full ("Every
  Monday") and its next date.
- A Task's row: its Checkbox (ticking it is done, with Undo), then title and
  meta: time, "Since Thu", the due date (red once passed), its repeat
  (`repeat` and "Weekly"), its Household; on hover Tomorrow and the star; the "…" menu holds
  Tomorrow, Someday, Convert to (Event, Reminder) and Delete. A starred Task shows its filled star.
- "New task" opens capture as a Task.
- Setting a time with no do-on date opens the do-on Calendar to ask for the
  day.
- **Alerts** sit under the dates: an AlertList, each line opening the
  Alert Dialog to change it. A Thought's popup has its Labels and no
  Alerts (ALR-001); its checkbox sits before its title.
- **Repeat** sits with Do on, Time and Due. It opens a Dialog, "Repeat": a
  RadioGroup of `cards` ("On a schedule", "After it's done"), then Every
  (a number and a Select of Days, Weeks, Months, Years); on a schedule, also
  On (a ToggleGroup of the days of the week, or a Select of "Day 12", "The
  second Monday", "The last Monday", "The last day") and Ends (Never, On a
  date, After a number of times). Footer: "Don't repeat" (outline, on the
  left, once it repeats), Cancel, Save.

## Settings

- One column of Cards, the reading width, on a computer as on a phone:
  first Notifications, then Alerts (Joe, 15 November: they sat side by
  side, at very different heights).
- **Every group is one Card of CardRows**, its title at the top, a
  hairline between rows; a row for a setting leads with its 16px muted
  icon; a time or a choice in a row is the small Select, a glass pill (the
  canvas; the review of 10 December).
- **Notifications** (REM-001): a titled Card. "This device" with an
  outline "Turn on", until this device has notifications; where it can't,
  a muted few words instead ("Add LifeOS to your Home Screen first", "Not
  available in this browser", "Blocked in this browser's settings"). Then
  a CardRow per device: `smartphone` (Android, iPhone) or `laptop`, its
  name ("Android · Chrome"), "This device" or
  "Can't be reached" muted, a Switch, and a "…" menu with Remove.
- **Alerts** (REM-007, REM-008): a titled Card of CardRows: Default time
  (`clock`, an `sm` TimeField), Dated tasks (`square-check`) and Events, 30
  min before (`calendar`) (Switches), Morning digest (`sunrise`, a Switch)
  and, while it is on, Digest time (`clock`).
- **Labels** is a Card on a computer — its title, "New label" (outline) on
  the right, then a CardRow per Label: its name, how many Items have it, and
  a "…" menu (Rename, Delete). On a phone, Settings links to a Labels page,
  where the Card has no title and "New label" is the page's main action.
- Renaming or making a Label is a small Dialog with one field and Save;
  deleting one asks first (AlertDialog), saying how many Items it comes off.
- **Households** ([HSH-001–004](../10-requirements/cross-cutting/spaces-and-sharing.md)):
  a titled Card with an outline "New household", then a CardRow per
  Household (`house`, its name, "Owner · 2 members" muted, leading to its
  page) and, first, for an invitation waiting for me, a CardRow with `mail`,
  the Household's name, "From Sam Carter" muted, and a ghost Decline and an
  outline Join; on a phone they are `icon-sm` Buttons, `x` and `check`, so
  the name has room.
  Invitations show here and nowhere else, never on Home.
- **A Household's page** has a BackLink to Settings: a Members Card (an
  outline `sm` "Invite" with `mail` for the owner; a CardRow per member
  with an Avatar and "Owner" or "Member", the owner's "…" menu on the
  others; a pending invitation with `mail`, "Invited Thu" and a ghost
  Withdraw), then a Card with Rename and, for the owner, Delete (red). A
  member's page has Leave instead. Invite is a small Dialog: "Google
  email" and Invite.
- **Food** (RCP-018, MPL-005): a titled Card: with a Household, "New meals
  are for" (`utensils`) with an `sm` Select of Personal and my Households,
  then CardRows leading to
  "Recipe lists" (`list`) and "Archived recipes" (with its count).
- **Recipe lists** (RCP-018 1), in Recipes' green, has a back link to
  Settings and a Card per list (Categories, Cuisines, Tags, Protein,
  Carbs), as Wardrobe's lists: its title, a ghost `sm` "+ Category" at its
  heading, then a CardRow per name with "3 recipes" and a "…" menu
  (Rename, Delete). Naming one already there says "Already on the
  list"; a rename onto another name asks first (AlertDialog, "Merge
  "Korean" into "Japanese"?", how many Recipes move). Deleting one in use
  says so and how many use it, with only OK.
- A Card of CardRows leads on: **Appearance** (`sun-moon`), a ToggleGroup
  of System, Light and Dark, kept on this device and drawn before the first
  paint (Joe, 15 November); Recently deleted (with its count); then Sign
  out, which acts at once and so has no chevron.
- **Google Calendar** ([GCL-001–006](../10-requirements/cross-cutting/integrations.md#google-calendar)):
  a titled Card with a "…" menu (Sync now; Disconnect, in red). Not
  connected: a CardRow "Not connected" (`link`) with an outline "Connect".
  Connected: a CardRow with `mail`, the Google account and, muted, "Synced
  2 min ago" ("Not syncing" when broken); then a CardRow per calendar
  (`calendar`), its name, "Can't edit" muted where I can't, and an `sm`
  Select of Off, Incoming and (where I can edit it) Two-way; then, once one
  is two-way, "Default calendar" (`calendar-plus`), an `sm` Select of None
  and the two-way calendars. The first calendar made
  two-way is the default until I choose; one that stops being two-way stops
  being it. Coming back from Google, a
  toast says how it went ("Google Calendar connected"). When my calendars
  can't be read, the Card says "Couldn't load" with an outline "Try
  again", never "Connect"; meanwhile Events from Google stay Google's. The Alerts
  Card gains "Events, 30 min before" (a Switch).
- **Google Calendar isn't syncing** (GCL-006): on Home, above the sections,
  an Alert with `calendar-x-2`, "Google Calendar isn't syncing", since
  when, and an outline "Reconnect".
- **Recently deleted** has a back link to Settings above its title, and an
  ItemList, one Card, of an ItemRow per deleted Item, newest first: its TypeTile, title, Type and
  "Deleted 10 min ago", and an outline Restore, which says so in a toast
  with Undo.

## Lists of Items

- Under a heading, ItemRows share one Card, an ItemList, a hairline
  between each (ADR-0070: Plan's groups, Thoughts); elsewhere they
  stand 6px apart, each a card-filled row.
- Order inside a row: tile or checkbox → title and meta → hover actions.
- Meta parts are separated by "·"; times and counts in tabular figures.
- A Task's row starts with its checkbox (blue), never a tile; ticking it
  does it. A Thought's starts with its checkbox (yellow); ticking it ticks
  it off. Other Items start with their TypeTile.
- A Reminder's row says that day's Alert times, each with a muted `bell`
  (`alarm-clock` for an Alarm), then its repeat with `repeat`; an Event's
  or a Meal's says its time and one detail as its Week card does
  ("09:30–09:45 · Zoom", "Dinner"), else its Type.
- A done Item: title greyed and struck through. What has gone by and has
  no Done (an Event ended, a Reminder after its Alerts): greyed. The same
  on Week and Plan, and never by opacity (Joe, 15 November). On Home, all
  but a Task are ticked instead: a green tick on the lead, the lead faded,
  the title quieter (Joe, 11 December); the Android widget will be too,
  once redesigned as Home (proposed 12 December, WID-002).
- A starred Task shows a filled star before its "…", which is always the
  last thing in a row.
- A title is one line, cut with an ellipsis; on a Week card, three lines.
- Row actions (Task, Note, Tomorrow, then the "…" menu) appear on hover and
  focus; on a phone only the "…" menu shows, always, holding the same
  actions. Tapping a row anywhere else opens its Item.
- Overdue's heading and count are red; a due date that has passed is red in
  the row's meta.

## Week

[PLN-001–007](../10-requirements/views/week.md#requirements); PlanCard,
DayColumn, PlanWeek, PlanDay, PlanToolbar, WeekStrip and AddToDay in
[components](components.md). Agreed with Joe on 14 October on the
[Stage 3 design canvas](https://claude.ai/artifact/S7eLUszjswnPN77EkbTcxK)
(private to Joe), after a first pass he found too busy.

- Week is neutral: no TypeScope; its primary button is ink.
- Under the PageHeader, the PlanToolbar ("12 – 18 October" on the left,
  opening a Calendar to go to any date; previous, Today, next, Day / Week
  and "Add" on the right), then the
  FilterChips of the Types there are, which act as the key and the filter.
- **A week** (a computer's default): a PlanWeek, Monday first. Today's
  number sits in a round ink pill and its column is a well, faintly
  filled and ringed by a hairline; the other days are unfilled (the Deep
  canvas, ADR-0070). Each
  day is in Home's order (Joe, 15 November): all-day and untimed Items
  first, then the morning, the afternoon and the evening, a Meal first in
  its part (dinner in the evening), the rest by time, each a
  PlanCard in its Type's colour saying its own time ("All day", "18:00").
  An all-day Item over several days is a card on each of them; done Items
  are greyed and struck through, past ones greyed; a Task past its due
  date says so in red, as on Home.
- **A Reminder** (Stage 7b, [RMD-003](../10-requirements/cross-cutting/today-reminders-plan.md#rmd-003--a-reminder-on-today-and-week))
  is a card on each day it has an Alert, saying that day's times ("09:00,
  12:00"), an Alarm's with a 12px `alarm-clock` before it; once they have
  all gone off, it is greyed.
- **A day** (chosen on a computer; always on a phone): the WeekStrip, then a
  PlanDay, up to the reading width. Times are inside the cards; nothing sits to
  their left.
- **Adding:** each day's "+" on hover (AddToDay), "Add" in the toolbar (for
  today, or the day shown), the Fab on a phone; each opens a new Item of the
  chosen Type, dated that day, in its popup with Cancel and Save.
- **Moving:** on a computer a card is dragged to another day: it lifts, and
  the day under it is shaded ([Dragging](#dragging)); letting go moves it,
  with Undo in a toast. An Event from an
  incoming-only calendar doesn't lift.
- A card opens its Item as it opens anywhere else; Tasks are ticked in their
  popup, not on the card.
- A phone has no Week / Day switch and no dragging: the WeekStrip chooses
  the day, and the Fab adds to it.

## Home

[TDY-001–008](../10-requirements/views/home.md#requirements); Today
agreed with Joe on 9 November on the [Stage 7b design
canvas](https://claude.ai/artifact/EqX4D326Apjs5aGVF2W4Gs) (private to
Joe), `/design-stage-7b`; redesigned as Home, Joe's option 2 with option
1's Add menu, on 11 December on the [Home
canvas](https://claude.ai/artifact/NBDKvbRj5i5n3cNxXZispK) (private to
Joe).

- Home is neutral: no TypeScope; its drawer icon is `house`. Its
  PageHeader's title is the day ("Today", "Tomorrow", "Yesterday", else
  the weekday), the full date over it as its eyebrow, a ChooseDay opening
  a Calendar; beside the title the day's DayWeather, `lg`, bare. On a
  computer, at the top right, its DayNav, then "Add" (a PageAction
  opening AddToDay, "Add to Today" or "Add to Sat 12 Dec"), then Capture;
  on a phone the DayNav ends the eyebrow's line and the Fab opens the
  same AddToDay. Another day is `?day=2026-12-12`.
- Under it, the broken-Integration and notifications Alerts, then the
  day's HomeSections in HomeColumns: Schedule and Tasks on the left;
  Outfit, Meals and Workout on the right; on a phone, and when only one
  column has anything, one column at the reading width. Each is hidden
  when empty, and opens with the page's rise. No Label pills, no
  Thoughts.
- Each section's heading has its Type's icon in its colour: Schedule
  `calendar` blue, Tasks `square-check-big` blue, Outfit `shirt` orange,
  Meals `utensils` green, Workout `dumbbell` coral. Every row is an ItemRow
  in a `flush` ItemList: a 40px lead (a `md` TypeTile, a checkbox, or a
  photo at `--radius-row`), the title and one detail line.
- **Done** is the row's `tick`: a green tick on the lead's corner, the
  lead faded, the title muted; an Event ended or a Reminder whose Alerts
  have all gone off counts as done. A Task keeps its strike-through.
- **Schedule:** the day's Events and Reminders (and any later Type) in
  time order, each its time and place or its Alert times; "1 of 3 done" on
  the right. On today, the next is the `next` row: tinted, "In 50 min",
  "Now" while an Event is on.
- **Tasks:** TaskRows, overdue first; "3 left" on the right.
- **Outfit:** a row per garment: its GarmentPhoto, its category, a `xs`
  Swatch with its colour's name, then its brand; any opens the day's
  clothes (WRD-026 2). On the right the outfit's name, "3 garments" or
  "2 outfits".
- **Meals:** a row per Meal: its RecipePhoto, its name, its slot and time
  ("Dinner · 35 min"); then the day's Shopping lists with their tile; "1
  of 3 eaten" on the right.
- **Workout:** a row per workout, a coral `md` tile, its name and "5
  exercises · 15 sets"; it opens the workout.
- Nothing on the day: an EmptyState with `house`, "Nothing today" (or
  "Nothing this day"), on a computer an outline "Add to Today" opening
  AddToDay.

## Plan

[PLA-001–006](../10-requirements/views/plan.md#pla-001--plan-tasks-events-reminders-recurring);
on the Stage 7b design canvas.

- Plan is blue (TypeScope), as its three Types are. Under the PageHeader, a
  TabsRow: the Tabs Tasks, Events, Reminders and Recurring, then the
  PageAction for the tab ("New task", "New event", "New reminder"); on
  Recurring, "New" opens an AddToDay of the three for today. A phone has
  the same as its Fab.
- Each tab is a column of groups (SectionLabels with counts: Overdue,
  Today, Tomorrow, a weekday, Later, No date, Someday on Tasks; Tasks,
  Events and Reminders on Recurring), the reading width. No Label pills.
- In Later, a row's meta starts with its date ("Fri 20 Nov"); on Recurring,
  with its repeat in full and "Next Wed 11 Nov".

## Recipes

[RCP-001–018](../10-requirements/modules/recipes.md#requirements); the food
components in [components](components.md), from RecipePhoto to
StepEditor. Agreed with Joe on 18 October on the
[Stage 4 design canvas](https://claude.ai/artifact/6GfJTp2G1BF6n573dqHxpy)
(private to Joe), after three passes.

- Recipes is green (TypeScope); so are its Dialogs and its FilterDialog.
  Tabs: **Recipes**, **Week**, **Pantry** and **Shop**
  (`?tab=week|pantry|shop`; ADR-0069), the last three as in [Meal
  plan](#meal-plan) and [Shopping](#shopping); Ideas are in the library
  (Joe, 10 December). On Recipes the PageAction is "New", a DropdownMenu of New recipe, New idea and Import
  (`sparkles`; Joe, 23 October), and on a phone the Fab opens the same menu;
  Week has none, Pantry "New entry" and Shop "New shop". **New recipe** is
  the Edit heading Dialog titled "New recipe", with Cancel and Save; Save
  makes a Draft and opens its Variation to fill, and Done there shows the
  new Recipe. A name a Recipe I can see has is refused under the field, and
  so is a Draft without both a category and a cuisine, under them. The
  library's filters, sort, group and card size are kept on the device.
- **The library:** Ideas, Drafts and Complete Recipes as RecipeCards, an
  Idea's marked "Idea" and showing its link's site where a Recipe has its
  cuisine. On a computer a 248px FilterPanel on the left (State — pills
  for Idea, Draft and Complete, any of them, as every filter's; Joe, 10
  December — and Category open; Cuisine, Tags, Protein, Carbs, Created by — in a Household
  only — and Favourites collapsed), and over the RecipeGrid a toolbar:
  search, Sort (a SortMenu) and Group (an `sm` Select), S / M / L (a ToggleGroup) and a
  ghost "Select" with `list-checks`. On a phone: search and an outline
  "Filters" button (with a Badge counting what's chosen on its corner, so
  the row never moves) on one line, Sort
  and Group sharing the next; no S / M / L, cards three across; Filters open
  in a FilterDialog.
- **Choosing several:** Select (a long press on a card on a phone)
  puts a SelectionBar in the toolbar's place: Archive and Delete, Archive
  taking only the Recipes chosen, and missing while only Ideas are, as an
  Idea is deleted, never archived (Joe, 20 October, 10 December). On a phone the actions
  are outline buttons sharing a bar fixed to the foot of the screen, and
  the Fab is put away. Each card shows its Checkbox; Undo follows
  in a toast.
- **An Idea opens in a Dialog** over the library, "Idea" (its link,
  `?idea=`, too; never a page): its photo ("Add a photo", as Edit
  heading's), Name, Links and Note, kept on Done or on closing, the Dialog
  itself focused as it opens, so a phone's keyboard stays down (Joe, 24
  October); then Delete (`ghost-destructive`), "Make it a draft" (outline,
  `chef-hat`) and, with a link, Import (outline, `sparkles`) side by side at
  their own width, and Done at the right (on a phone, full width under
  them). **Make it a draft** is the Edit heading Dialog titled so, asking
  the category and cuisine; it then opens the Variation to fill. **New
  idea** is a Dialog laid out as New recipe: "Add a photo", Name, Links
  (any number, "Add a link"), Note; then Cancel and Save. The Dialog itself
  takes the focus as it opens, not the Name (Joe, 10 December). A photo is made WebP of
  about 250 KB on the device as it is chosen, kept on Save or Done, and
  sent once its Recipe has reached the server; with no signal it is
  refused, saying so.
- **Import** is a Dialog: Link, then Cancel and a primary Import side by side at the bottom right (Joe, 24 October), then its progress as
  three lines (Reading the page, Writing it up, Matching the Pantry; done
  with a filled check, the current one with a spinner, the next muted). A
  link saved before says which Recipe or Idea has it first, with Open and
  Import anyway. A page of several recipes lists them as RadioCards (its
  name, then how many ingredients and steps), to choose one with "Check
  it". A page that isn't a recipe, or a video that says too
  little, ends in the Dialog on a line saying so and Close. The AI
  unavailable (off, out of allowance, unreachable), Import is disabled in
  the menu, saying why under it (12px, muted). It ends on **Check the
  import** (its PageHeader title), a page laid out as Editing a Variation:
  a Card of the Edit heading Dialog's fields (the photo, from the page's
  picture made small on the device, beside Name, Category, Cuisine,
  Protein and Carbs), the VariationFieldsCard's Serves, Prep and Cook,
  then Ingredients (IngredientLineEditors, with the page's groups as
  SubheadingEditors, and "Add an ingredient") beside Method (StepEditors,
  and "Add a step"), spaced as editing a Variation's, then Notes (a
  Textarea and "From" the link, muted). A name on none of my lists
  carries an `outline` "New" Badge (" · New" in a Protein or Carbs Badge).
  A line whose entry isn't in the Pantry has the `package-plus` mark, as
  a typed line has when editing: it opens Add to the Pantry, the AI's
  aisle to start, and the entry is added when the import is kept; a line
  left so is kept as typed (Joe, 24 October). Renaming a line matches it
  to the Pantry entry of that name. In the method, Enter starts the next
  step and Backspace in an empty one removes it, as when editing. Cancel
  (outline) and Keep (primary) at the top right on a computer, at the
  foot on the right on a phone, as wide as their words. Keep saves it all and opens the
  Recipe, or says it couldn't, keeping the page; Cancel, or leaving, asks
  first in an AlertDialog ("Leave without keeping it?", Leave, Cancel) and
  keeps nothing. An Idea's "…" menu has **Import from its link**, the same
  Dialog titled so with its link filled in; kept, the Idea keeps its
  name, photo and notes.
- **A Recipe's page:** a BackLink to Recipes, then its hero
  (RecipeHeadingLayout; the Deep canvas, Joe, 9 December): the RecipePhoto
  (300 × 205 from 1024px wide, two thirds the height it was: Joe, 11
  December; 288px wide on a narrower computer, the
  whole width and 220px high on a phone) beside the RecipeFacts, the name
  as the page's title, RecipeFigures (Prep, Cook and Serves, each only
  when known), "Add a category and cuisine" (a `link` Button, `sm`,
  opening Edit heading) when either is missing, a muted line of "Cooked 6
  times · last Sat" and the source (`link`, its host), "Variation" with a
  ghost Select of its Variations (a member's saying whose, "Air fryer
  (Sam's)") and its state as an `outline` Badge; then Start cooking
  (primary, `utensils`), Edit (outline), the heart (an `lg` Toggle) and a
  "…" menu. A member's Recipe has "Add my variation" (outline, `copy`) for
  Edit and "By Sam" first among its facts. The "…" menu as drawn: Edit
  heading, New variation, Duplicate this variation, Compare variations (two or more), Log
  a cook, View log, Make it the default, then Archive, Delete variation (not the
  last) and Delete recipe; a member's Recipe: New variation, Log a cook, View log and Compare variations. New variation,
  Duplicate and Add my variation ask the name in a small Dialog (New's field
  focused and empty), then open it to edit; New's is empty, a Draft. Under it the Cards
  side by side on a computer — Ingredients (IngredientList), Method
  (MethodSteps) and Notes, when it has any (two columns when it hasn't) —
  stacked on a phone. The log isn't on the page (Joe, 11 December: it
  cluttered it). An ingredient reads name first, its amount at the end.
  **View log** opens a Dialog, "Log", of the whole log. In it
  an edit says "Edited" (with the Variation's name when there are several)
  only when its ingredients or method changed, and, under it, its note; my own entries carry a "…": "Say what changed"
  (or "Change the note") on an edit, a small Dialog "What changed?" with a
  Textarea, Cancel and Save; "Change how it went" on a cook. The Dialog
  shows twenty entries a page, with PageNumbers at its foot, and an `sm`
  Select of Everything, Cooks or one Variation; a
  cook's "What I cooked" opens its snapshot in a Dialog.
- **Compare variations:** a BackLink to the Recipe, two `sm` Selects with
  `git-compare-arrows` between, then a Card per Variation; lines that
  differ are filled `--selected` with an `outline` "Differs" Badge.
- **Editing a Variation:** a BackLink to the Recipe and "Edit variation";
  a Card of fields (VariationFieldsCard: Variation, State, Serves, Prep,
  Cook, each a Label over a default-height field) — in a row ending in a
  primary Done on a computer; on a phone the name, then State and Serves,
  then Prep and Cook, two across, and Done at the foot of the page, where
  the editing ends (Joe, 20 October); then
  Ingredients (IngredientLineEditors and SubheadingEditors; ghost "Add an
  ingredient", "Add a subheading"; a ghost `sm` "Fill from method" with
  `sparkles` at the right of its heading, disabled with no method)
  beside Method (StepEditors, "Add a step"; on a Draft, a ghost `sm`
  "Import from a link" with `sparkles` at the right of its heading, Joe,
  23 October); then "Notes and sources", a
  Textarea and the links, each an Input with a ghost X, and "Add a link".
  Everything is kept as it is left, and also when the page goes some other
  way (swiped back, the app closed); there is nothing to save, so the
  button says Done. Lines reorder by their handle (on a phone too), or
  Alt+↑ / Alt+↓; steps don't reorder (Joe, 23 October). **Fill from method**
  works in place, the card's lines replaced by Skeletons while it runs;
  over existing lines it asks first, an AlertDialog "Replace the
  ingredients?" (Cancel, Replace). **Import from a link** opens a small
  Dialog, "Import from a link": Link, then Cancel and Import, the same
  progress lines, and, over an existing method or lines, "This replaces
  the ingredients and method" muted above the buttons; closed while it
  works, it goes on, the Ingredients' and Method's Cards Skeletons until
  it is kept (a page of several then opens the Dialog at its choice).
  Either ends in a toast with Undo. Add "…" to the Pantry
  opens a small Dialog, "Add to the Pantry", the Dialog itself focused so a
  phone's keyboard stays down (Joe, 24 October): Name, then Aisle (a Select,
  Cupboard to start, or the AI's for a line it read) beside Default unit
  (a Select, the line's unit to start, else the AI's), Cancel and Add
  (PAN-004 1); a line kept as typed opens it from its mark. A Pantry entry
  chosen or added for a line with no unit gives it the entry's default
  unit. **Edit heading** is a Dialog: the photo
  (112px wide; Change photo, or "Add a photo" with `plus` when there is
  none, a DropdownMenu of "From a file or the camera" (`image`) and "From a
  link" (`link`, which opens an Input with an outline Use under the photo);
  then a ghost Remove), Name, Category and Cuisine (each a LabelPicker of
  my list, opened from an outline Button showing the value), then Tags,
  Protein and Carbs as Badges, each with its X (`onRemove`), and an "Add" LabelPicker; a
  new name is added to my list. It keeps as it goes: Done, X, Escape or
  leaving keep what changed. A Draft's or Complete's category and cuisine
  can't be emptied, nor the name taken by another: Done says what is wrong
  under them, and closing leaves that one as it was.
- **Cooking:** a BackLink to the Recipe, "Cooking · Air fryer" (14px, the
  Type's text colour) over the name, the ServingsStepper and a primary
  Finish; then Ingredients beside Method (`cooking`), the method's numbers
  marked "Not scaled" (an `outline` Badge) once the servings change. On a
  phone it is one long page: the stepper in the Ingredients card's
  heading, then the method. The screen stays awake. **Finish** opens a
  Dialog, "How did it go?": a StarRating to set, a Textarea, then "Don't
  log" (ghost) and Save. **Log a cook** is the same Dialog with "Cooked
  on" (a DateField) first, and Cancel for "Don't log".

## Meal plan

[MPL-001–006, PAN-001–004](../10-requirements/modules/meals.md#requirements);
MealCard, MealSlot, AddMealButton, MealWeek, MealDay and PantryRow in
[components](components.md). Agreed with the Recipes screens.

- Recipes' **Week** and **Pantry** tabs (`?tab=week`, `?tab=pantry`; a
  page of their own, the Meal plan, until 20 November): green; the
  PageAction none on the week, "New entry" on the Pantry. The week's
  toolbar has a ghost `sm` "Select" (`list-checks`) after Show, as the
  library's (Stage 4b): it puts a SelectionBar in the toolbar's place with
  "Add to shop" (`shopping-cart`), MealCards take their Checkbox (not
  eaten Meals, leftovers, or Meals on another open shop), and the chosen
  Meals make a new food shop, "Food shop", dated the first one's day,
  which opens
  ([SHP-002](../10-requirements/modules/meals.md#shp-002--a-food-shop-from-the-meal-plan)).
  A long press still drags on a phone.
- **The week:** the PlanToolbar (no Day / Week; `?day=` names the week), an
  `sm` Select of whose Meals show ("All my meals", Personal, each
  Household; only with a Household, kept on the device; 160px, on a phone
  too) and Select; on a phone those two take a row of their own under the
  dates, so the dates show whole, and a week across two months is short
  ("28 Sept – 4 Oct"; Joe, 26 October). Then the MealWeek on a computer,
  the week's seven MealDays down a phone, today's scrolled into view: each
  day its "+" and its Meals as one-line cards saying their slot, no slots
  named (Joe, 25 and 26 October); this week's days before today in one
  MealEarlier line, closed until opened (Joe, 22 November). A Meal's name is its Recipe's, a typed
  Meal's what was typed; leftovers take the name of the Meal they are of.
- **Moving:** on a computer a MealCard is dragged to any slot, as on Week;
  on a phone it is pressed and held until it lifts, then dragged to another
  day, the day under the finger lit, and let go there, keeping its slot
  (Move to… changes the slot). It lifts without turning (Joe, 26 October). A slot can hold several Meals.
  Moved, a toast says where ("Moved "Katsu curry" to Sat lunch") with Undo;
  when its leftovers were at or before there, they go, and the toast ends
  "and removed its leftovers".
- **Adding:** a slot's "+" opens a Popover (320px) on a computer; on a
  phone, a day's "+" opens the Dialog Week's "+" → Meal opens, Dinner to
  start (Joe, 25 October: a Popover over the page let taps through). In it, an `sm` search,
  then "Recently viewed": the
  three Recipes I opened last ("Planned lately", from my latest Meals,
  before I've opened any; Joe, 26 October); no category chips (Joe, 22
  November). Searching shows every match instead (Drafts and Completes, A–Z, scrolling
  past 240px). Each is a 40px line with the Recipe's
  small TypeTile, its name and cuisine (and "· Sam") muted; a footer of
  ghost "Type a meal" (`utensils`) and "Leftovers" (`rotate-ccw`). A Recipe
  with one Variation is planned at once; with more, the list becomes its
  Variations under a ghost back button and the Recipe's name, the default
  first. **Type a meal** becomes an `sm` Input ("Meal") and Add.
  **Leftovers** lists the Meals of the seven days before the slot, newest
  first ("Katsu curry · Thu dinner"), leftovers themselves left out. A new
  Meal serves what its Variation does, and goes where Settings → Food says
  (Personal to start); leftovers go where their Meal is.
- **A Meal** opens in its ItemDialog: "Meal · Thu dinner", its Checkbox
  (eaten) and name; for a Recipe's Meal, an ItemRow for its Recipe ("Open
  recipe · Standard") and, when the Recipe has more than one Variation, a
  Variation Select; Servings (and, with a Household, on a Meal I made, For: Personal or a
  Household, moving its leftovers with it) side by side; for leftovers, an ItemRow for the Meal they are
  of; Leftovers, an ItemRow per slot they fill, each with a "…" Remove;
  then, not on leftovers, **Ingredients** (a SectionLabel; "Extra
  ingredients" on a Recipe's Meal): on a typed Meal first a Link Input with
  an outline `sm` "Get ingredients" (`sparkles`) beside it, the link
  opening from an `external-link` ghost icon button once kept; then
  IngredientLineEditors (no subheadings) and a ghost "Add an ingredient".
  Get ingredients shows a spinner in its button, asks first over existing
  lines ("Replace the ingredients?"), and ends in a toast with Undo; a
  page that isn't a recipe says so under the Link (MPL-006; Joe, 23
  October). On a phone Get ingredients wraps under the Link.
  Its "…" menu: Move to…, Add leftovers… (not on leftovers) and Remove
  (red). **Move to…** and **Add leftovers…** are small Dialogs: Day (a
  DateField) and Slot (a Select; for leftovers the next lunch or dinner to
  start),
  then Cancel and Move, or Add. **Remove** takes its leftovers with it, in
  a toast with Undo.
- **On Week** (PLN-008): a Meal's card says Meal, its name ("Leftovers:
  Katsu curry" for leftovers) and its slot where a time would be. Week's
  "+" → Meal opens a Dialog, "Add a meal · Thu 15 Oct": a ToggleGroup of
  Breakfast, Lunch and Dinner (Dinner to start), then the Popover's search
  and list in its place. "+" → Shopping list opens New shop dated that day
  ([Recipes' Shop](#shopping)).
- **The Pantry** ([PAN-001](../10-requirements/modules/meals.md#pan-001--the-pantry),
  [SHP-005](../10-requirements/modules/meals.md#shp-005--staples-and-essentials);
  Joe, 25 October): on one row whose staples and Essentials (a 160px `sm`
  Select of Personal and my Households, only with a Household), All ·
  Staples · Essentials (a ToggleGroup) and an outline `sm` "Pending"
  (`clock`, and a `secondary` Badge counting the names) at the end; on a
  phone Pending sits beside whose and the ToggleGroup, at its own width,
  takes the next row (Joe, 26 October). Then the search and a SortMenu (By
  aisle, Recently used, Most popular, A–Z; under Show, Aisle, Default unit
  and Number of recipes as CheckboxItems, the last on to start). By aisle: "Ingredients" (a
  SectionLabel) and a Card per aisle, in aisle order (its name muted,
  14px weight 600, then its PantryRows); the other sorts, one unnamed Card.
  Then household items apart, sorted the same. Each PantryRow carries
  KeepToggles for the Space chosen. Staples or Essentials show only those;
  one taken off there leaves, in a toast with Undo. Nothing matching: an
  EmptyState ("Nothing in the Pantry", "No staples yet", "No essentials
  yet" or "Nothing matches"). View, Space and sort are kept on the device.
- **Pending** is a page of its own (`?tab=pantry&view=pending`; PageHeader
  "Pending", back to the Pantry): "Kept as typed" (a SectionLabel) with an outline `sm` "Add
  all", then a Card of CardRows, each the name, how many Recipes, and an
  outline `sm` "Add" opening Add to the Pantry; none, an EmptyState
  ("Nothing pending").
  **New entry** is a Dialog: a ToggleGroup of
  Ingredient and Household item, Name, and Aisle (Cupboard to start) and
  Default unit side by side; then Cancel and Save. A household item's Aisle reads Household and can't be changed.
  A name the Pantry has is refused under the field ("Already in the
  Pantry").
- **An entry's "…" menu:** Edit, Recipes that use it, Merge into… and
  Delete (red) on one I added; Recipes that use it alone on anyone
  else's. **Edit** is the New entry Dialog titled "Edit entry". **Recipes that use it** is a Dialog titled with the entry's name:
  an ItemRow per Recipe (its TypeTile and name), opening it, or "No recipes
  use it". **Merge into…** is a Dialog, 'Merge "Green onions"': "Merge
  into" (a Select of the other entries I added of the same kind, A–Z, none
  chosen to start); then Cancel and Merge, which waits for a choice and
  ends in a toast, 'Merged "Green onions" into "Spring onions"'. **Delete** of an entry
  nothing uses says so in a toast with Undo; one a Recipe or the own lines
  of a Meal today or later use isn't deleted, and a toast names where it
  is used, Recipes first ("Used in Katsu curry and 2 more"), or says "Used
  in a deleted recipe" when only a deleted one does. A past Meal's line
  keeps the name, as typed.
## Shopping

[SHP-001–005](../10-requirements/modules/meals.md#shp-001--shopping-lists);
ShoppingLine, OfferRow, PantryAisle and ItemRow in
[components](components.md). Agreed on the
[Stage 4b design canvas](https://claude.ai/artifact/KZyE2VPa3jTsVZ4mjxanGk)
(24 October), with New shop's Date and For only, and the reading width.

- Recipes' **Shop** tab (`?tab=shop`; a page of its own, Shopping, with
  Food and Other tabs, until 20 November; ADR-0069): green, with Recipes and
  Meals; Online waits for a later stage. The PageAction is "New shop". At
  the reading width.
- "Shops" (a SectionLabel) and an ItemRow per open shop: a green
  `shopping-cart` TypeTile, its name, and a meta line of its date, how many
  Meals, its Space when not where my new Meals go, and "2 of 27" ticked;
  its "…" menu Complete list (asking first while lines are unticked) and
  Delete. A done shop leaves the tab, with no "Done shops" (Joe, 20
  November); Search finds it. None open: "No shops". Staples and Essentials
  are kept in the Pantry ([Meal plan](#meal-plan); Joe, 25 October).
  Shopping's Other lists are Notes' [Lists](#notes).
- **New shop** is a Dialog: Name, then Date and For side by side (For a
  Select of Personal and my Households, the Household of the
  first Household Meal chosen to start), then "Meals": the plan's Meals from
  today, under each day (12px bold muted), a 40px row each with a green
  Checkbox, the Meal's name and, muted at its end, its slot and "Personal"
  or "On Top-up" (disabled, faded: a Meal on another open shop). Cancel and
  Create.
- **A shop's page** (`/shopping/<id>`): green; a BackLink to Shop, its name (`text-h1`) with its
  "…" menu (Edit details…, Complete list — Not done once done — and
  Delete) at the title's end; a
  muted line of its date and Space; Tabs **All · Meals · Extra**, each with
  its count; then, on All (and on Extra, over Added), an Input "Add to the shop" with a
  leading `plus` and the Pantry's Suggestions ("Add "chick" as typed" after
  the line).
  - **All:** a PantryAisle Card per aisle in aisle order, Household then
    Other last, in two balanced columns on a wide screen; ShoppingLines,
    a ticked one staying where it is (Joe, 26 October).
  - **Meals:** a Card per Meal: a small green `utensils` TypeTile, its name
    (weight 600) and, muted, "Thu · Dinner · Serves 6" (and "Personal"),
    its "…" menu (Take off the shop), then its ShoppingLines, which have no
    menu. Last, an outline "Add a meal", opening New shop's list of Meals.
    A row that is one line I added, or one on the shop because it's
    needed, ends in a ghost `icon-sm` × (no asking); no Meals are named
    under a row (Joe, 25 October).
  - **Extra** (Joe, 25 October): on a computer two columns, "Add staples"
    over "Add essentials" on the left (PantryAisle Cards of OfferRows, the
    why muted: the Meals using it, "Out of stock", "Required", or the
    Spaces keeping it), and on the right the Input then "Added": what I
    added and what's needed, as ShoppingLines ("Out of stock", "Required"
    muted under the name; ×, until ticked). On a phone the Input and
    Added come first. An empty Card says so in one muted line ("None for
    these meals", "No essentials yet", "Nothing added").
- **Finishing:** ticking the last line shows a toast, "Everything's ticked",
  with Done. Complete list in the menu, with lines unticked, asks first in
  an AlertDialog: "Complete Big shop?", "4 lines aren't ticked", Complete
  and Cancel. Done or completed, the shop leaves Shop, with Undo, and the
  page goes back to Shop. A List's page is in [Notes](#notes).
- **Saved as an idea** (a share from another app; RCP-003): a page with no
  drawer, green, centred about a fifth of the way down: a large `check`
  TypeTile (`chef-hat` when saved before), "Saved as an idea" or "Already
  saved" (`text-h2`), and a Card of the Idea's thumbnail, its name and,
  muted, the link's site; "Already saved" adds an outline `sm` Open, which
  opens an Idea in its popup over the library, a Recipe its page. A share with no
  link says "No link to save", with an outline `sm` Recipes.

## Gym

Agreed with Joe on 1 November 2026, on the
[Stage 5 design canvas](https://claude.ai/artifact/NXxJeLcMza7iuHQjqDadmG)
(private to Joe), after four passes ([gym](../10-requirements/modules/gym.md)).

- **Three tabs** in coral: Workouts, Recovery, Progression. Lists inside a
  Card are PanelRows under a PanelHeading, with a PanelFooter leading on
  ("All workouts"); never a Card per row.
- **Workouts:** on a computer two columns — Today, then Recent workouts
  (five) on the left; Templates (six) on the right; on a phone stacked,
  five recent and three templates. Every workout carries its
  WorkoutStatePill. Nothing planned: one PanelRow, the most suitable
  template with its readiness. **All workouts** and **All templates** are
  pages of their own (All templates' New template in its header, beside
  Search, as it has no Tabs; Settings → Equipment's and Muscle groups' New
  likewise, their rows a Card with `wrench` on each piece of equipment): StatTiles over the list, the FilterPanel (with
  RangeFilters, and Dates as two DateFields, From over To) beside it on a wide screen
  and an outline `sm` Filters button opening it in a FilterDialog where it doesn't
  fit, Pagination under it. A finished workout's Edit puts a pencil on each
  set, Log set under them, and under its figures a "Finished" TimeField
  (144px; Joe, 22 November) and How it went, with Done in place of its
  "…".
- **A workout in progress is designed for a phone**; on a computer the
  Backlog sits beside the Session in a 360px column, as the Gym's Cards
  (SideColumns; the canvas, the review of 10 December): the title with "…"; the state pill and facts under it,
  joined by "·" as everywhere; the Session's ExerciseCards, expand button
  first, "2 of 3 sets" under the name; expanded, FormNotes and the
  CurrentLine, the SetTable with a pencil on each row, and Log set, the
  session's main action, as a `primary` LogSetButton; then the Backlog, a
  Card of PanelRows with Add and "…"; and last, at the page's foot under
  both, an `outline` End workout, the page's width on a phone (Joe, 15
  November; kept where the canvas has it in the header).
- **Popups:** a set is logged or edited in one Dialog — "Weight (kg)" and
  "Reps" side by side as `lg` ValueSteppers; RIR as a ToggleGroup 0 to 5;
  in its footer, at the left, an `outline` Quick (a quick set) and, when
  editing, Delete; Cancel and Log set (Save) at the right.
  Add exercise and Swap go by MuscleChoice, then primary and secondary
  PickRows; long lists use the Dialog's `list` size on a phone. End
  workout: StarRating and MotivationChoice.
- **The review:** StatTiles for the workout, then per exercise its Current
  and PR StatTiles, the SetTable with strength, and Update current with a
  `success` "Beat current" Badge where it applies; stimulus sets beside.
- **Templates** look like a workout: ExerciseCards with a drag handle and
  a sets stepper; coverage beside them.
- **Recovery:** overall readiness at `text-display`, the BodyMap and the
  LookAhead slider under it, and every muscle as a PanelRow with its
  ReadinessRing, last trained and average frequency ("Never trained" alone for one never trained), sorted with SortMenu.
  A muscle, on the map or in the list, opens a Dialog of its readiness,
  when it is fully recovered, its average frequency and its stimulus sets
  this week against its target. With no
  workout in progress, planned for or done today, Today offers the most
  suitable template as a
  PanelRow under "Nothing planned. Most suitable:"; it opens New workout.
- **Progression:** Muscles · Exercises and the period as ToggleGroups;
  ListDetail on a computer (a page per item on a phone, the period on that
  page; the period kept on the device, 3 months to start); ProgressChart
  with stimulus sets under it, LinePills for a muscle's exercises, StatTiles
  (stacked on a phone for a muscle) and a Table of best sets for an
  exercise, each row opening its workout; a `warning` Badge marks a Stalled
  Exercise and a muscle's stalled count ("2 stalled"). Both lists are the
  same: a SearchField, a FilterDialog and a SortMenu over PanelRows with
  a TypeTile — `dumbbell` for an exercise, `biceps-flexed` for a muscle
  group — and their meta (Joe, 3 November).
- **Readiness colours** run continuously from `--destructive` through
  `--readiness-mid` to `--success`, 50 % a third of the way along, always
  with the number.

## Wardrobe

[WRD-001–028](../10-requirements/modules/wardrobe.md#requirements); Swatch,
GarmentCard, ChoiceChips, OutfitCard, WardrobePane, Tray, DayWeather,
DayOutfit and the rest in [components](components.md). Agreed by Joe on 19
November, on the [Wardrobe design canvas](https://claude.ai/artifact/6b8SnjL1sUCVGXZ7qA312H).

- Orange (TypeScope). Tabs: **Wardrobe**, **Outfits** and **Week**; the
  PageAction "New garment" on Wardrobe, "New outfit" on Outfits, none on
  Week. Until the Week is built (plan step 9) the Tabs are Wardrobe and
  Outfits. On a phone the Fab rises above a Tray.
- **The Wardrobe tab** is laid out as the Recipes library: the FilterPanel
  on the left (Category open; Brand, Colour, Size, Fit and Tags collapsed;
  Favourites), then search, Sort, Group, S / M / L, an outline `sm` "Build
  outfit" (`shirt`) and Select, over a RecipeGrid of GarmentCards. On a
  phone, search and Filters on one row; Sort, Group and an icon-only Build
  outfit on the next.
- **Building an outfit:** on a computer "Build outfit", Group and S / M /
  L leave the toolbar, search and Sort sharing its one row, the cards go
  to S, and the Outfit builder's WardrobePane stands on the right: the
  outfit's GarmentLines with a RemoveButton each (no picture of them: Joe,
  20 November), Collections as compact ChoiceChips (My Outfits always on),
  an optional Name, "Clear after saving" as a Switch, and at its foot, at
  the end and as wide as their words, an outline "Exit", which stops
  building, and a primary "Save outfit" (Joe, 11 December). On a phone the
  toolbar stays as it was, Build outfit's `shirt` turning to an `x`; the
  builder is a Tray ("Save" at its end), opening to a TrayPanel with the
  same Exit and Save outfit. Saved, a
  toast "Outfit saved" with Open; the same garments as an outfit I have,
  "Already an outfit: Work" with Open, and nothing made.
- **Adding a garment** opens the CameraView on a phone (on a computer the
  GarmentSheet first, its Camera and Choose file in the photo's column),
  then the PhotoCrop, then the GarmentSheet, "New garment": the photo at
  96px with the title it will have (`text-day`) and a `link` "Retake";
  then SheetFields, wrapping ChoiceChips: Colour (my closest colours from
  the photo, the first chosen, or "New: Teal" chosen with its name in an
  Input and "Pick" beside it; "All colours" and "New colour" as AddChips),
  Category, Size (the sizes used with the category; "More sizes"), Brand
  (recent brands, "Search brands" opening an Input with Suggestions and
  "Add "…""), Fit and Tags, each optional with "+ Fit", "+ Tag". The footer
  says what's needed ("Add a size and brand") until Save turns on. On a
  computer the photo stands in a muted column on the left of a Dialog.
  "+ Fit" and "+ Tag" turn into a small Input with an outline `check`; an
  "Own name" `link` opens an optional field under Tags. Closing it with
  anything chosen asks first ("Discard this garment?", Discard in red,
  Keep editing). Saved, the garment's popup opens with "Add another"
  (`camera`). With no categories or sizes yet, New garment is a toast,
  "Add categories and sizes first", with Settings; the empty tab says so
  with an outline "Add categories and sizes" on a computer.
- **New colour** is a Dialog: the ColourLoupe over the photo, a 40px
  Swatch beside the name's Input, and, for a near twin, a muted row "Close
  to Navy" with an outline "Use Navy"; a name I have shows "You have
  Navy" the same way, and the primary waits. Without a photo the Swatch
  opens the device's colour picker instead of the loupe.
- **A garment** opens in an ItemDialog: its photo (208px beside the facts
  on a computer, full width on a phone), its facts as label and value
  rows (GarmentFacts), three figures over a hairline (Worn, Last worn,
  Added: GarmentStats), and "In outfits", a row of small OutfitPictures; the
  heart, Edit and "…" (Retire, Delete) in its header. Until outfits and
  days are built (plan steps 8–9) it has Added alone. Select's Add tag and
  Remove tag are a Dialog ("Add tags to 3 garments") of the tags as
  ChoiceChips ("+ Tag" on Add), then Cancel and "Add Gym" (or "Add 2
  tags").
- **The Outfits tab:** a Collection Select, search, Sort and Select over a
  RecipeGrid of OutfitCards, with the Planned Outfits WardrobePane on the
  right, there while choosing several too (Joe, 11 December; on a phone, a
  Tray, out of the way of the SelectionBar while choosing). Select's actions: Add to Planned outfits,
  Add to collection, and Delete in My Outfits or Remove from collection in
  my own; Select all after the count. Add to collection is a Dialog ("Add
  2 outfits to a collection") of my collections as ChoiceChips, then Cancel
  and Add. The pane: "Planned outfits", its count, a ghost Clear (with
  Undo), then a PlannedOutfitLine each, its name opening the outfit;
  empty, "Nothing to plan" muted. An outfit's popup: its collections as
  `secondary` Badges, its OutfitPicture (224px beside its GarmentLines on a
  computer), and an outline "Add to Planned outfits" (`calendar-plus`),
  disabled as "In Planned outfits" once it's there; Edit and "…" (Delete,
  or "Remove from Lisbon" in my own collection) in its header. New outfit
  and Edit outfit are a wide ItemDialog: search, the Category pills, my
  garments as small GarmentCards to add, then Collections and Name; its
  footer says how many garments, then Cancel and Save outfit.
- **The Week tab:** the PlanToolbar, seven DayColumns, `coloured` (each a
  faint well, today's tinted orange and its date an orange pill; ADR-0070)
  and `outfitTall` (as
  tall as an outfit of three garments, growing only for more), each with
  its DayWeather under the day's name (two lines; an empty line on a day
  gone), its DayClothes (`column`): DayOutfits (`column`, tinted as on a
  phone) and a DayGarmentRow (`column`) of single garments' tiles, as wide
  as an outfit's, and, under two or more, an outline `icon-sm` `shirt`
  "Create outfit" (named in its tooltip; the column is narrow); an outfit
  or garment dragged to another day or, an outfit, back onto the pane, by
  any part of it, its pictures too, as a card on Week is
  ([Dragging](#dragging); Joe, 22 November); the Planned Outfits pane on the
  right, its planned outfits alone (Joe, 20 November), each line dragged
  onto a day ([Dragging](#dragging)). On a phone the days
  are stacked as the Meal plan's (MealDay), the DayWeather and "+" at the
  end of each day's line, its DayClothes (`row`): DayOutfits as `row` and
  single garments in a DayGarmentRow, sharing a line while they fit,
  "Create outfit" a ghost `sm` at the garments' end; a day's outfit held
  and dragged to another day or onto the tray; an outfit or
  outfit is held in the opened tray (its planned outfits only, no Tabs)
  and dragged onto a day, the TrayPanel `away`, a DragGhost under the
  finger, the day marked as a Meal plan's and the page scrolling at its
  top and foot; or tapped, then a day's PlaceHere pressed (the PlacingBar
  saying "Choose a day", with Cancel). A
  day's "+" opens "Add to Wed 18 Nov", a Dialog of Outfits and Garments
  (Tabs), searched, chosen with a tap. A day's outfit opens its popup with
  that day's garments under the day's SectionLabel beside its picture, each
  with a RemoveButton (no other list of its garments, and no "Add to
  Planned outfits"), and "Move to another day" (a Calendar Dialog, "Move
  to"), "Return to Planned outfits" and "Remove from Wed 18 Nov" in its
  "…"; a single garment opens its popup with Move and Remove. Placing,
  moving and returning are quiet; removing from a day says so in a toast
  with Undo (Joe, 20 November). With
  no place set, an Alert above the week, "No weather yet", with an outline
  "Set location"; a forecast over an hour old and offline says "Forecast
  from 14:05" muted. A garment's popup's tiles are Worn ("3×"), Last worn
  ("Mon 16 Nov", or "Never") and Added; an outfit's says "Worn 3× · last
  Mon 16 Nov" (or "Not worn yet") after its Badges.
- **Home and Week** show the day's clothes as one OutfitPlanCard (Week)
  or Home's Outfit section, a garment to a row; either opens an
  ItemDialog, "Outfit · Wed 18 November": the DayWeather, each outfit's
  GarmentLines under its name, the single garments under "Also", and
  "Open in Wardrobe".
- **Settings → Wardrobe:** Settings has a titled Wardrobe Card of
  CardRows, "Lists and weather" (`list`) and "Retired garments" (with its
  count). Lists and weather, with a back link to Settings, in Wardrobe's
  orange, two columns on a computer: a Card per list (Categories, Sizes,
  Collections; Colours, Fits, Brands, Tags), its `text-h2` title, its
  count as an outline Badge and a ghost `sm` "+ Category" at its heading,
  then its ListEntryRows ("None yet" muted when empty; My Outfits first,
  fixed, with neither handle nor menu); then Weather (the place as a
  CardRow with `map-pin`, its region muted, and a ghost Change, or "No
  place yet" and Choose) and Retired garments. An entry's "…": Rename (Edit
  for a colour), Merge into… (not on a Collection) and Delete (red). New and
  Rename are a small Dialog with Name ("Already on the list" under it); a
  colour's also has Swatch, a 40px Swatch with its hex muted, opening the
  device's colour picker, the name suggested from it until one is typed.
  Merge into… is the Pantry's Dialog ('Merge "Gap Inc"', a Select, "1
  garment moves" muted). Delete of an entry nothing uses acts at once with
  Undo in a toast; one in use asks nothing but says so (AlertDialog, '"M" is
  in use', "2 garments use it. Merge it into another size.", OK only); a
  Collection with outfits asks first ("Its 4 outfits stay in My Outfits").
  Categories, Sizes and Collections reorder by their handles
  ([Dragging](#dragging)), or Alt+↑ and Alt+↓ on a focused handle.
  **Weather place** is a Dialog: Place, a search field, then each place
  found as a row (`map-pin`, its name, its region muted), chosen with a
  tap; "Searching…", "No place called "Atlantis"" or "Couldn't search.
  Check your signal" muted in their place.
- **Retired garments**, with a back link to Settings: one Card of a
  GarmentLine per garment, a hairline between each, the most recently retired first, with an outline `sm` Bring back
  and a ghost `trash-2` Delete, each saying so in a toast with Undo; none,
  an EmptyState ("Nothing retired").

## Dragging

Two kinds, the same everywhere (Joe, 2 November):

- **Onto a space** (a Week day, a Meal plan slot or day): the space under
  the pointer is shaded, `--foreground` 7%, with nothing drawn inside it
  (no dashed slot) on a computer; the Meal plan's slot is also outlined
  round its edge, a 2px `--ring-soft` ring (Joe, 3 November), and Week's
  day isn't. On a phone the Meal plan's day under the finger is lit as it
  is. Letting go puts the card there, with Undo in a toast.
- **To reorder** (a template's exercises, a Variation's lines): the card
  dragged fades, and a 2px `--ring` line, rounded, shows in the gap between
  the two cards it will go between (above the first, below the last); no
  line while letting go would leave it where it is.
- **On a computer, onto a space** is the browser's own drag and drop on
  Week, the Meal plan and the Wardrobe's Week alike: its picture of the
  card under the pointer and its cursor, which says where the card can't
  go. A card drags by any part of it: a picture in it never drags itself
  (Joe, 22 November). On a phone, a card is pressed and held, then follows
  the finger as a DragGhost.
- **Either way:** a drag never selects text, never shows a phone's
  long-press menu, and never scrolls or pulls to refresh the page — the
  browser's or LifeOS's own PullToRefresh: a reorder handle takes its
  touches from the moment they start; near the top or bottom of the
  screen the page scrolls to the cards beyond.

## Forms

- Label above, field below, 6px apart. No help text under fields, and no
  keyboard hints in footers.
- Fields are filled, never outlined. Two short fields may sit side by side.
- The primary action is last on the right; Cancel or Close is an outline
  button beside it. Buttons are as wide as their words, on a phone too, and
  sit together at the bottom right (Joe, 24 October); the one exception is
  a page's or a popup's lone Done under its other actions, full width on a
  phone (editing a Variation, an Idea).
- **Choosing between options that each need explaining** (how a Task
  repeats: "On a schedule", "After it's done"): a RadioGroup of `cards`; the
  chosen card has a ring, never a fill, and a primary Save confirms.

## States

| State | How it looks |
|---|---|
| Hover | `--accent` fill (ghost buttons, rows, menu items; an outline button's glass brightens a little); an empty checkbox fills with its colour's tint. Whatever can be pressed shows the pointing hand |
| Pressed | A button gives a little (97%; a Toggle and the Fab more), for `--duration-press`; a pressed Toggle's icon and a ticked checkbox's tick pop in |
| Focus | A field switches to the card fill and its 1px edge takes `--ring`; a glass control (a toolbar's search, a Select `sm`) brightens a little; an open menu's trigger is as focused, never ringed (Joe, 11 December). Buttons, rows and toggles reached by the keyboard show the 3px `--ring-soft` halo |
| Selected / current | `--accent` fill; the Type's tint inside `TypeScope`; a Tab's fill slides to the one chosen |
| Disabled | 50% opacity, no hover |
| Loading | Skeletons shaped like the content, after about 300ms |
| Saved / waiting to send | Nothing while all is saved, and nothing for a change that is sent within 3 seconds, so a change made with a connection never flashes a state (Joe, 14 November); after that, SyncStatus in the drawer while changes wait, and an Item not yet sent shows "Not sent yet" with a cloud icon in its meta |
| Not saved | An Item whose change the server refused shows "Not saved" in red with a `cloud-alert` icon in its meta, and SyncStatus counts it, with "Clear" to put the Items back as they were saved ([OFF-004](../10-requirements/cross-cutting/offline.md#off-004--a-write-that-cant-be-saved-is-not-lost-silently)) |
| Notifications off | On Home, while none of my devices has notifications: an Alert with `bell`, "Notifications are off", "Alerts can't reach you" (or "Add LifeOS to your Home Screen first" in an iPhone's browser), and "Not now" (ghost) and "Turn on" (outline) on the right, under the text on a phone. "Not now" puts it away on this device ([REM-001](../10-requirements/cross-cutting/reminders.md#rem-001--turn-on-notifications-for-a-device)) |
| Offline | An Alert at the top of every page, with `cloud-off`: "Offline" (or "Can't refresh" when the server can't be reached) and "These may be out of date". What was loaded still shows (OFF-005) |
| Error | Red text under the field, or a toast that says what went wrong and what to do |
| A screen that crashes | Its PageHeader title says "Something went wrong", with one primary button, "Reload", under it. The crash is recorded in `ops.events` ([runbook](../40-operations/runbook.md#noticing-problems)). A page whose code went with a new deploy reloads by itself instead, once a minute at most, showing and recording nothing while that reload is on its way |
| Empty | `EmptyState`: centred in the content, about a third of the way down, a 48px muted tile with the page's icon and a `text-h2` line saying so ("Nothing needs you", "Nothing deleted"). No paragraph, no button unless there's one obvious thing to do |

## Icons

Lucide only, at 16px with a 1.75 stroke (12 or 14px small, 22px large).
Grey by default; a Type colour only in tiles, checkboxes, the drawer and
pressed Toggles. Each Type always uses the same icon: Thought `lightbulb`, Note
`file-text`, List `list-checks`, Task `square-check-big`, Event `calendar`, Shopping list `shopping-cart`,
Meal `utensils`, Recipe `chef-hat`, Workout and Exercise `dumbbell`
(Joe, 3 November), Workout template `clipboard-list`, Cardio activity
`footprints`, Goal `target`, Outfit and Garment `shirt`. Marks: star (Task),
pin (Note), heart (Recipe). A Task that repeats shows `repeat` in its meta.

## Copy

- Sentence case everywhere; no full stops in labels and buttons.
- Buttons and menu items name what happens ("Add to Sun dinner", "Restore").
- Toasts say what happened ("Restored "Book Japan flights"") with Undo.
- Dates: "Fri 9 Oct", "Today", "Tomorrow"; times 24-hour ("18:30").
- No paragraphs of explanation in the app.

## Phone

- **The top bar stays at the top of every page**, an Item's own page
  included, with no fill of its own over the page's wash: the menu button
  (a glass circle) on the left, and Capture (a glass pill) on the right;
  Search is in the drawer
  ([CAP-002](../10-requirements/cross-cutting/capture.md#cap-002--capture-from-any-page-without-losing-my-place)).
  It keeps clear of the notch.
- The drawer becomes a left Sheet, 240px, attached to the left edge and the
  full height of the screen, opened from the menu button; choosing a page
  closes it.
- **One breakpoint, 768px** (Joe, 15 November): below it the phone's
  layout and everything that goes with it (the Fab, the "…" always
  showing, no hover actions); `sm:` and `md:` are that one width.
- **Hit areas are 44px by touch** (`touch:`, a coarse pointer) where a
  control is drawn smaller: a Checkbox, a Switch, a Slider's thumb, a
  stepper's buttons, the Pantry's Pills. What is drawn stays as it is, so
  nothing looks out of proportion.
- An Item's popup fades at its foot while more lies below it.
- Page padding 20px; page title 28px; Tabs and LabelChips scroll sideways under it.
- **The main action floats** bottom right as a Fab: a "+" only, no words.
  Home's opens Week's "+" for the day shown.
- **Pull to refresh:** the page scrolls in its own box, which the browser's
  pull to refresh can't reach, so pulling down from the top of any page
  shows a round indicator that turns as it follows the finger; let go past
  72px and LifeOS reloads.
- Dialogs sit inset 18px from the sides, as tall as their content; their
  actions, an AlertDialog's too, sit side by side at the bottom right, as
  wide as their words (Joe, 24 October).
- Row actions: the "…" menu is always visible; a Thought on Notes' Thoughts can be
  swiped to make it a Task.
- A long press starts choosing several where a computer has Select (the
  Recipes library, the Wardrobe).

## The Android app

*Stage 7 ([plan](../50-progress/plans/stage-7.md), step 3), agreed with Joe
on 5 November; drawn on `/design-stage-7`, and the widget on `/design`.* The app is the web's screens
([AND-003](../10-requirements/cross-cutting/android.md#and-003--like-the-web-app-on-the-phone));
what follows is what only it has.

- **Its icon** is the app icon ([above](#the-app-icon)) as Android's
  adaptive icon: the graph as the foreground at 60% of its size, about
  three fifths of the launcher's circle across, with room around it as
  other apps' icons have (Joe, 7 November: at full size it filled the
  circle), on the dark `--background`; and a one-colour graph as the monochrome layer
  for themed icons.
- **Opening:** Android's opening screen shows the icon on the theme's
  `--background`, dark or light with the phone, until the page is drawn.
- **No connection on the very first launch:** a page bundled in the app,
  centred: the BrandMark, "No connection" (`text-h2`), "Connect to open
  LifeOS the first time" (muted), and an outline "Try again".
- **Notifications** are Android's own, with LifeOS's words: the Item's
  title; its time line as on the web ("Fri 09:00", "Sat 17 Oct 13:00 · The
  Ivy"); Done (Completable Items) and "Snooze 1 hour". The small icon is
  the one-colour graph, tinted with the Item's Type colour (the digest's
  untinted). In Android's settings they are in four groups: Alerts,
  Alarms, Morning digest, Overdue.
- **An Alarm** rings on the AlarmScreen ([components](components.md)).
- **Settings, in the app only:** the Notifications Card's device is
  "Android app"; while Android hasn't allowed full-screen alarms, a CardRow
  "Full-screen alarms" with "Not allowed" muted and an outline "Allow"
  (opening Android's setting). An "Android app" Card, last on the page
  (Joe, 5 November): Version (muted value), and, when a newer APK is ready, "Update ready" with an outline
  "Install"; a toast says so once when the app opens ("A new version of
  the app is ready", Install).
- **The Today widget** is a TodayWidget ([components](components.md)): 4 ×
  3 cells to start, resizable. Redesigned from scratch as Home made small
  (Joe, 12 December, "Home, in your pocket"; proposed): Home's top, its
  sections and rows, the next tinted, done ticked, and a Task's ring
  ticking it. "+" opens Week with its "+" pressed for today
  (`/week?add=1`; an app before 0.1.13 opens `/plan?add=1`, which goes to
  Week); the date opens Home (`/today`, TDY-006; `/plan` before 0.1.13);
  a row opens its Item.

## Dark and light

Every screen is checked in dark first, then light. Nothing is designed for
one mode only: every colour comes from a token with both values.

LifeOS follows the device's mode unless Settings' Appearance says Light or
Dark, which is kept on that device (`src/lib/theme.ts`, read by
`index.html` before the first paint; Joe, 15 November). Every text colour
reaches 4.5:1 on the page, a card and its own tint in both modes, and a
control's edge 3:1.
